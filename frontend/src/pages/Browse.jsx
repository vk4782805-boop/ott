import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { ErrorState, PosterGridSkeleton } from '../components/Feedback'
import { TitleCardView } from '../components/TitleCard'

const SORTS = [
  { value: 'popular', label: 'Featured' },
  { value: 'year', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'az', label: 'A-Z' },
]

export default function Browse({ type }) {
  const { profile } = useAuth()
  const kids = profile?.kids ?? false
  const [params, setParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [genres, setGenres] = useState([])
  const [languages, setLanguages] = useState([])
  const [years, setYears] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const genre = params.get('genre') ?? 'All'
  const language = params.get('language') ?? 'All'
  const year = params.get('year') ?? 'All'
  const sort = params.get('sort') ?? 'popular'

  useEffect(() => {
    api
      .get(`/api/catalog/genres?kids=${kids}`)
      .then(setGenres)
      .catch(() => setGenres([]))
    api
      .get(`/api/catalog/languages?kids=${kids}`)
      .then((list) => setLanguages(list.map((item) => item.name)))
      .catch(() => setLanguages([]))
    const yearQuery = new URLSearchParams({ kids: String(kids) })
    if (type) yearQuery.set('type', type)
    api
      .get(`/api/catalog/years?${yearQuery.toString()}`)
      .then(setYears)
      .catch(() => setYears([]))
  }, [kids, type])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    const query = new URLSearchParams({ sort, size: '60', kids: String(kids) })
    if (type) query.set('type', type)
    if (genre && genre !== 'All') query.set('genre', genre)
    if (language && language !== 'All') query.set('language', language)
    if (year && year !== 'All') query.set('year', year)
    api
      .get(`/api/catalog/browse?${query.toString()}`)
      .then((row) => {
        if (active) setItems(row.items)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load titles')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [type, genre, language, year, sort, kids])

  const title =
    language === 'All'
      ? type === 'MOVIE'
        ? 'Movies'
        : type === 'SERIES'
          ? 'TV shows'
          : 'All titles'
      : `${language} ${type === 'MOVIE' ? 'movies' : type === 'SERIES' ? 'TV shows' : 'titles'}`
  const filteredGenres = useMemo(() => ['All', ...genres], [genres])
  const filteredLanguages = useMemo(() => ['All', ...languages], [languages])

  function update(key, value) {
    const next = new URLSearchParams(params)
    if (!value || value === 'All') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <div className="pb-16">
      <div className="px-4 pb-3 pt-7 md:px-7">
        <h1 className="text-[26px] font-bold tracking-tight md:text-[32px]">{title}</h1>
        <p className="mt-1 text-[13px] text-white/50">
          {items.length > 0 ? `${items.length} titles` : 'Browse the full catalogue'} · Included with Zineflix
        </p>

        <div className="mt-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="hidden w-[56px] shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/35 sm:block">
              Language
            </span>
            <div className="no-scrollbar flex max-w-full flex-1 gap-2 overflow-x-auto pb-1">
              {filteredLanguages.map((l) => (
                <button
                  key={l}
                  onClick={() => update('language', l)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] transition ${
                    language === l
                      ? 'border-prime bg-prime/15 text-prime'
                      : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden w-[56px] shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/35 sm:block">
              Genre
            </span>
            <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
              {filteredGenres.map((g) => (
                <button
                  key={g}
                  onClick={() => update('genre', g)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] transition ${
                    genre === g
                      ? 'border-prime bg-prime/15 text-prime'
                      : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <select
                value={year}
                onChange={(e) => update('year', e.target.value)}
                className="rounded-md border border-white/15 bg-panel px-3 py-1.5 text-[12.5px] text-white/80 focus:border-prime focus:outline-none"
                aria-label="Filter by year"
              >
                <option value="All">All years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select
                value={sort}
                onChange={(e) => update('sort', e.target.value)}
                className="rounded-md border border-white/15 bg-panel px-3 py-1.5 text-[12.5px] text-white/80 focus:border-prime focus:outline-none"
                aria-label="Sort titles"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} />
      ) : loading ? (
        <PosterGridSkeleton />
      ) : items.length === 0 ? (
        <div className="px-4 py-20 text-center text-sm text-white/50">No titles found for this filter.</div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 px-4 py-4 sm:grid-cols-3 md:grid-cols-4 md:px-7 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((item) => (
            <TitleCardView key={item.id} title={item} className="w-full" />
          ))}
        </div>
      )}
    </div>
  )
}
