import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PencilIcon, SearchIcon, TrashIcon } from '../../components/icons'
import { adminApi } from '../../lib/adminApi'
import { titlePoster } from '../../lib/images'
import {
  CONTENT_TYPES,
  CONTENT_TYPE_MAP,
} from './contentTypes'
import {
  ageLabel,
  contentTypeLabel,
  contentTypeOf,
  formatDate,
  genreLabel,
  statusOf,
} from './adminUtils'
import ContentPreview from './ContentPreview'
import {
  Alert,
  Button,
  ConfirmDialog,
  EmptyState,
  EyeIcon,
  FilterIcon,
  LibraryIcon,
  Modal,
  PublishedIcon,
  Spinner,
  StatusBadge,
  inputCls,
  selectCls,
} from './ui'

export default function ContentList({ onAuthError, notify }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const statusParam = (searchParams.get('status') ?? '').toUpperCase()
  const [titles, setTitles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [genreFilter, setGenreFilter] = useState('ALL')
  const [yearFilter, setYearFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState(
    ['DRAFT', 'PUBLISHED', 'SCHEDULED'].includes(statusParam) ? statusParam : 'ALL',
  )
  const [sort, setSort] = useState('newest')
  const [preview, setPreview] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [rowBusy, setRowBusy] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminApi.titles()
      setTitles(Array.isArray(data) ? data : [])
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        onAuthError?.()
        return
      }
      setError(err?.message ?? 'Could not load the content library.')
    } finally {
      setLoading(false)
    }
  }, [onAuthError])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    setStatusFilter(['DRAFT', 'PUBLISHED', 'SCHEDULED'].includes(statusParam) ? statusParam : 'ALL')
  }, [statusParam])

  const genres = useMemo(() => {
    const set = new Set()
    titles.forEach((title) => (title.genres ?? []).forEach((genre) => set.add(genre)))
    return [...set].sort()
  }, [titles])

  const years = useMemo(() => {
    const set = new Set()
    titles.forEach((title) => {
      if (title.year) set.add(title.year)
    })
    return [...set].sort((a, b) => b - a)
  }, [titles])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const rows = titles.filter((title) => {
      if (typeFilter !== 'ALL' && contentTypeOf(title) !== typeFilter) return false
      if (genreFilter !== 'ALL' && !(title.genres ?? []).some((genre) => genre.toLowerCase() === genreFilter.toLowerCase())) return false
      if (yearFilter !== 'ALL' && String(title.year) !== String(yearFilter)) return false
      if (statusFilter !== 'ALL' && statusOf(title) !== statusFilter) return false
      if (!needle) return true
      const haystack = [
        title.name,
        title.slug,
        title.subtitle,
        ...(title.genres ?? []),
        ...(title.cast ?? []),
        ...(title.directors ?? []),
        ...(title.contentTags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
    return rows.sort((a, b) => {
      const left = new Date(a.addedAt ?? 0).getTime()
      const right = new Date(b.addedAt ?? 0).getTime()
      return sort === 'oldest' ? left - right : right - left
    })
  }, [titles, query, typeFilter, genreFilter, yearFilter, statusFilter, sort])

  async function togglePublished(title, nextStatus) {
    setRowBusy(title.id)
    setError(null)
    try {
      await adminApi.setStatus(title.id, nextStatus)
      notify?.(nextStatus === 'PUBLISHED' ? `Published “${title.name}”.` : `Moved “${title.name}” back to drafts.`)
      await load()
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        onAuthError?.()
        return
      }
      setError(err?.message ?? 'Could not update the publish status.')
    } finally {
      setRowBusy(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await adminApi.remove(deleteTarget.id)
      notify?.(`Deleted “${deleteTarget.name}”.`)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        onAuthError?.()
        return
      }
      setError(err?.message ?? 'Could not delete this title.')
    } finally {
      setBusy(false)
    }
  }

  function resetFilters() {
    setQuery('')
    setTypeFilter('ALL')
    setGenreFilter('ALL')
    setYearFilter('ALL')
    setStatusFilter('ALL')
    setSort('newest')
  }

  const hasFilters =
    query || typeFilter !== 'ALL' || genreFilter !== 'ALL' || yearFilter !== 'ALL' || statusFilter !== 'ALL' || sort !== 'newest'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-prime">Catalogue</p>
          <h1 className="mt-1 text-[24px] font-bold tracking-tight md:text-[28px]">Content library</h1>
          <p className="mt-1 text-[12.5px] text-white/45">
            Search, filter and manage every title in the platform.
          </p>
        </div>
        <Link to="/admin/content/new">
          <Button variant="primary" size="lg">+ Add new content</Button>
        </Link>
      </div>

      {error && <Alert tone="error" onDismiss={() => setError(null)}>{error}</Alert>}

      <div className="rounded-xl border border-white/10 bg-panel/60 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[190px] flex-1">
            <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, cast, genres, tags…"
              className={`${inputCls} pl-8`}
            />
          </div>

          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className={`${selectCls} w-auto min-w-[140px]`} aria-label="Filter by content type">
            <option value="ALL">All content types</option>
            {CONTENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)} className={`${selectCls} w-auto min-w-[120px]`} aria-label="Filter by genre">
            <option value="ALL">All genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>

          <select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} className={`${selectCls} w-auto min-w-[110px]`} aria-label="Filter by year">
            <option value="ALL">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={`${selectCls} w-auto min-w-[120px]`} aria-label="Filter by status">
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>

          <select value={sort} onChange={(event) => setSort(event.target.value)} className={`${selectCls} w-auto min-w-[130px]`} aria-label="Sort content">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-2 text-[11.5px] font-semibold text-white/45 transition hover:border-white/25 hover:text-white"
            >
              <FilterIcon className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        <p className="mt-2 text-[10.5px] text-white/30">
          Showing {filtered.length} of {titles.length} titles
        </p>
      </div>

      {loading ? (
        <Spinner label="Loading content…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<LibraryIcon className="h-6 w-6" />}
          title={titles.length === 0 ? 'No content yet' : 'No titles match these filters'}
          message={
            titles.length === 0
              ? 'Use “Add new content” to create the first title in your OTT catalogue.'
              : 'Try clearing filters or searching for something else.'
          }
          action={
            titles.length === 0 ? (
              <Link to="/admin/content/new">
                <Button variant="primary" size="sm">Add new content</Button>
              </Link>
            ) : (
              <Button size="sm" onClick={resetFilters}>Clear filters</Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10">
          <div className="hidden grid-cols-[minmax(0,2fr)_120px_90px_110px_110px_110px_190px] gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/40 lg:grid">
            <span>Content</span>
            <span>Genre</span>
            <span>Year</span>
            <span>Age rating</span>
            <span>Status</span>
            <span>Uploaded</span>
            <span className="text-right">Actions</span>
          </div>

          {filtered.map((title) => {
            const type = CONTENT_TYPE_MAP[contentTypeOf(title)]
            const status = statusOf(title)
            return (
              <div
                key={title.id}
                className="grid gap-3 border-b border-white/5 px-3 py-3 transition last:border-b-0 hover:bg-white/[0.02] lg:grid-cols-[minmax(0,2fr)_120px_90px_110px_110px_110px_190px] lg:items-center lg:px-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={titlePoster(title, 120, 180)}
                    alt=""
                    className="h-[58px] w-[39px] shrink-0 rounded border border-white/10 object-cover"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.visibility = 'hidden'
                    }}
                  />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setPreview(title)}
                      className="block max-w-full truncate text-left text-[13px] font-semibold text-white/90 transition hover:text-prime"
                      title={title.name}
                    >
                      {title.name}
                    </button>
                    <p className="mt-0.5 truncate text-[10.5px] text-white/35">
                      {type?.icon} {type?.label ?? contentTypeOf(title)} · /title/{title.slug}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1 lg:hidden">
                      <StatusBadge status={title.publishStatus} scheduledAt={title.scheduledAt} />
                      <span className="text-[10px] text-white/35">{genreLabel(title)}</span>
                      <span className="text-[10px] text-white/35">· {ageLabel(title)}</span>
                      <span className="text-[10px] text-white/35">· {formatDate(title.addedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="hidden min-w-0 text-[11.5px] text-white/50 lg:block">
                  <span className="line-clamp-2">{genreLabel(title)}</span>
                </div>
                <div className="hidden text-[11.5px] text-white/50 lg:block">{title.year || '—'}</div>
                <div className="hidden lg:block">
                  <span className="rounded border border-white/12 px-1.5 py-0.5 text-[10px] text-white/55">{ageLabel(title)}</span>
                </div>
                <div className="hidden lg:block">
                  <StatusBadge status={title.publishStatus} scheduledAt={title.scheduledAt} />
                </div>
                <div className="hidden text-[11px] text-white/40 lg:block">{formatDate(title.addedAt)}</div>

                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => setPreview(title)}
                    title="View"
                    className="rounded border border-white/10 p-1.5 text-white/55 transition hover:border-white/30 hover:text-white"
                  >
                    <EyeIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/content/${title.id}/edit`)}
                    title="Edit"
                    className="rounded border border-white/10 p-1.5 text-white/55 transition hover:border-white/30 hover:text-white"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                  </button>
                  <Button
                    size="sm"
                    variant={status === 'PUBLISHED' ? 'secondary' : 'success'}
                    disabled={rowBusy === title.id}
                    onClick={() => togglePublished(title, status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED')}
                    title={status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                    className="gap-1"
                  >
                    <PublishedIcon className="h-3.5 w-3.5" />
                    {status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(title)}
                    title="Delete"
                    className="rounded border border-white/10 p-1.5 text-white/45 transition hover:border-red-400/40 hover:text-red-300"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.name ?? 'Content preview'}
        description={preview ? `${contentTypeLabel(preview)} · updated ${formatDate(preview.addedAt)}` : undefined}
        size="lg"
        footer={
          preview && (
            <>
              <Link to={`/title/${preview.slug}`} target="_blank" rel="noreferrer">
                <Button>View on site</Button>
              </Link>
              <Button variant="primary" onClick={() => navigate(`/admin/content/${preview.id}/edit`)}>
                Edit content
              </Button>
            </>
          )
        }
      >
        {preview && <ContentPreview title={preview} />}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this title?"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” will be removed from the catalogue, rows, search and public pages. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete title"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
