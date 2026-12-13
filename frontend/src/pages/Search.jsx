import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { EmptyState, PosterGridSkeleton } from '../components/Feedback'
import { TitleCardView } from '../components/TitleCard'
import { SearchIcon } from '../components/icons'

const SUGGESTIONS = ['Neon District', 'Zineflix Originals', 'Thriller', 'Comedy', 'Sci-Fi', 'Drama']

export default function Search() {
  const { profile } = useAuth()
  const kids = profile?.kids ?? false
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [input, setInput] = useState(q)
  const [results, setResults] = useState([])
  const [trending, setTrending] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setInput(q)
  }, [q])

  useEffect(() => {
    api
      .get(`/api/catalog/browse?sort=popular&size=12&kids=${kids}`)
      .then((row) => setTrending(row.items))
      .catch(() => setTrending([]))
  }, [kids])

  useEffect(() => {
    const term = q.trim()
    if (!term) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      api
        .get(`/api/catalog/search?q=${encodeURIComponent(term)}&limit=48&kids=${kids}`, { signal: controller.signal })
        .then((res) => setResults(res.items))
        .catch(() => undefined)
        .finally(() => setLoading(false))
    }, 220)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [q, kids])

  function submit(term) {
    const next = new URLSearchParams()
    if (term.trim()) next.set('q', term.trim())
    setParams(next, { replace: true })
  }

  // Debounced live search while typing
  useEffect(() => {
    if (input === q) return
    const timer = window.setTimeout(() => submit(input), 500)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input])

  const showResults = q.trim().length > 0

  return (
    <div className="pb-16 pt-6">
      <div className="px-4 md:px-7">
        <h1 className="text-[24px] font-bold tracking-tight md:text-[30px]">Search</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
          className="mt-4 flex max-w-2xl items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 focus-within:border-prime/70"
        >
          <SearchIcon className="h-5 w-5 text-white/50" />
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search movies, series, genres, cast"
            aria-label="Search"
            className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput('')
                submit('')
              }}
              className="text-[11px] uppercase tracking-wider text-white/40 hover:text-white"
            >
              Clear
            </button>
          )}
        </form>

        {!showResults && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-[12px] uppercase tracking-[0.16em] text-white/35">Try</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setInput(s)
                  submit(s)
                }}
                className="rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-white/65 transition hover:border-white/40 hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        {showResults ? (
          loading && results.length === 0 ? (
            <PosterGridSkeleton count={8} />
          ) : results.length === 0 ? (
            <EmptyState
              title={`No results for “${q}”`}
              body="Try a different title, genre, actor or keyword. Search works across the whole catalogue."
              icon={<SearchIcon className="h-6 w-6" />}
              action={
                <Link to="/movies" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink">
                  Browse movies
                </Link>
              }
            />
          ) : (
            <>
              <p className="px-4 pb-3 text-[12.5px] text-white/45 md:px-7">
                {results.length} result{results.length === 1 ? '' : 's'} for “{q}”
              </p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-7 px-4 sm:grid-cols-3 md:grid-cols-4 md:px-7 lg:grid-cols-5 xl:grid-cols-6">
                {results.map((item) => (
                  <TitleCardView key={item.id} title={item} className="w-full" />
                ))}
              </div>
            </>
          )
        ) : (
          <>
            <h2 className="px-4 pb-3 text-[15px] font-semibold text-white/80 md:px-7">Trending on Zineflix</h2>
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 px-4 sm:grid-cols-3 md:grid-cols-4 md:px-7 lg:grid-cols-5 xl:grid-cols-6">
              {trending.map((item) => (
                <TitleCardView key={item.id} title={item} className="w-full" />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
