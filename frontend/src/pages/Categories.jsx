import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { ErrorState, Spinner } from '../components/Feedback'
import { LanguageShelf } from '../components/LanguageShelf'
import { SportsCategoryCarousel } from '../components/SportsCategoryCarousel'

export default function Categories() {
  const { profile } = useAuth()
  const kids = profile?.kids ?? false
  const [genres, setGenres] = useState([])
  const [languages, setLanguages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([
      api.get(`/api/catalog/genres?kids=${kids}`),
      api.get(`/api/catalog/languages?kids=${kids}`),
    ])
      .then(([genreList, languageList]) => {
        if (active) {
          setGenres(genreList)
          setLanguages(languageList)
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load categories')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [kids])

  if (error) return <ErrorState message={error} />
  if (loading) return <Spinner label="Loading categories" />

  return (
    <div className="px-4 pb-16 pt-7 md:px-7">
      <h1 className="text-[26px] font-bold tracking-tight md:text-[32px]">Categories</h1>
      <p className="mt-1 text-[13px] text-white/50">Explore movies and TV shows by genre.</p>

      <LanguageShelf languages={languages} />

      <section className="mt-8">
        <div className="mb-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">Genres</h2>
        </div>
        {genres.length === 0 ? (
          <p className="text-sm text-white/50">No genres are available right now.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {genres
              .filter((genre) => genre.toLowerCase() !== 'sport')
              .map((genre) => (
                <Link
                  key={genre}
                  to={`/browse?genre=${encodeURIComponent(genre)}`}
                  className="group flex min-h-24 items-end rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.12] to-white/[0.03] p-4 text-left transition hover:border-prime/60 hover:from-prime/15 hover:to-white/[0.04]"
                >
                  <span className="text-[15px] font-semibold text-white/85 transition group-hover:text-white">{genre}</span>
                </Link>
              ))}
          </div>
        )}
      </section>

      {!kids && (
        <section className="mt-9">
          <div className="mb-3">
            <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">Popular sports</h2>
            <p className="mt-0.5 text-[11.5px] text-white/40">Pick a sport to jump straight in.</p>
          </div>
          <SportsCategoryCarousel />
        </section>
      )}
    </div>
  )
}
