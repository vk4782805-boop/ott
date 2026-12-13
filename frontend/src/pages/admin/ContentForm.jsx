import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronDownIcon, ChevronLeftIcon } from '../../components/icons'
import { adminApi } from '../../lib/adminApi'
import { titlePoster } from '../../lib/images'
import {
  ADVISORIES,
  AGE_RESTRICTIONS,
  CERTIFICATIONS,
  CONTENT_TYPES,
  CONTENT_TYPE_MAP,
  COUNTRIES,
  FORCED_GENRES,
  GENRES,
  LANGUAGES,
  MOTIFS,
  SUBSCRIPTION_PLANS,
  fieldsFor,
  isSeriesContent,
  numOr,
  slugify,
  splitList,
  uniqueList,
} from './contentTypes'
import { contentTypeOf, formatDateTime, toLocalInput } from './adminUtils'
import ContentPreview, { previewFromForm } from './ContentPreview'
import EpisodeEditor from './EpisodeEditor'
import { AudioTracksUpload, MediaUpload } from './MediaUpload'
import {
  Alert,
  Badge,
  Button,
  CalendarIcon,
  Field,
  ImageIcon,
  Modal,
  SaveIcon,
  SectionCard,
  StatusBadge,
  Toggle,
  VideoIcon,
  cx,
  inputCls,
  selectCls,
} from './ui'

const TABS = [
  { id: 'basic', label: 'Basic Information', hint: 'Title, type, language and credits' },
  { id: 'media', label: 'Media Uploads', hint: 'Videos, artwork, subtitles and audio' },
  { id: 'classification', label: 'Classification & Ratings', hint: 'Age limits and advisories' },
  { id: 'category', label: 'Category Details', hint: 'Fields specific to this content type' },
  { id: 'display', label: 'OTT Display Settings', hint: 'Rows, visibility and scheduling' },
  { id: 'pricing', label: 'Pricing & Subscription', hint: 'Free, premium, rent and buy' },
  { id: 'publish', label: 'Preview & Publish', hint: 'Review before it goes live' },
]

const STATUS_OPTIONS = ['DRAFT', 'PUBLISHED', 'SCHEDULED']

function emptyEpisode(number = 1, season = 1) {
  return {
    id: '',
    season: String(season),
    number: String(number),
    name: '',
    subtitle: '',
    synopsis: '',
    runtimeMinutes: '45',
    videoUrl: '',
    releaseDate: '',
    subtitlesUrl: '',
    stillFrom: '',
    stillTo: '',
    stillUrl: '',
  }
}

function emptyForm() {
  return {
    name: '',
    subtitle: '',
    slug: '',
    tagline: '',
    synopsis: '',
    contentType: 'MOVIE',
    year: String(new Date().getFullYear()),
    releaseDate: '',
    language: 'English',
    languages: ['English'],
    genres: [],
    cast: '',
    directors: '',
    crew: '',
    producer: '',
    productionHouse: '',
    countryOfOrigin: 'India',
    contentTags: '',
    searchKeywords: '',
    imdbRating: '7.5',
    runtimeMinutes: '120',
    badge: '',
    ageRestriction: 'All Ages',
    certification: 'U/A 13+',
    advisories: [],
    kidsSafe: false,
    posterUrl: '',
    landscapeUrl: '',
    bannerUrl: '',
    logoUrl: '',
    backdropUrl: '',
    posterFrom: '',
    posterTo: '',
    backdropFrom: '',
    backdropTo: '',
    motif: '',
    mainVideoUrl: '',
    teaserUrl: '',
    trailerUrl: '',
    subtitlesUrl: '',
    audioTracks: [],
    featured: false,
    trending: false,
    recommended: false,
    newRelease: false,
    top10: false,
    exclusive: false,
    premium: false,
    freePaid: 'FREE',
    subscriptionPlan: '',
    visibility: 'PUBLIC',
    publishStatus: 'DRAFT',
    scheduledAt: '',
    rentalPrice: '',
    purchasePrice: '',
    availabilityStart: '',
    availabilityEnd: '',
    metadata: {},
    episodes: [],
  }
}

function normalizeMetadataForForm(metadata, contentType) {
  const source = metadata && typeof metadata === 'object' ? { ...metadata } : {}
  fieldsFor(contentType).forEach((field) => {
    if (field.type === 'tags' && Array.isArray(source[field.key])) {
      source[field.key] = source[field.key].join(', ')
    }
  })
  return source
}

function formFromTitle(title) {
  const contentType = contentTypeOf(title)
  const languages = Array.isArray(title.languages) ? title.languages : []
  const metadata = title.metadata && typeof title.metadata === 'object' ? title.metadata : {}
  const crew = Array.isArray(metadata.crew) ? metadata.crew.join(', ') : metadata.crew ?? ''
  return {
    ...emptyForm(),
    name: title.name ?? '',
    subtitle: title.subtitle ?? '',
    slug: title.slug ?? '',
    tagline: title.tagline ?? '',
    synopsis: title.synopsis ?? '',
    contentType,
    year: title.year ? String(title.year) : '',
    releaseDate: title.releaseDate ?? '',
    language: languages[0] ?? 'English',
    languages: languages.length ? languages : ['English'],
    genres: Array.isArray(title.genres) ? title.genres : [],
    cast: (title.cast ?? []).join(', '),
    directors: (title.directors ?? []).join(', '),
    crew,
    producer: title.producer ?? '',
    productionHouse: title.productionHouse ?? '',
    countryOfOrigin: title.countryOfOrigin ?? '',
    contentTags: (title.contentTags ?? []).join(', '),
    searchKeywords: (title.searchKeywords ?? []).join(', '),
    imdbRating: title.imdbRating ? String(title.imdbRating) : '',
    runtimeMinutes: title.runtimeMinutes ? String(title.runtimeMinutes) : '',
    badge: title.badge ?? '',
    ageRestriction: title.ageRestriction ?? 'All Ages',
    certification: title.certification ?? title.maturityRating ?? 'U/A 13+',
    advisories: Array.isArray(title.advisories) ? title.advisories : [],
    kidsSafe: Boolean(title.kidsSafe) || contentType === 'KIDS',
    posterUrl: title.posterUrl ?? '',
    landscapeUrl: title.landscapeUrl ?? '',
    bannerUrl: title.bannerUrl ?? '',
    logoUrl: title.logoUrl ?? '',
    backdropUrl: title.backdropUrl ?? '',
    posterFrom: title.posterFrom ?? '',
    posterTo: title.posterTo ?? '',
    backdropFrom: title.backdropFrom ?? '',
    backdropTo: title.backdropTo ?? '',
    motif: title.motif ?? '',
    mainVideoUrl: title.mainVideoUrl ?? title.videoUrl ?? '',
    teaserUrl: title.teaserUrl ?? '',
    trailerUrl: title.trailerUrl ?? '',
    subtitlesUrl: title.subtitlesUrl ?? '',
    audioTracks: Array.isArray(title.audioTracks) ? title.audioTracks : [],
    featured: Boolean(title.featured),
    trending: Boolean(title.trending),
    recommended: Boolean(title.recommended),
    newRelease: Boolean(title.newRelease),
    top10: Boolean(title.top10),
    exclusive: Boolean(title.exclusive),
    premium: Boolean(title.premium),
    freePaid: title.freePaid ?? (title.premium ? 'PREMIUM' : 'FREE'),
    subscriptionPlan: title.subscriptionPlan ?? '',
    visibility: title.visibility ?? 'PUBLIC',
    publishStatus: title.publishStatus ?? 'PUBLISHED',
    scheduledAt: toLocalInput(title.scheduledAt),
    rentalPrice: title.rentalPrice ?? '',
    purchasePrice: title.purchasePrice ?? '',
    availabilityStart: title.availabilityStart ?? '',
    availabilityEnd: title.availabilityEnd ?? '',
    metadata: normalizeMetadataForForm(metadata, contentType),
    episodes: (title.episodes ?? []).map((episode, index) => ({
      id: episode.id ?? '',
      season: String(episode.season ?? 1),
      number: String(episode.number ?? index + 1),
      name: episode.name ?? '',
      subtitle: episode.subtitle ?? '',
      synopsis: episode.synopsis ?? '',
      runtimeMinutes: String(episode.runtimeMinutes ?? 45),
      videoUrl: episode.videoUrl ?? '',
      releaseDate: episode.releaseDate ?? '',
      subtitlesUrl: episode.subtitlesUrl ?? '',
      stillFrom: episode.stillFrom ?? '',
      stillTo: episode.stillTo ?? '',
      stillUrl: episode.stillUrl ?? '',
    })),
  }
}

function buildMetadata(form) {
  const out = {}
  fieldsFor(form.contentType).forEach((field) => {
    const raw = form.metadata?.[field.key]
    if (field.type === 'tags') {
      const list = splitList(raw)
      if (list.length) out[field.key] = list
      return
    }
    if (field.type === 'toggle') {
      if (raw) out[field.key] = true
      return
    }
    if (raw !== '' && raw !== null && raw !== undefined) {
      out[field.key] = String(raw).trim()
    }
  })
  const crew = splitList(form.crew)
  if (crew.length) out.crew = crew
  return out
}

function buildPayload(form, status, overrides = {}) {
  const contentType = form.contentType
  const seriesLike = isSeriesContent(contentType)
  const forcedGenre = FORCED_GENRES[contentType]
  const genres = uniqueList(
    form.genres
      .map((genre) => String(genre).trim())
      .filter((genre) => genre && (!forcedGenre || genre.toLowerCase() !== forcedGenre.toLowerCase())),
  )
  const languages = uniqueList([form.language, ...form.languages])

  const episodes = seriesLike
    ? form.episodes.map((episode, index) => ({
        id: episode.id || null,
        season: numOr(episode.season, 1),
        number: numOr(episode.number, index + 1),
        name: episode.name.trim(),
        subtitle: episode.subtitle.trim(),
        synopsis: episode.synopsis.trim(),
        runtimeMinutes: numOr(episode.runtimeMinutes, 45),
        videoUrl: episode.videoUrl.trim(),
        releaseDate: episode.releaseDate.trim(),
        subtitlesUrl: episode.subtitlesUrl.trim(),
        stillFrom: episode.stillFrom.trim(),
        stillTo: episode.stillTo.trim(),
        stillUrl: episode.stillUrl.trim(),
      }))
    : []

  const derivedSeasons = episodes.reduce((max, episode) => Math.max(max, episode.season), 0)
  const requestedSeasons = numOr(form.metadata?.totalSeasons, 0)
  const mainVideo = form.mainVideoUrl.trim()
  const scheduledAt = overrides.scheduledAt ?? form.scheduledAt

  return {
    slug: form.slug.trim() || null,
    name: form.name.trim(),
    type: seriesLike ? 'SERIES' : 'MOVIE',
    contentType,
    subtitle: form.subtitle.trim(),
    synopsis: form.synopsis.trim(),
    tagline: form.tagline.trim(),
    year: numOr(form.year, null),
    maturityRating: form.certification,
    certification: form.certification,
    ageRestriction: form.ageRestriction,
    imdbRating: numOr(form.imdbRating, 0),
    runtimeMinutes: numOr(form.runtimeMinutes, 0),
    genres,
    cast: splitList(form.cast),
    directors: splitList(form.directors),
    languages,
    productionHouse: form.productionHouse.trim(),
    producer: form.producer.trim(),
    countryOfOrigin: form.countryOfOrigin.trim(),
    contentTags: splitList(form.contentTags),
    searchKeywords: splitList(form.searchKeywords),
    advisories: form.advisories,
    audioTracks: form.audioTracks,
    releaseDate: form.releaseDate.trim(),
    badge: form.badge.trim(),
    featured: Boolean(form.featured),
    trending: Boolean(form.trending),
    recommended: Boolean(form.recommended),
    newRelease: Boolean(form.newRelease),
    top10: Boolean(form.top10),
    exclusive: Boolean(form.exclusive),
    premium: Boolean(form.premium) || form.freePaid === 'PREMIUM',
    kidsSafe: form.kidsSafe || contentType === 'KIDS',
    posterUrl: form.posterUrl.trim(),
    backdropUrl: (form.bannerUrl || form.landscapeUrl || form.backdropUrl).trim(),
    landscapeUrl: form.landscapeUrl.trim(),
    bannerUrl: form.bannerUrl.trim(),
    logoUrl: form.logoUrl.trim(),
    mainVideoUrl: mainVideo,
    videoUrl: mainVideo,
    teaserUrl: form.teaserUrl.trim(),
    trailerUrl: form.trailerUrl.trim(),
    subtitlesUrl: form.subtitlesUrl.trim(),
    posterFrom: form.posterFrom.trim(),
    posterTo: form.posterTo.trim(),
    backdropFrom: form.backdropFrom.trim(),
    backdropTo: form.backdropTo.trim(),
    motif: form.motif,
    freePaid: form.freePaid,
    subscriptionPlan: form.subscriptionPlan,
    visibility: form.visibility,
    publishStatus: status,
    scheduledAt: status === 'SCHEDULED' ? scheduledAt : null,
    rentalPrice: form.rentalPrice.trim(),
    purchasePrice: form.purchasePrice.trim(),
    availabilityStart: form.availabilityStart.trim(),
    availabilityEnd: form.availabilityEnd.trim(),
    seasonsCount: Math.max(requestedSeasons, derivedSeasons),
    episodes,
    metadata: buildMetadata(form),
  }
}

function ColorField({ label, value, onChange }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#101014'
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safe}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-white/10 bg-black/40 p-1"
          aria-label={`${label} colour picker`}
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#101014"
          className={inputCls}
        />
      </div>
    </Field>
  )
}

function MetaField({ field, value, onChange }) {
  const span = field.type === 'textarea' ? 'sm:col-span-2' : ''
  if (field.type === 'toggle') {
    return (
      <div className={span}>
        <Toggle checked={Boolean(value)} onChange={onChange} label={field.label} hint={field.hint} />
      </div>
    )
  }
  return (
    <Field label={field.label} className={span} hint={field.hint}>
      {field.type === 'select' ? (
        <select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className={selectCls}>
          <option value="">Select…</option>
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea
          rows={2}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={`${inputCls} resize-y`}
        />
      ) : (
        <input
          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'}
          step={field.step}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={inputCls}
        />
      )}
    </Field>
  )
}

export default function ContentForm({ onAuthError, notify }) {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(editing)
  const [loadError, setLoadError] = useState(null)
  const [tab, setTab] = useState('basic')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleValue, setScheduleValue] = useState('')
  const [baseline, setBaseline] = useState(emptyForm)

  useEffect(() => {
    let active = true
    if (!editing) {
      const blank = emptyForm()
      setForm(blank)
      setBaseline(blank)
      setLoading(false)
      setTab('basic')
      setErrors({})
      setError(null)
      return undefined
    }
    setLoading(true)
    setLoadError(null)
    adminApi
      .title(id)
      .then((data) => {
        if (!active) return
        const next = formFromTitle(data)
        setForm(next)
        setBaseline(next)
        setTab('basic')
      })
      .catch((err) => {
        if (!active) return
        if (err?.status === 401 || err?.status === 403) {
          onAuthError?.()
          return
        }
        setLoadError(err?.message ?? 'Could not load this title.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, editing, onAuthError])

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function setMeta(key, value) {
    setForm((prev) => ({ ...prev, metadata: { ...prev.metadata, [key]: value } }))
  }

  function changeContentType(value) {
    setForm((prev) => ({
      ...prev,
      contentType: value,
      kidsSafe: value === 'KIDS' ? true : prev.kidsSafe,
    }))
    setErrors((prev) => ({ ...prev, contentType: undefined }))
  }

  function setEpisode(index, next) {
    setForm((prev) => ({
      ...prev,
      episodes: prev.episodes.map((episode, i) => (i === index ? next : episode)),
    }))
  }

  function removeEpisode(index) {
    setForm((prev) => ({ ...prev, episodes: prev.episodes.filter((_, i) => i !== index) }))
  }

  function addEpisode(season) {
    setForm((prev) => {
      const currentSeason = season ?? numOr(prev.episodes[prev.episodes.length - 1]?.season, 1)
      const countInSeason = prev.episodes.filter((episode) => numOr(episode.season, 1) === currentSeason).length
      return {
        ...prev,
        episodes: [...prev.episodes, emptyEpisode(countInSeason + 1, currentSeason)],
      }
    })
  }

  function addSeason() {
    const maxSeason = form.episodes.reduce((max, episode) => Math.max(max, numOr(episode.season, 1)), 0)
    addEpisode(maxSeason + 1)
  }

  function validate(status, overrides = {}) {
    const next = {}
    if (!form.name.trim()) next.name = 'A content title is required.'
    const year = form.year === '' ? null : Number(form.year)
    if (year !== null && (!Number.isFinite(year) || year < 1888 || year > 2100)) {
      next.year = 'Enter a valid release year between 1888 and 2100.'
    }
    if (status === 'SCHEDULED' && !(overrides.scheduledAt ?? form.scheduledAt)) {
      next.scheduledAt = 'Choose the date and time to publish this content.'
    }
    return next
  }

  const persist = useCallback(
    async (status, overrides = {}) => {
      const nextErrors = validate(status, overrides)
      if (Object.keys(nextErrors).length) {
        setErrors(nextErrors)
        if (nextErrors.name || nextErrors.year) setTab('basic')
        else if (nextErrors.scheduledAt) setTab('display')
        return
      }
      setSaving(status)
      setErrors({})
      setError(null)
      try {
        const payload = buildPayload(form, status, overrides)
        const saved = editing ? await adminApi.update(id, payload) : await adminApi.create(payload)
        notify?.(editing ? `Updated “${saved?.name ?? form.name}”.` : `Created “${saved?.name ?? form.name}”.`)
        navigate('/admin/content')
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          onAuthError?.()
          return
        }
        setError(err?.message ?? 'Could not save this content. Please try again.')
      } finally {
        setSaving(null)
        setScheduleOpen(false)
      }
    },
    [form, editing, id, navigate, notify, onAuthError],
  )

  function handleSchedule() {
    if (!form.scheduledAt) {
      setScheduleValue(defaultSchedule())
      setScheduleOpen(true)
      return
    }
    persist('SCHEDULED')
  }

  function confirmSchedule() {
    if (!scheduleValue) return
    set('scheduledAt', scheduleValue)
    persist('SCHEDULED', { scheduledAt: scheduleValue })
  }

  const typeMeta = CONTENT_TYPE_MAP[form.contentType]
  const previewTitle = useMemo(() => previewFromForm(form), [form])
  const genreOptions = useMemo(() => uniqueList([...GENRES, ...form.genres]), [form.genres])
  const languageOptions = useMemo(() => uniqueList([...LANGUAGES, ...form.languages]), [form.languages])
  const seriesLike = isSeriesContent(form.contentType)
  const categoryFields = fieldsFor(form.contentType)

  const checklist = useMemo(
    () => [
      { label: 'Title & description', done: Boolean(form.name.trim() && form.synopsis.trim()) },
      { label: 'Poster artwork', done: Boolean(form.posterUrl) },
      { label: form.contentType === 'MOVIE' ? 'Main video' : 'Main video or episodes', done: Boolean(form.mainVideoUrl) || form.episodes.some((episode) => episode.videoUrl) },
      { label: 'Classification', done: Boolean(form.certification && form.ageRestriction) },
      { label: 'Category details', done: categoryFields.some((field) => form.metadata?.[field.key]) },
      {
        label: 'Release schedule',
        done: form.publishStatus !== 'SCHEDULED' || Boolean(form.scheduledAt),
      },
    ],
    [form, categoryFields],
  )

  if (loading) {
    return <div className="py-24 text-center text-[12.5px] text-white/45">Loading content…</div>
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Alert tone="error">{loadError}</Alert>
        <Link to="/admin/content">
          <Button>
            <ChevronLeftIcon className="h-3.5 w-3.5" /> Back to library
          </Button>
        </Link>
      </div>
    )
  }

  const activeIndex = TABS.findIndex((item) => item.id === tab)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to="/admin/content" className="inline-flex items-center gap-1 text-[11px] font-medium text-white/40 transition hover:text-white">
            <ChevronLeftIcon className="h-3 w-3" /> Content library
          </Link>
          <h1 className="mt-1 text-[23px] font-bold tracking-tight md:text-[27px]">
            {editing ? 'Edit content' : 'Add new content'}
          </h1>
          <p className="mt-1 text-[12.5px] text-white/45">
            {editing
              ? `Updating “${form.name || 'Untitled'}” · ${typeMeta?.label ?? form.contentType}`
              : 'One dynamic form for every OTT content category.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={form.publishStatus} scheduledAt={form.scheduledAt} />
          <Button onClick={() => setPreviewOpen(true)}>Preview</Button>
          <Button variant="primary" onClick={() => persist('PUBLISHED')} disabled={Boolean(saving)}>
            {saving === 'PUBLISHED' ? 'Publishing…' : 'Publish'}
          </Button>
        </div>
      </div>

      {error && <Alert tone="error" onDismiss={() => setError(null)}>{error}</Alert>}

      <div className="rounded-xl border border-white/10 bg-panel/40">
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-white/8 p-1.5">
          {TABS.map((item, index) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cx(
                  'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left transition',
                  active ? 'bg-white text-ink' : 'text-white/55 hover:bg-white/5 hover:text-white',
                )}
              >
                <span
                  className={cx(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                    active ? 'bg-ink text-white' : 'bg-white/10 text-white/60',
                  )}
                >
                  {index + 1}
                </span>
                <span className="whitespace-nowrap text-[11.5px] font-semibold">{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="p-3 md:p-5">
          {tab === 'basic' && (
            <div className="space-y-5">
              <SectionCard title="Primary details" description="The title, format and story shown across the platform." step={1}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Content title" required error={errors.name} className="sm:col-span-2">
                    <input
                      value={form.name}
                      onChange={(event) => set('name', event.target.value)}
                      placeholder="e.g. The Last Meridian"
                      className={inputCls}
                      autoFocus
                    />
                  </Field>
                  <Field label="Subtitle" hint="optional">
                    <input
                      value={form.subtitle}
                      onChange={(event) => set('subtitle', event.target.value)}
                      placeholder="A short secondary title"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Content type" required hint="changes the category fields">
                    <select value={form.contentType} onChange={(event) => changeContentType(event.target.value)} className={selectCls}>
                      {CONTENT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Description / storyline" className="sm:col-span-2">
                    <textarea
                      rows={4}
                      value={form.synopsis}
                      onChange={(event) => set('synopsis', event.target.value)}
                      placeholder="What is this title about?"
                      className={`${inputCls} resize-y`}
                    />
                  </Field>
                  <Field label="Tagline" hint="one line of marketing copy" className="sm:col-span-2">
                    <input
                      value={form.tagline}
                      onChange={(event) => set('tagline', event.target.value)}
                      placeholder="One line that sells the story"
                      className={inputCls}
                    />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard title="Release & facts" description="Dates, runtime and rating metadata." step={2}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Release date">
                    <input type="date" value={form.releaseDate} onChange={(event) => set('releaseDate', event.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Release year" error={errors.year}>
                    <input value={form.year} onChange={(event) => set('year', event.target.value)} className={inputCls} inputMode="numeric" placeholder="2026" />
                  </Field>
                  <Field label="Runtime (minutes)" hint="movies & single videos">
                    <input value={form.runtimeMinutes} onChange={(event) => set('runtimeMinutes', event.target.value)} className={inputCls} inputMode="numeric" placeholder="120" />
                  </Field>
                  <Field label="IMDb rating" hint="0 – 10">
                    <input value={form.imdbRating} onChange={(event) => set('imdbRating', event.target.value)} className={inputCls} inputMode="decimal" placeholder="7.8" />
                  </Field>
                  <Field label="Production house" className="sm:col-span-2">
                    <input value={form.productionHouse} onChange={(event) => set('productionHouse', event.target.value)} placeholder="Studio or production company" className={inputCls} />
                  </Field>
                  <Field label="Country of origin">
                    <input list="admin-countries" value={form.countryOfOrigin} onChange={(event) => set('countryOfOrigin', event.target.value)} className={inputCls} placeholder="India" />
                    <datalist id="admin-countries">
                      {COUNTRIES.map((country) => <option key={country} value={country} />)}
                    </datalist>
                  </Field>
                  <Field label="Badge" hint="e.g. ZINEFLIX ORIGINAL">
                    <input value={form.badge} onChange={(event) => set('badge', event.target.value)} placeholder="ZINEFLIX ORIGINAL" className={inputCls} />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard title="Genres & languages" description="How viewers discover this title." step={3}>
                <div className="space-y-4">
                  <div>
                    <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55">Genres</p>
                    <div className="flex flex-wrap gap-1.5">
                      {genreOptions.map((genre) => {
                        const active = form.genres.includes(genre)
                        return (
                          <button
                            key={genre}
                            type="button"
                            onClick={() =>
                              set('genres', active ? form.genres.filter((item) => item !== genre) : [...form.genres, genre])
                            }
                            className={cx(
                              'rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition',
                              active ? 'border-prime bg-prime/15 text-prime' : 'border-white/12 text-white/55 hover:border-white/30 hover:text-white',
                            )}
                          >
                            {genre}
                          </button>
                        )
                      })}
                    </div>
                    {FORCED_GENRES[form.contentType] && (
                      <p className="mt-1.5 text-[10.5px] text-white/30">
                        “{FORCED_GENRES[form.contentType]}” is added automatically for {typeMeta?.label} content.
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Primary language">
                      <select value={form.language} onChange={(event) => set('language', event.target.value)} className={selectCls}>
                        {LANGUAGES.map((language) => <option key={language} value={language}>{language}</option>)}
                      </select>
                    </Field>
                    <Field label="URL slug" hint="auto-generated if left blank">
                      <input
                        value={form.slug}
                        onChange={(event) => set('slug', event.target.value)}
                        placeholder={slugify(form.name) || 'the-last-meridian'}
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55">Available languages</p>
                    <div className="flex flex-wrap gap-1.5">
                      {languageOptions.map((language) => {
                        const active = form.languages.includes(language)
                        return (
                          <button
                            key={language}
                            type="button"
                            onClick={() =>
                              set('languages', active ? form.languages.filter((item) => item !== language) : [...form.languages, language])
                            }
                            className={cx(
                              'rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition',
                              active ? 'border-sky-400/50 bg-sky-500/10 text-sky-300' : 'border-white/12 text-white/55 hover:border-white/30 hover:text-white',
                            )}
                          >
                            {language}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Cast, crew & keywords" description="Credits and the terms used by search." step={4}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Director(s)" hint="comma separated">
                    <input value={form.directors} onChange={(event) => set('directors', event.target.value)} placeholder="Director One, Director Two" className={inputCls} />
                  </Field>
                  <Field label="Producer">
                    <input value={form.producer} onChange={(event) => set('producer', event.target.value)} placeholder="Producer name" className={inputCls} />
                  </Field>
                  <Field label="Cast" hint="comma separated" className="sm:col-span-2">
                    <input value={form.cast} onChange={(event) => set('cast', event.target.value)} placeholder="Actor One, Actor Two, Actor Three" className={inputCls} />
                  </Field>
                  <Field label="Additional crew" hint="comma separated" className="sm:col-span-2">
                    <input value={form.crew} onChange={(event) => set('crew', event.target.value)} placeholder="Writer, Cinematographer, Composer" className={inputCls} />
                  </Field>
                  <Field label="Content tags" hint="comma separated">
                    <input value={form.contentTags} onChange={(event) => set('contentTags', event.target.value)} placeholder="Based on a true story, Courtroom" className={inputCls} />
                  </Field>
                  <Field label="Search keywords" hint="comma separated">
                    <input value={form.searchKeywords} onChange={(event) => set('searchKeywords', event.target.value)} placeholder="legal drama, justice, family" className={inputCls} />
                  </Field>
                </div>
              </SectionCard>
            </div>
          )}

          {tab === 'media' && (
            <div className="space-y-5">
              <SectionCard
                title="Video files"
                description="Large files are stored on disk / object storage — only the URL and metadata are saved."
                icon={<VideoIcon />}
              >
                <div className="space-y-4">
                  <MediaUpload
                    label="Main video"
                    hint="primary playback source"
                    kind="video"
                    value={form.mainVideoUrl}
                    onChange={(url) => set('mainVideoUrl', url)}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <MediaUpload label="Teaser" kind="video" value={form.teaserUrl} onChange={(url) => set('teaserUrl', url)} />
                    <MediaUpload label="Trailer" kind="video" value={form.trailerUrl} onChange={(url) => set('trailerUrl', url)} />
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Artwork" description="Poster, landscape, banner and logo. Recommended ratios are shown on each uploader." icon={<ImageIcon />}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <MediaUpload
                    label="Poster (portrait)"
                    hint="2:3 · 600×900"
                    kind="image"
                    aspect="poster"
                    value={form.posterUrl}
                    onChange={(url) => set('posterUrl', url)}
                  />
                  <MediaUpload
                    label="Landscape thumbnail"
                    hint="16:9 · 1280×720"
                    kind="image"
                    value={form.landscapeUrl}
                    onChange={(url) => set('landscapeUrl', url)}
                  />
                  <MediaUpload
                    label="Banner / cover"
                    hint="wide hero image"
                    kind="image"
                    value={form.bannerUrl}
                    onChange={(url) => set('bannerUrl', url)}
                  />
                  <MediaUpload
                    label="Content logo"
                    hint="transparent PNG preferred"
                    kind="image"
                    aspect="logo"
                    value={form.logoUrl}
                    onChange={(url) => set('logoUrl', url)}
                  />
                </div>

                <details className="mt-4 rounded-lg border border-white/8 bg-black/20">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-[11.5px] font-semibold text-white/55 [&::-webkit-details-marker]:hidden">
                    Fallback gradient artwork (used when no image is uploaded)
                    <ChevronDownIcon className="h-3.5 w-3.5" />
                  </summary>
                  <div className="grid gap-3 border-t border-white/8 p-3 sm:grid-cols-2 lg:grid-cols-4">
                    <ColorField label="Poster from" value={form.posterFrom} onChange={(value) => set('posterFrom', value)} />
                    <ColorField label="Poster to" value={form.posterTo} onChange={(value) => set('posterTo', value)} />
                    <ColorField label="Backdrop from" value={form.backdropFrom} onChange={(value) => set('backdropFrom', value)} />
                    <ColorField label="Backdrop to" value={form.backdropTo} onChange={(value) => set('backdropTo', value)} />
                    <Field label="Artwork motif">
                      <select value={form.motif} onChange={(event) => set('motif', event.target.value)} className={selectCls}>
                        <option value="">Auto</option>
                        {MOTIFS.map((motif) => <option key={motif} value={motif}>{motif}</option>)}
                      </select>
                    </Field>
                    <div className="flex items-end">
                      <div className="flex h-[42px] w-full items-center gap-3 overflow-hidden rounded-md border border-white/10 bg-black/40 px-3">
                        <img
                          src={titlePoster({ slug: form.slug || form.name, posterUrl: form.posterUrl })}
                          alt=""
                          className="h-7 w-5 rounded-sm object-cover"
                          onError={(event) => { event.currentTarget.style.visibility = 'hidden' }}
                        />
                        <span className="text-[11.5px] text-white/40">Poster preview</span>
                      </div>
                    </div>
                  </div>
                </details>
              </SectionCard>

              <SectionCard title="Subtitles & audio" description="Accessibility tracks and dubbed audio." step={3}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <MediaUpload
                    label="Subtitles"
                    kind="subtitle"
                    value={form.subtitlesUrl}
                    onChange={(url) => set('subtitlesUrl', url)}
                  />
                  <AudioTracksUpload value={form.audioTracks} onChange={(tracks) => set('audioTracks', tracks)} />
                </div>
              </SectionCard>

              <SectionCard title="Artwork preview" description="How the uploaded artwork will read on the platform." step={4}>
                <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                  <img
                    src={titlePoster({ slug: form.slug || form.name, posterUrl: form.posterUrl })}
                    alt=""
                    className="h-[160px] w-[108px] rounded-lg border border-white/10 object-cover"
                    onError={(event) => { event.currentTarget.style.visibility = 'hidden' }}
                  />
                  <div className="space-y-2 text-[11.5px] text-white/50">
                    <p><span className="text-white/35">Poster:</span> {form.posterUrl ? 'uploaded' : 'auto gradient'}</p>
                    <p><span className="text-white/35">Landscape:</span> {form.landscapeUrl ? 'uploaded' : 'fallback'}</p>
                    <p><span className="text-white/35">Banner:</span> {form.bannerUrl ? 'uploaded' : 'fallback'}</p>
                    <p><span className="text-white/35">Logo:</span> {form.logoUrl ? 'uploaded' : 'not set'}</p>
                  </div>
                </div>
              </SectionCard>
            </div>
          )}

          {tab === 'classification' && (
            <div className="space-y-5">
              <SectionCard title="Age restriction & certification" description="Controls who can watch this content." step={1}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Age restriction">
                    <select value={form.ageRestriction} onChange={(event) => set('ageRestriction', event.target.value)} className={selectCls}>
                      {AGE_RESTRICTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </Field>
                  <Field label="Certification / rating">
                    <select value={form.certification} onChange={(event) => set('certification', event.target.value)} className={selectCls}>
                      {CERTIFICATIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </Field>
                  <div className="sm:col-span-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 text-[11.5px] text-white/45">
                    Public rating badge: <span className="font-semibold text-white/75">{form.certification}</span> · shown as{' '}
                    <span className="font-semibold text-white/75">{form.ageRestriction}</span>. The backend also stores the
                    certification as the legacy maturity rating so existing pages keep working.
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Content advisories" description="Select every advisory that applies. Multiple choices are allowed." step={2}>
                <div className="flex flex-wrap gap-1.5">
                  {ADVISORIES.map((advisory) => {
                    const active = form.advisories.includes(advisory)
                    return (
                      <button
                        key={advisory}
                        type="button"
                        onClick={() =>
                          set('advisories', active ? form.advisories.filter((item) => item !== advisory) : [...form.advisories, advisory])
                        }
                        className={cx(
                          'rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition',
                          active ? 'border-amber-400/60 bg-amber-500/15 text-amber-200' : 'border-white/12 text-white/55 hover:border-white/30 hover:text-white',
                        )}
                      >
                        {advisory}
                      </button>
                    )
                  })}
                </div>
                {form.advisories.length > 0 && (
                  <p className="mt-2 text-[10.5px] text-white/35">Selected: {form.advisories.join(', ')}</p>
                )}
              </SectionCard>

              <SectionCard title="Profile placement" description="Kids and standard catalogues are kept strictly separate." step={3}>
                <Toggle
                  checked={form.kidsSafe}
                  disabled={form.contentType === 'KIDS'}
                  onChange={(value) => set('kidsSafe', value)}
                  label="Kids profile content"
                  hint={
                    form.contentType === 'KIDS'
                      ? 'Kids content is always placed on kids profiles only.'
                      : 'On = kids profiles only. Off = standard profiles only.'
                  }
                />
              </SectionCard>
            </div>
          )}

          {tab === 'category' && (
            <div className="space-y-5">
              <SectionCard
                title={`${typeMeta?.icon ?? ''} ${typeMeta?.label ?? form.contentType} details`}
                description="These fields change automatically with the content type. Values are stored in the title metadata."
                step={1}
              >
                {categoryFields.length === 0 ? (
                  <p className="text-[12px] text-white/40">No extra fields for this content type.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categoryFields.map((field) => (
                      <MetaField
                        key={field.key}
                        field={field}
                        value={form.metadata?.[field.key]}
                        onChange={(value) => {
                          setMeta(field.key, value)
                          if (field.key === 'childFriendly' && value) set('kidsSafe', true)
                        }}
                      />
                    ))}
                  </div>
                )}
              </SectionCard>

              {seriesLike && (
                <SectionCard
                  title="Seasons & episodes"
                  description="Add as many seasons and episodes as needed. Each episode can carry its own video, thumbnail, subtitles and release date."
                  step={2}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="prime">{form.episodes.length} episodes</Badge>
                      <Badge tone="neutral">
                        {Math.max(0, ...form.episodes.map((episode) => numOr(episode.season, 1)))} seasons
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => addSeason()}>+ New season</Button>
                      <Button size="sm" variant="primary" onClick={() => addEpisode()}>+ Add episode</Button>
                    </div>
                  </div>

                  {form.episodes.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-white/12 px-4 py-8 text-center">
                      <p className="text-[12.5px] font-semibold text-white/65">No episodes yet</p>
                      <p className="mt-1 text-[11.5px] text-white/35">Add the first episode to build this season.</p>
                      <Button size="sm" className="mt-3" onClick={() => addEpisode()}>+ Add episode</Button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {form.episodes.map((episode, index) => (
                        <EpisodeEditor
                          key={`${episode.id || 'new'}-${index}`}
                          episode={episode}
                          index={index}
                          onChange={(next) => setEpisode(index, next)}
                          onRemove={() => removeEpisode(index)}
                        />
                      ))}
                    </div>
                  )}

                  {form.episodes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" variant="ghost" onClick={() => addEpisode()}>+ Add episode</Button>
                      <Button size="sm" variant="ghost" onClick={() => addSeason()}>+ Add to new season</Button>
                    </div>
                  )}
                </SectionCard>
              )}
            </div>
          )}

          {tab === 'display' && (
            <div className="space-y-5">
              <SectionCard title="Home & row placement" description="Choose where this title is promoted on the user-facing platform." step={1}>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  <Toggle checked={form.featured} onChange={(value) => set('featured', value)} label="Featured" hint="Hero carousel" />
                  <Toggle checked={form.trending} onChange={(value) => set('trending', value)} label="Trending" hint="Trending rows" />
                  <Toggle checked={form.recommended} onChange={(value) => set('recommended', value)} label="Recommended" hint="Recommended shelf" />
                  <Toggle checked={form.newRelease} onChange={(value) => set('newRelease', value)} label="New release" hint="New releases row" />
                  <Toggle checked={form.top10} onChange={(value) => set('top10', value)} label="Top 10" hint="Top 10 ranking" />
                  <Toggle checked={form.exclusive} onChange={(value) => set('exclusive', value)} label="Exclusive" hint="Exclusive badge" />
                  <Toggle checked={form.premium} onChange={(value) => set('premium', value)} label="Premium content" hint="Premium badge" />
                </div>
              </SectionCard>

              <SectionCard title="Visibility & publishing" description="Control whether the public catalogue and search can see this title." step={2}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Content visibility">
                    <select value={form.visibility} onChange={(event) => set('visibility', event.target.value)} className={selectCls}>
                      <option value="PUBLIC">Public — listed everywhere</option>
                      <option value="UNLISTED">Unlisted — hidden from rows and browse</option>
                      <option value="PRIVATE">Private — admin only</option>
                    </select>
                  </Field>
                  <Field label="Publish status">
                    <select value={form.publishStatus} onChange={(event) => set('publishStatus', event.target.value)} className={selectCls}>
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>{status[0]}{status.slice(1).toLowerCase()}</option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Schedule publishing date & time"
                    hint="required when status is Scheduled"
                    error={errors.scheduledAt}
                    className="sm:col-span-2"
                  >
                    <input
                      type="datetime-local"
                      value={form.scheduledAt}
                      onChange={(event) => set('scheduledAt', event.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>

                <div className="mt-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5 text-[11px] leading-relaxed text-white/40">
                  Drafts and private titles are hidden from the public site. Scheduled titles become visible automatically
                  once the publish time passes. Unlisted titles stay reachable by direct link but never appear in rows,
                  browse or search.
                  {form.scheduledAt && (
                    <span className="mt-1 block text-white/55">Queued for {formatDateTime(form.scheduledAt)}</span>
                  )}
                </div>
              </SectionCard>
            </div>
          )}

          {tab === 'pricing' && (
            <div className="space-y-5">
              <SectionCard title="Access model" description="How viewers are allowed to watch this title." step={1}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Free / paid">
                    <select
                      value={form.freePaid}
                      onChange={(event) => {
                        const value = event.target.value
                        set('freePaid', value)
                        if (value === 'PREMIUM') set('premium', true)
                      }}
                      className={selectCls}
                    >
                      <option value="FREE">Free</option>
                      <option value="PREMIUM">Premium / paid</option>
                    </select>
                  </Field>
                  <Field label="Subscription plan required">
                    <select value={form.subscriptionPlan} onChange={(event) => set('subscriptionPlan', event.target.value)} className={selectCls}>
                      <option value="">None / included</option>
                      {SUBSCRIPTION_PLANS.map((plan) => <option key={plan} value={plan}>{plan}</option>)}
                    </select>
                  </Field>
                </div>
              </SectionCard>

              <SectionCard title="Rent & buy" description="Optional transactional pricing. Leave blank to disable rent or buy." step={2}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Rental price" hint="e.g. ₹99 or $2.99">
                    <input value={form.rentalPrice} onChange={(event) => set('rentalPrice', event.target.value)} placeholder="₹99" className={inputCls} />
                  </Field>
                  <Field label="Purchase price">
                    <input value={form.purchasePrice} onChange={(event) => set('purchasePrice', event.target.value)} placeholder="₹499" className={inputCls} />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard title="Availability window" description="When the title can be streamed, rented or purchased." step={3}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Availability start date">
                    <input type="date" value={form.availabilityStart} onChange={(event) => set('availabilityStart', event.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Availability end date">
                    <input type="date" value={form.availabilityEnd} onChange={(event) => set('availabilityEnd', event.target.value)} className={inputCls} />
                  </Field>
                </div>
              </SectionCard>
            </div>
          )}

          {tab === 'publish' && (
            <div className="space-y-5">
              <SectionCard title="Preview" description="This is how the title card and details are assembled from your form." step={1}>
                <ContentPreview title={previewTitle} />
              </SectionCard>

              <SectionCard title="Readiness checklist" description="A quick sanity check before publishing." step={2}>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {checklist.map((item) => (
                    <li key={item.label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2 text-[12px]">
                      <span
                        className={cx(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold',
                          item.done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/15 text-amber-300',
                        )}
                      >
                        {item.done ? '✓' : '!'}
                      </span>
                      <span className={item.done ? 'text-white/65' : 'text-white/45'}>{item.label}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] text-white/30">
                  Missing items are warnings, not blockers — you can still save a draft and finish them later.
                </p>
              </SectionCard>

              <SectionCard title="Publishing controls" description="Choose how this version should be saved." step={3}>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => persist('DRAFT')} disabled={Boolean(saving)}>
                    <SaveIcon /> {saving === 'DRAFT' ? 'Saving…' : 'Save as draft'}
                  </Button>
                  <Button variant="primary" onClick={() => persist('PUBLISHED')} disabled={Boolean(saving)}>
                    {saving === 'PUBLISHED' ? 'Publishing…' : 'Publish now'}
                  </Button>
                  <Button variant="secondary" onClick={handleSchedule} disabled={Boolean(saving)}>
                    <CalendarIcon /> {saving === 'SCHEDULED' ? 'Scheduling…' : 'Schedule publishing'}
                  </Button>
                  <Button variant="ghost" onClick={() => setPreviewOpen(true)}>Open full preview</Button>
                </div>
              </SectionCard>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/8 pt-4">
            <Button
              variant="ghost"
              onClick={() => setTab(TABS[Math.max(0, activeIndex - 1)].id)}
              disabled={activeIndex <= 0}
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" /> Previous
            </Button>
            <span className="hidden text-[10.5px] text-white/30 sm:block">
              Step {activeIndex + 1} of {TABS.length} · {TABS[activeIndex].hint}
            </span>
            <Button
              variant="secondary"
              onClick={() => setTab(TABS[Math.min(TABS.length - 1, activeIndex + 1)].id)}
              disabled={activeIndex >= TABS.length - 1}
            >
              Next <ChevronLeftIcon className="h-3.5 w-3.5 rotate-180" />
            </Button>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="relative border-t border-white/10 bg-ink/95 px-3 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2">
          <div className="mr-auto hidden min-w-0 sm:block">
            <p className="truncate text-[11.5px] font-semibold text-white/75">{form.name || 'Untitled content'}</p>
            <p className="text-[10px] text-white/35">
              {typeMeta?.label ?? form.contentType} · {editing ? 'editing' : 'new'} · {form.publishStatus.toLowerCase()}
            </p>
          </div>
          <Button size="sm" onClick={() => setResetOpen(true)} disabled={Boolean(saving)}>Reset</Button>
          <Button size="sm" variant="ghost" onClick={() => navigate('/admin/content')} disabled={Boolean(saving)}>Cancel</Button>
          <Button size="sm" onClick={() => setPreviewOpen(true)} disabled={Boolean(saving)}>Preview</Button>
          <Button size="sm" onClick={() => persist('DRAFT')} disabled={Boolean(saving)}>
            {saving === 'DRAFT' ? 'Saving…' : 'Save as draft'}
          </Button>
          <Button size="sm" variant="secondary" onClick={handleSchedule} disabled={Boolean(saving)}>
            {saving === 'SCHEDULED' ? 'Scheduling…' : 'Schedule'}
          </Button>
          <Button size="sm" variant="primary" onClick={() => persist('PUBLISHED')} disabled={Boolean(saving)}>
            {saving === 'PUBLISHED' ? 'Publishing…' : 'Publish'}
          </Button>
        </div>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Content preview"
        description="Live preview from the current form values (nothing is saved yet)."
        size="lg"
        footer={
          <>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button onClick={() => persist('DRAFT')} disabled={Boolean(saving)}>Save as draft</Button>
            <Button variant="primary" onClick={() => persist('PUBLISHED')} disabled={Boolean(saving)}>Publish</Button>
          </>
        }
      >
        <ContentPreview title={previewTitle} />
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset this form?"
        size="sm"
        footer={
          <>
            <Button onClick={() => setResetOpen(false)}>Keep editing</Button>
            <Button
              variant="danger"
              onClick={() => {
                setForm(baseline)
                setErrors({})
                setError(null)
                setResetOpen(false)
                notify?.('Form reset.')
              }}
            >
              Reset form
            </Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-white/55">
          All unsaved changes will be discarded{editing ? ' and the fields will return to the last saved version.' : '.'}
          Uploaded files that are not saved may still exist in storage.
        </p>
      </Modal>

      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule publishing"
        description="Choose when this content should go live on the public platform."
        size="sm"
        footer={
          <>
            <Button onClick={() => setScheduleOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={confirmSchedule} disabled={!scheduleValue || Boolean(saving)}>
              {saving === 'SCHEDULED' ? 'Scheduling…' : 'Schedule'}
            </Button>
          </>
        }
      >
        <Field label="Publish date & time" required error={errors.scheduledAt}>
          <input
            type="datetime-local"
            value={scheduleValue}
            onChange={(event) => setScheduleValue(event.target.value)}
            className={inputCls}
            autoFocus
          />
        </Field>
        <p className="mt-3 text-[11px] leading-relaxed text-white/35">
          The title stays hidden until this moment, then appears in the public catalogue automatically.
        </p>
      </Modal>
    </div>
  )
}

function defaultSchedule() {
  const date = new Date(Date.now() + 60 * 60 * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
