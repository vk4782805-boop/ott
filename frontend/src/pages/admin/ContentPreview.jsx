import { titleBanner, titlePoster } from '../../lib/images'
import {
  CATEGORY_FIELDS,
  CONTENT_TYPE_MAP,
  FORCED_GENRES,
  splitList,
} from './contentTypes'
import { contentTypeOf } from './adminUtils'
import { Badge, cx } from './ui'

const META_LABELS = (() => {
  const map = {}
  Object.values(CATEGORY_FIELDS).forEach((fields) => {
    fields.forEach((field) => {
      map[field.key] = field.label
    })
  })
  return map
})()

function asArray(value) {
  return Array.isArray(value) ? value : splitList(value)
}

export function previewFromForm(form) {
  const forced = FORCED_GENRES[form.contentType]
  const genres = asArray(form.genres).filter((genre) => !forced || genre.toLowerCase() !== forced.toLowerCase())
  if (forced) genres.unshift(forced)
  return {
    name: form.name,
    subtitle: form.subtitle,
    tagline: form.tagline,
    synopsis: form.synopsis,
    contentType: form.contentType,
    slug: form.slug || form.name,
    posterUrl: form.posterUrl,
    bannerUrl: form.bannerUrl,
    landscapeUrl: form.landscapeUrl,
    backdropUrl: form.bannerUrl || form.landscapeUrl || form.backdropUrl,
    logoUrl: form.logoUrl,
    genres,
    year: form.year,
    certification: form.certification,
    maturityRating: form.certification,
    ageRestriction: form.ageRestriction,
    imdbRating: Number(form.imdbRating) || 0,
    runtimeMinutes: Number(form.runtimeMinutes) || Number(form.metadata?.movieDuration) || 0,
    seasonsCount: Number(form.seasonsCount) || 0,
    cast: asArray(form.cast),
    directors: asArray(form.directors),
    languages: asArray(form.languages),
    freePaid: form.freePaid,
    premium: form.premium,
    subscriptionPlan: form.subscriptionPlan,
    visibility: form.visibility,
    publishStatus: form.publishStatus,
    scheduledAt: form.scheduledAt,
    featured: form.featured,
    trending: form.trending,
    recommended: form.recommended,
    newRelease: form.newRelease,
    top10: form.top10,
    exclusive: form.exclusive,
    metadata: form.metadata,
    episodes: form.episodes,
  }
}

function flagList(title) {
  return [
    ['Featured', title.featured],
    ['Trending', title.trending],
    ['Recommended', title.recommended],
    ['New release', title.newRelease],
    ['Top 10', title.top10],
    ['Exclusive', title.exclusive],
    ['Premium', title.premium],
  ].filter(([, value]) => value)
}

export default function ContentPreview({ title, compactBadge = false }) {
  if (!title) return null
  const type = CONTENT_TYPE_MAP[contentTypeOf(title)]
  const genres = asArray(title.genres)
  const cast = asArray(title.cast)
  const directors = asArray(title.directors)
  const languages = asArray(title.languages)
  const metadata = title.metadata && typeof title.metadata === 'object' ? title.metadata : {}
  const metaEntries = Object.entries(metadata).filter(
    ([, value]) => value !== '' && value !== null && value !== undefined && value !== false,
  )
  const flags = flagList(title)
  const episodes = Array.isArray(title.episodes) ? title.episodes : []
  const runtime = Number(title.runtimeMinutes) || 0

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/25">
      <div className="relative">
        <img
          src={titleBanner(title, 1200, 675)}
          alt=""
          className="aspect-[16/7] w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.opacity = '0'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0d] via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-3 sm:gap-4 sm:p-5">
          <img
            src={titlePoster(title, 200, 300)}
            alt=""
            className="hidden h-[108px] w-[72px] shrink-0 rounded-md border border-white/15 object-cover shadow-lg sm:block"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="prime">{type?.label ?? title.contentType ?? 'Title'}</Badge>
              {title.publishStatus && <Badge tone={title.publishStatus === 'DRAFT' ? 'amber' : title.publishStatus === 'SCHEDULED' ? 'sky' : 'green'}>{title.publishStatus}</Badge>}
              {title.freePaid === 'PREMIUM' && <Badge tone="violet">Premium</Badge>}
            </div>
            <h2 className="mt-1.5 truncate text-[20px] font-bold tracking-tight text-white sm:text-[24px]">
              {title.name || 'Untitled content'}
            </h2>
            {title.subtitle && <p className="truncate text-[12px] text-white/60">{title.subtitle}</p>}
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-white/60">
              {title.year ? <span>{title.year}</span> : null}
              {title.certification ? (
                <span className="rounded border border-white/25 px-1 text-[10px]">{title.certification}</span>
              ) : null}
              {title.ageRestriction ? <span>{title.ageRestriction}</span> : null}
              {runtime ? <span>{runtime} min</span> : null}
              {!runtime && title.seasonsCount ? <span>{title.seasonsCount} season{title.seasonsCount === 1 ? '' : 's'}</span> : null}
              {title.imdbRating ? <span className="font-semibold text-gold">★ {Number(title.imdbRating).toFixed(1)}</span> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {genres.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {genres.map((genre) => (
              <span key={genre} className="rounded-full border border-white/12 px-2 py-0.5 text-[10.5px] text-white/60">
                {genre}
              </span>
            ))}
          </div>
        )}

        {(title.tagline || title.synopsis) && (
          <div>
            {title.tagline && <p className="text-[12.5px] font-medium italic text-prime/90">{title.tagline}</p>}
            {title.synopsis && <p className="mt-1 text-[12px] leading-relaxed text-white/55">{title.synopsis}</p>}
          </div>
        )}

        <dl className="grid gap-x-6 gap-y-2 text-[11.5px] sm:grid-cols-2">
          {directors.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">Director</dt>
              <dd className="mt-0.5 text-white/70">{directors.join(', ')}</dd>
            </div>
          )}
          {cast.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">Cast</dt>
              <dd className="mt-0.5 text-white/70">{cast.join(', ')}</dd>
            </div>
          )}
          {languages.length > 0 && (
            <div>
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">Languages</dt>
              <dd className="mt-0.5 text-white/70">{languages.join(', ')}</dd>
            </div>
          )}
          {title.visibility && (
            <div>
              <dt className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">Visibility</dt>
              <dd className="mt-0.5 text-white/70">{title.visibility}</dd>
            </div>
          )}
        </dl>

        {metaEntries.length > 0 && (
          <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">Category details</p>
            <dl className="mt-2 grid gap-x-5 gap-y-2 text-[11.5px] sm:grid-cols-2">
              {metaEntries.map(([key, value]) => (
                <div key={key}>
                  <dt className="text-[9.5px] uppercase tracking-[0.1em] text-white/30">{META_LABELS[key] ?? key}</dt>
                  <dd className="mt-0.5 break-words text-white/65">
                    {value === true ? 'Yes' : Array.isArray(value) ? value.join(', ') : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {episodes.length > 0 && (
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/35">
              Episodes · {episodes.length}
            </p>
            <div className="mt-1.5 space-y-1">
              {episodes.slice(0, 6).map((episode, index) => (
                <div key={episode.id ?? index} className="flex items-center justify-between gap-2 rounded border border-white/8 px-2 py-1 text-[11px]">
                  <span className="truncate text-white/65">
                    S{episode.season ?? 1} · E{episode.number ?? index + 1} · {episode.name || 'Untitled episode'}
                  </span>
                  <span className="shrink-0 text-white/30">{episode.runtimeMinutes ?? '—'} min</span>
                </div>
              ))}
              {episodes.length > 6 && <p className="text-[10.5px] text-white/30">+{episodes.length - 6} more episodes</p>}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {flags.length === 0 && <span className="text-[10.5px] text-white/30">No display flags</span>}
          {flags.map(([label]) => (
            <Badge key={label} tone="sky">
              {label}
            </Badge>
          ))}
          {title.subscriptionPlan && <Badge tone="violet">{title.subscriptionPlan}</Badge>}
          {title.rentalPrice && <Badge tone="neutral">Rent {title.rentalPrice}</Badge>}
          {title.purchasePrice && <Badge tone="neutral">Buy {title.purchasePrice}</Badge>}
        </div>

        {title.logoUrl && (
          <div className={cx('rounded-lg border border-white/8 bg-black/30 p-3', compactBadge && 'hidden')}>
            <p className="mb-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/30">Content logo</p>
            <img src={title.logoUrl} alt="" className="max-h-14 object-contain" />
          </div>
        )}
      </div>
    </div>
  )
}
