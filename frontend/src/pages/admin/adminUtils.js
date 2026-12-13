import { CONTENT_TYPE_MAP, splitList, uniqueList } from './contentTypes'

export function statusOf(title) {
  return String(title?.publishStatus || 'PUBLISHED').toUpperCase()
}

export function contentTypeOf(title) {
  if (title?.contentType && CONTENT_TYPE_MAP[title.contentType]) return title.contentType
  return title?.type === 'SERIES' ? 'SERIES' : 'MOVIE'
}

export function contentTypeLabel(title) {
  return CONTENT_TYPE_MAP[contentTypeOf(title)]?.label ?? contentTypeOf(title)
}

export function formatDate(value, options) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, options ?? { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Convert a backend Instant (ISO) into a `datetime-local` input value. */
export function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 16)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function ageLabel(title) {
  return title?.ageRestriction || title?.certification || title?.maturityRating || '—'
}

export function genreLabel(title) {
  const genres = Array.isArray(title?.genres) ? title.genres : []
  return genres.length ? genres.slice(0, 2).join(', ') : '—'
}

export function humanLanguages(title) {
  return uniqueList(Array.isArray(title?.languages) ? title.languages : splitList(title?.languages))
}
