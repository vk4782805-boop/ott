import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import { ContinueRow } from '../components/ContinueRow'
import { ErrorState, Spinner } from '../components/Feedback'
import { Hero } from '../components/Hero'
import { LanguageShelf } from '../components/LanguageShelf'
import { ZineflixLogo } from '../components/Logo'
import { RowShelf } from '../components/RowShelf'

export default function Home() {
  const { user, profile } = useAuth()
  const kids = profile?.kids ?? false
  const [data, setData] = useState(null)
  const [languages, setLanguages] = useState([])
  const [continueItems, setContinueItems] = useState([])
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setError(null)
    setData(null)
    try {
      const home = await api.get(`/api/catalog/home?kids=${kids}`)
      setData(home)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the catalog')
    }
  }, [kids])

  const loadContinue = useCallback(async () => {
    if (!user || !profile) {
      setContinueItems([])
      return
    }
    try {
      const items = await api.get(`/api/library/continue?profileId=${profile.id}`)
      setContinueItems(items)
    } catch {
      setContinueItems([])
    }
  }, [user, profile])

  const loadLanguages = useCallback(async () => {
    try {
      const list = await api.get(`/api/catalog/languages?kids=${kids}`)
      setLanguages(list)
    } catch {
      setLanguages([])
    }
  }, [kids])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    void loadLanguages()
  }, [loadLanguages])

  useEffect(() => {
    void loadContinue()
  }, [loadContinue])

  if (error) return <ErrorState message={error} onRetry={() => void load()} />
  if (!data) return <Spinner label="Loading Zineflix" />

  const progressById = new Map(continueItems.map((item) => [item.title.id, item.progress.percent]))
  const rows = data.rows

  return (
    <div>
      <Hero titles={data.hero} />

      <div className="relative z-10 -mt-10 pb-10">
        {continueItems.length > 0 && <ContinueRow items={continueItems} onChanged={() => void loadContinue()} />}

        {rows.map((row, index) => (
          <div key={row.id}>
            <RowShelf row={row} progressById={progressById} />
            {row.id === 'top10' && <LanguageShelf languages={languages} />}
            {index === 3 && (
              <section className="mx-4 mt-2 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r from-[#2a1208] via-[#171717] to-[#241006] px-6 py-7 md:mx-7 md:px-9">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-prime">Zineflix membership</p>
                    <h3 className="mt-2 text-xl font-bold md:text-2xl">One membership. Endless entertainment.</h3>
                    <p className="mt-1.5 max-w-xl text-[13px] text-white/60">
                      Stream Zineflix Originals, blockbuster movies and live sport. Watch on any device, download for offline,
                      and switch profiles so everyone gets their own recommendations.
                    </p>
                  </div>
                  <Link
                    to={user ? '/account' : '/signup'}
                    className="shrink-0 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/85"
                  >
                    {user ? 'Try Zineflix paid' : 'Try Zineflix free'}
                  </Link>
                </div>
              </section>
            )}
          </div>
        ))}
      </div>

      <footer className="border-t border-white/5 px-4 py-10 md:px-7">
        <div className="flex flex-col items-center gap-4 text-center">
          <ZineflixLogo />
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-white/45">
            <Link to="/home" className="hover:text-white">Home</Link>
            <Link to="/movies" className="hover:text-white">Movies</Link>
            <Link to="/tv" className="hover:text-white">TV shows</Link>
            {!kids && <Link to="/sports" className="hover:text-white">Sports</Link>}
            <Link to="/my-stuff" className="hover:text-white">My Stuff</Link>
            <Link to="/profiles" className="hover:text-white">Profiles</Link>
          </div>
          <p className="max-w-2xl text-[11px] leading-relaxed text-white/30">
            Demo streaming platform built with React, Tailwind CSS, Spring Boot and MongoDB. Titles, artwork and
            people are fictional. Playback uses open sample media.
          </p>
        </div>
      </footer>
    </div>
  )
}
