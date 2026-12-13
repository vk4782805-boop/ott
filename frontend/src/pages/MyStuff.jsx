import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { ContinueRow } from '../components/ContinueRow'
import { EmptyState, PosterGridSkeleton } from '../components/Feedback'
import { TitleCardView } from '../components/TitleCard'
import { BookmarkIcon } from '../components/icons'

export default function MyStuff() {
  const { user, profile } = useAuth()
  const [watchlist, setWatchlist] = useState([])
  const [continueItems, setContinueItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user || !profile) {
      setWatchlist([])
      setContinueItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [saved, recent] = await Promise.all([
        api.get(`/api/library/watchlist?profileId=${profile.id}`),
        api.get(`/api/library/continue?profileId=${profile.id}`),
      ])
      setWatchlist(saved)
      setContinueItems(recent)
    } catch {
      setWatchlist([])
      setContinueItems([])
    } finally {
      setLoading(false)
    }
  }, [user, profile])

  useEffect(() => {
    void load()
  }, [load])

  if (!user || !profile) {
    return (
      <EmptyState
        title="Your stuff lives here"
        body="Sign in to build a watchlist and pick up every title right where you left off."
        icon={<BookmarkIcon className="h-6 w-6" />}
        action={
          <div className="flex items-center gap-2.5">
            <Link to="/signin" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85">
              Sign in
            </Link>
            <Link to="/signup" className="rounded-md border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:border-white">
              Join Zineflix
            </Link>
          </div>
        }
      />
    )
  }

  return (
    <div className="pb-16 pt-7">
      <div className="px-4 md:px-7">
        <h1 className="text-[26px] font-bold tracking-tight md:text-[32px]">My Stuff</h1>
        <p className="mt-1 text-[13px] text-white/50">
          {profile.name}&rsquo;s watchlist and everything in progress.
        </p>
      </div>

      {continueItems.length > 0 && (
        <ContinueRow
          items={continueItems}
          onChanged={() => void load()}
        />
      )}

      <div className="mt-8 px-4 md:px-7">
        <div className="flex items-end justify-between">
          <h2 className="text-[17px] font-semibold text-white/90">Watchlist</h2>
          {watchlist.length > 0 && (
            <span className="text-[12px] text-white/40">{watchlist.length} title{watchlist.length === 1 ? '' : 's'}</span>
          )}
        </div>
      </div>

      {loading ? (
        <PosterGridSkeleton count={8} />
      ) : watchlist.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty"
          body="Tap the + on any title to save it here for later. Your list is kept per profile."
          icon={<BookmarkIcon className="h-6 w-6" />}
          action={
            <Link to="/movies" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85">
              Browse movies
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 px-4 pt-4 sm:grid-cols-3 md:grid-cols-4 md:px-7 lg:grid-cols-5 xl:grid-cols-6">
          {watchlist.map((item) => (
            <TitleCardView key={item.id} title={item} className="w-full" />
          ))}
        </div>
      )}
    </div>
  )
}
