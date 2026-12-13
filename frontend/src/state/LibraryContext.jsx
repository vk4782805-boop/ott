import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const LibraryContext = createContext(null)

export function useLibrary() {
  const value = useContext(LibraryContext)
  if (!value) throw new Error('useLibrary must be used inside LibraryProvider')
  return value
}

export function LibraryProvider({ children }) {
  const { user, profile } = useAuth()
  const { push } = useToast()
  const [watchlist, setWatchlist] = useState(new Set())

  const reload = useCallback(async () => {
    if (!user || !profile) {
      setWatchlist(new Set())
      return
    }
    try {
      const items = await api.get(`/api/library/watchlist?profileId=${profile.id}`)
      setWatchlist(new Set(items.map((item) => item.id)))
    } catch {
      setWatchlist(new Set())
    }
  }, [user, profile])

  useEffect(() => {
    void reload()
  }, [reload])

  const toggleWatchlist = useCallback(
    async (titleId) => {
      if (!user || !profile) {
        push('Sign in to add titles to your watchlist', 'info')
        return false
      }
      const wasSaved = watchlist.has(titleId)
      setWatchlist((prev) => {
        const next = new Set(prev)
        if (wasSaved) next.delete(titleId)
        else next.add(titleId)
        return next
      })
      try {
        const result = await api.post(
          `/api/library/watchlist/${titleId}?profileId=${profile.id}`,
        )
        push(result.inWatchlist ? 'Added to Watchlist' : 'Removed from Watchlist', 'success')
        return result.inWatchlist
      } catch (error) {
        setWatchlist((prev) => {
          const next = new Set(prev)
          if (wasSaved) next.add(titleId)
          else next.delete(titleId)
          return next
        })
        push(error instanceof Error ? error.message : 'Could not update watchlist', 'error')
        return wasSaved
      }
    },
    [user, profile, watchlist, push],
  )

  const isSaved = useCallback((titleId) => watchlist.has(titleId), [watchlist])

  const value = useMemo(
    () => ({ watchlist, toggleWatchlist, isSaved, reload }),
    [watchlist, toggleWatchlist, isSaved, reload],
  )

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}
