import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { ErrorState, PosterGridSkeleton } from '../components/Feedback'
import { TitleCardView } from '../components/TitleCard'
import { WildlifeIcon } from '../components/icons'

export default function Wildlife() {
  const { profile } = useAuth()
  const kids = profile?.kids ?? false
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setItems(null)
    setError(null)
    api
      .get(`/api/catalog/browse?contentType=WILDLIFE&sort=popular&size=100&kids=${kids}`)
      .then((row) => {
        if (active) setItems(row.items ?? [])
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load wildlife programmes')
      })
    return () => {
      active = false
    }
  }, [kids])

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 pb-16 pt-8 md:px-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-prime">Wildlife</p>
          <h1 className="mt-2 text-[26px] font-bold tracking-tight md:text-[32px]">Wildlife & nature</h1>
          <p className="mt-1 text-[13px] text-white/50">
            {items?.length ? `${items.length} programmes · Included with Zineflix` : 'Documentaries and nature programmes.'}
          </p>
        </div>
        <span className="hidden h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/30 sm:flex">
          <WildlifeIcon className="h-6 w-6" />
        </span>
      </div>

      {error ? (
        <ErrorState message={error} />
      ) : !items ? (
        <PosterGridSkeleton />
      ) : items.length === 0 ? (
        <div className="mt-10 flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02]">
          <div className="flex flex-col items-center px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-white/35">
              <WildlifeIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-[17px] font-semibold text-white/85">No wildlife programmes available</h2>
            <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-white/45">
              Wildlife programmes will appear here as soon as they are published from the admin studio.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((item) => (
            <TitleCardView key={item.id} title={item} className="w-full" />
          ))}
        </div>
      )}
    </div>
  )
}
