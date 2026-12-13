import { ApiError } from './api'
import { apiUrl } from './apiBase'

const ADMIN_TOKEN_KEY = 'pv.admin.token'
const ADMIN_SESSION_KEY = 'pv.admin.session'

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token)
  else localStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function getAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setAdminSession(session) {
  if (session) localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(ADMIN_SESSION_KEY)
}

async function request(path, options = {}) {
  const headers = {}
  const token = getAdminToken()
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(apiUrl(path), {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {
      /* ignore */
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined
  const text = await response.text()
  if (!text) return undefined
  return JSON.parse(text)
}

function upload(file, kind, onProgress) {
  return new Promise((resolve, reject) => {
    const token = getAdminToken()
    const xhr = new XMLHttpRequest()
    xhr.open('POST', apiUrl('/api/admin/uploads'))
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }
    xhr.onload = () => {
      let data = null
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && data) {
        resolve(data)
      } else {
        reject(new ApiError(xhr.status, data?.message ?? `Upload failed (${xhr.status})`))
      }
    }
    xhr.onerror = () => reject(new ApiError(0, 'Upload failed. Check your connection.'))
    const body = new FormData()
    body.append('file', file)
    body.append('kind', kind)
    xhr.send(body)
  })
}

export const adminApi = {
  login: (email, password) =>
    request('/api/admin/login', { method: 'POST', body: { email, password } }),
  titles: () => request('/api/admin/titles'),
  users: () => request('/api/admin/users'),
  title: (idOrSlug) => request(`/api/admin/titles/${encodeURIComponent(idOrSlug)}`),
  create: (body) => request('/api/admin/titles', { method: 'POST', body }),
  update: (idOrSlug, body) =>
    request(`/api/admin/titles/${encodeURIComponent(idOrSlug)}`, { method: 'PUT', body }),
  setStatus: (idOrSlug, status, scheduledAt) =>
    request(`/api/admin/titles/${encodeURIComponent(idOrSlug)}/status`, {
      method: 'PATCH',
      body: { status, scheduledAt: scheduledAt ?? null },
    }),
  remove: (idOrSlug) =>
    request(`/api/admin/titles/${encodeURIComponent(idOrSlug)}`, { method: 'DELETE' }),
  upload,
  deleteUpload: (url) =>
    request(`/api/admin/uploads?url=${encodeURIComponent(url)}`, { method: 'DELETE' }),
}
