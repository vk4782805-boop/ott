import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { POPULAR_SPORTS } from '../lib/sports'
import { useAuth } from '../state/AuthContext'
import { ErrorState, Spinner } from '../components/Feedback'
import { Hero } from '../components/Hero'
import { RowShelf } from '../components/RowShelf'
import { SportsCategoryCarousel } from '../components/SportsCategoryCarousel'
import { CloseIcon, TrophyIcon } from '../components/icons'

export default function Sports() {
  const { profile } = useAuth()
  const kids = profile?.kids ?? false
  const [items, setItems] = useState(null)
  const [error, setError] = useState(null)
  const [params, setParams] = useSearchParams()

  const activeKey = params.get('sport')
  const activeSport = POPULAR_SPORTS.find((sport) => sport.key === activeKey) ?? null

  useEffect(() => {
    let active = true
    setItems(null)
    setError(null)
    api
      .get(`/api/catalog/browse?genre=Sport&sort=popular&size=100&kids=${kids}`)
      .then((row) => {
        if (active) setItems(row.items ?? [])
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load sports')
      })
    return () => {
      active = false
    }
  }, [kids])

  if (kids) return <Navigate to="/home" replace />
  if (error) return <ErrorState message={error} />
  if (!items) return <Spinner label="Loading sports" />

  if (items.length === 0) {
    return (
      <div className="px-4 py-24 text-center md:px-7">
        <TrophyIcon className="mx-auto h-10 w-10 text-white/20" />
        <p className="mt-3 text-sm text-white/50">No sports titles available right now.</p>
      </div>
    )
  }

  const visible = activeSport
    ? items.filter((title) => activeSport.slugs.includes(title.slug))
    : items
  const movies = visible.filter((title) => title.type === 'MOVIE')
  const series = visible.filter((title) => title.type === 'SERIES')

  const rows = activeSport
    ? visible.length
      ? [
          {
            id: `sport-${activeSport.key}`,
            title: `${activeSport.label} picks`,
            layout: 'poster',
            items: visible,
            moreTo: '/sports',
          },
        ]
      : []
    : [
        { id: 'sports-trending', title: 'Trending in sports', layout: 'poster', items, moreTo: '/sports' },
        movies.length
          ? { id: 'sports-movies', title: 'Sports movies', layout: 'poster', items: movies, moreTo: '/sports' }
          : null,
        series.length
          ? { id: 'sports-series', title: 'Sports series', layout: 'poster', items: series, moreTo: '/sports' }
          : null,
      ].filter(Boolean)

  function toggleSport(key) {
    if (activeSport?.key === key) setParams({})
    else setParams({ sport: key })
  }

  return (
    <div className="pb-16">
      <Hero titles={items.slice(0, 5)} />

      <div className="relative z-10 -mt-10">
        <div className="mx-4 mb-1 flex items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-r from-[#2a1208] via-[#151515] to-[#0b1b2a] px-5 py-4 md:mx-7">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-prime/15 text-prime">
            <TrophyIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-prime">Sports</p>
            <h2 className="text-lg font-bold md:text-xl">The game is on.</h2>
            <p className="text-[12.5px] text-white/55">
              Big matches, comeback stories and sports drama &mdash; all in one place.
            </p>
          </div>
        </div>

        <section className="mt-8">
          <div className="mb-3 flex items-end justify-between gap-3 px-4 md:px-7">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">
                Popular sports
              </h2>
              <p className="mt-0.5 text-[11.5px] text-white/40">Pick a sport to jump straight in.</p>
            </div>
            {activeSport && (
              <button
                type="button"
                onClick={() => setParams({})}
                className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/70 transition hover:border-white/30 hover:text-white"
              >
                <CloseIcon className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="px-4 md:px-7">
            <SportsCategoryCarousel activeKey={activeSport?.key} onSelect={toggleSport} />
          </div>
        </section>

        {activeSport && visible.length === 0 ? (
          <div className="mt-14 px-4 text-center">
            <TrophyIcon className="mx-auto h-9 w-9 text-white/15" />
            <p className="mt-3 text-sm text-white/50">
              No {activeSport.label.toLowerCase()} titles on this profile yet.
            </p>
            <button
              type="button"
              onClick={() => setParams({})}
              className="mt-4 rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-black transition hover:bg-white/85"
            >
              Browse all sports
            </button>
          </div>
        ) : (
          rows.map((row) => <RowShelf key={row.id} row={row} />)
        )}
      </div>
    </div>
  )
}
