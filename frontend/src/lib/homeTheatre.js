import { api } from './api'

const HOST_KEY_PREFIX = 'pv.homeTheatre.host.'

export function rememberHostToken(code, token) {
  try {
    sessionStorage.setItem(`${HOST_KEY_PREFIX}${String(code).toUpperCase()}`, token)
  } catch {
    /* Private browsing can block session storage. */
  }
}

export function hostTokenFor(code) {
  try {
    return sessionStorage.getItem(`${HOST_KEY_PREFIX}${String(code).toUpperCase()}`)
  } catch {
    return null
  }
}

export function forgetHostToken(code) {
  try {
    sessionStorage.removeItem(`${HOST_KEY_PREFIX}${String(code).toUpperCase()}`)
  } catch {
    /* ignore */
  }
}

export function createHomeTheatre({ slug, episodeId, hostName, startSeconds }) {
  return api.post('/api/home-theatre', {
    slug,
    episodeId: episodeId ?? null,
    hostName: hostName ?? null,
    startSeconds: startSeconds ?? null,
  })
}

export function fetchHomeTheatre(code) {
  return api.get(`/api/home-theatre/${encodeURIComponent(code)}`)
}

export function endHomeTheatre(code, hostToken) {
  return api.post(`/api/home-theatre/${encodeURIComponent(code)}/end`, { hostToken })
}

export function homeTheatreLink(code) {
  if (typeof window === 'undefined') return `/home-theatre/${code}`
  return `${window.location.origin}/home-theatre/${code}`
}
