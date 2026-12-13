import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from '../lib/api'

const PROFILE_KEY = 'pv.profile'

const AuthContext = createContext(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeProfileId, setActiveProfileId] = useState(() => localStorage.getItem(PROFILE_KEY))

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api
      .get('/api/auth/me')
      .then((me) => setUser(me))
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const profiles = user?.profiles ?? []
  const profile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null

  useEffect(() => {
    if (profile && profile.id !== activeProfileId) {
      setActiveProfileId(profile.id)
      localStorage.setItem(PROFILE_KEY, profile.id)
    }
  }, [profile, activeProfileId])

  const applyAuth = useCallback((response) => {
    setToken(response.token)
    setUser(response.user)
    const first = response.user.profiles[0]
    if (first) {
      setActiveProfileId(first.id)
      localStorage.setItem(PROFILE_KEY, first.id)
    }
  }, [])

  const login = useCallback(
    async (email, password) => {
      const response = await api.post('/api/auth/login', { email, password }, { auth: false })
      applyAuth(response)
    },
    [applyAuth],
  )

  const register = useCallback(
    async (input) => {
      const response = await api.post('/api/auth/register', input, { auth: false })
      applyAuth(response)
    },
    [applyAuth],
  )

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    setActiveProfileId(null)
    localStorage.removeItem(PROFILE_KEY)
  }, [])

  const setActiveProfile = useCallback((profileId) => {
    setActiveProfileId(profileId)
    localStorage.setItem(PROFILE_KEY, profileId)
  }, [])

  const refresh = useCallback(async () => {
    if (!getToken()) return
    const me = await api.get('/api/auth/me')
    setUser(me)
  }, [])

  const addProfile = useCallback(async (input) => {
    const created = await api.post('/api/profiles', input)
    setUser((prev) => (prev ? { ...prev, profiles: [...prev.profiles, created] } : prev))
    return created
  }, [])

  const updateProfile = useCallback(async (profileId, input) => {
    const updated = await api.patch(`/api/profiles/${profileId}`, input)
    setUser((prev) =>
      prev ? { ...prev, profiles: prev.profiles.map((p) => (p.id === profileId ? updated : p)) } : prev,
    )
  }, [])

  const deleteProfile = useCallback(async (profileId) => {
    await api.delete(`/api/profiles/${profileId}`)
    setUser((prev) => (prev ? { ...prev, profiles: prev.profiles.filter((p) => p.id !== profileId) } : prev))
  }, [])

  const value = useMemo(
    () => ({
      user,
      profile,
      profiles,
      activeProfileId: profile?.id ?? null,
      loading,
      login,
      register,
      logout,
      setActiveProfile,
      refresh,
      addProfile,
      updateProfile,
      deleteProfile,
    }),
    [user, profile, profiles, loading, login, register, logout, setActiveProfile, refresh, addProfile, updateProfile, deleteProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
