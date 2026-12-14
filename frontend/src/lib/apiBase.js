const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

export function apiWsUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (API_BASE_URL) {
    try {
      const base = new URL(API_BASE_URL)
      base.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${base.origin}${normalizedPath}`
    } catch {
      /* fall through to the current origin */
    }
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}${normalizedPath}`
}
