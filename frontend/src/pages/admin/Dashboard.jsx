import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import { titlePoster } from '../../lib/images'
import {
  CONTENT_TYPES,
  CONTENT_TYPE_MAP,
} from './contentTypes'
import {
  contentTypeOf,
  formatDate,
  formatDateTime,
  statusOf,
} from './adminUtils'
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  LibraryIcon,
  SectionCard,
  Spinner,
  StatusBadge,
  UploadIcon,
} from './ui'

function StatCard({ label, value, hint, tone = 'neutral' }) {
  const tones = {
    neutral: 'text-white',
    green: 'text-emerald-300',
    amber: 'text-amber-300',
    sky: 'text-sky-300',
    prime: 'text-prime',
  }
  return (
    <div className="rounded-xl border border-white/10 bg-panel/70 px-4 py-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{label}</p>
      <p className={`mt-1.5 text-[26px] font-bold leading-none ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1.5 text-[10.5px] text-white/30">{hint}</p>}
    </div>
  )
}

export default function Dashboard({ onAuthError }) {
  const [titles, setTitles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
      setError(err?.message ?? 'Could not load the catalogue.')
    } finally {
      setLoading(false)
    }
  }, [onAuthError])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const published = titles.filter((title) => statusOf(title) === 'PUBLISHED').length
    const drafts = titles.filter((title) => statusOf(title) === 'DRAFT').length
    const scheduled = titles.filter((title) => statusOf(title) === 'SCHEDULED').length
    const thisMonth = titles.filter((title) => {
      const date = new Date(title.addedAt)
      const now = new Date()
      return !Number.isNaN(date.getTime()) && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }).length
    return { total: titles.length, published, drafts, scheduled, thisMonth }
  }, [titles])

  const byType = useMemo(() => {
    const counts = {}
    titles.forEach((title) => {
      const type = contentTypeOf(title)
      counts[type] = (counts[type] ?? 0) + 1
    })
    const max = Math.max(1, ...Object.values(counts))
    return CONTENT_TYPES.map((type) => ({
      ...type,
      count: counts[type.value] ?? 0,
      percent: Math.round(((counts[type.value] ?? 0) / max) * 100),
    }))
      .filter((type) => type.count > 0)
      .sort((a, b) => b.count - a.count)
  }, [titles])

  const recent = useMemo(
    () =>
      [...titles]
        .sort((a, b) => new Date(b.addedAt ?? 0) - new Date(a.addedAt ?? 0))
        .slice(0, 6),
    [titles],
  )

  const nextScheduled = useMemo(
    () =>
      titles
        .filter((title) => statusOf(title) === 'SCHEDULED' && title.scheduledAt)
        .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
        .slice(0, 4),
    [titles],
  )

  if (loading) return <Spinner label="Loading dashboard…" />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-prime">Overview</p>
          <h1 className="mt-1 text-[24px] font-bold tracking-tight md:text-[28px]">Content dashboard</h1>
          <p className="mt-1 text-[12.5px] text-white/45">
            Everything you publish across movies, series, sports, kids and more.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/content">
            <Button>
              <LibraryIcon /> Content library
            </Button>
          </Link>
          <Link to="/admin/content/new">
            <Button variant="primary">
              <UploadIcon /> Add new content
            </Button>
          </Link>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Total content" value={stats.total} hint="All catalogue entries" />
        <StatCard label="Published" value={stats.published} tone="green" hint="Visible on the site" />
        <StatCard label="Drafts" value={stats.drafts} tone="amber" hint="Not visible publicly" />
        <StatCard label="Scheduled" value={stats.scheduled} tone="sky" hint="Publishing later" />
        <StatCard label="Added this month" value={stats.thisMonth} tone="prime" hint="New uploads" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <SectionCard
          title="Library by content type"
          description="Distribution across every category the CMS supports."
          icon={<LibraryIcon />}
        >
          {byType.length === 0 ? (
            <EmptyState
              title="No content yet"
              message="Add your first title to see the library breakdown."
              action={
                <Link to="/admin/content/new">
                  <Button variant="primary" size="sm">Add content</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {byType.map((type) => (
                <div key={type.value}>
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="flex items-center gap-1.5 text-white/65">
                      <span>{type.icon}</span>
                      {type.short}
                    </span>
                    <span className="font-semibold text-white/50">{type.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/8">
                    <div className="h-full rounded-full bg-prime/80" style={{ width: `${Math.max(6, type.percent)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Scheduled publishing" description="Upcoming releases queued by the team." icon={<LibraryIcon />}>
          {nextScheduled.length === 0 ? (
            <EmptyState title="Nothing scheduled" message="Use Schedule Publishing on the form to queue a release." />
          ) : (
            <ul className="space-y-2">
              {nextScheduled.map((title) => (
                <li key={title.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-white/75">{title.name}</p>
                    <p className="text-[10.5px] text-white/35">{formatDateTime(title.scheduledAt)}</p>
                  </div>
                  <StatusBadge status={title.publishStatus} scheduledAt={title.scheduledAt} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Recent uploads" description="The latest content added to the platform." icon={<UploadIcon />}>
        {recent.length === 0 ? (
          <EmptyState title="Your library is empty" message="New content will appear here after you create it." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {recent.map((title) => {
              const type = CONTENT_TYPE_MAP[contentTypeOf(title)]
              return (
                <Link
                  key={title.id}
                  to={`/admin/content/${title.id}/edit`}
                  className="group flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.015] p-2.5 transition hover:border-white/20 hover:bg-white/[0.04]"
                >
                  <img
                    src={titlePoster(title, 120, 180)}
                    alt=""
                    className="h-[60px] w-10 shrink-0 rounded border border-white/10 object-cover"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.visibility = 'hidden'
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold text-white/85 group-hover:text-white">{title.name}</p>
                    <p className="mt-0.5 text-[10.5px] text-white/35">
                      {type?.label ?? contentTypeOf(title)} · {formatDate(title.addedAt)}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <StatusBadge status={title.publishStatus} scheduledAt={title.scheduledAt} />
                      {title.featured && <Badge tone="prime">Featured</Badge>}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
