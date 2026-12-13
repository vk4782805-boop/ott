import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { photo } from '../lib/images'
import { Artwork } from './Artwork'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

const LANGUAGE_META = {
  Telugu: { native: 'తెలుగు', photo: 614810 },
  Hindi: { native: 'हिन्दी', photo: 733872 },
  English: { native: 'English', photo: 936119 },
  Tamil: { native: 'தமிழ்', photo: 220453 },
  Kannada: { native: 'ಕನ್ನಡ', photo: 2379004 },
  Malayalam: { native: 'മലയാളം', photo: 1681010 },
  Marathi: { native: 'मराठी', photo: 1040881 },
  Bengali: { native: 'বাংলা', photo: 769772 },
}

const PALETTES = {
  Telugu: { from: '#6E1128', to: '#27040D', accent: '#FF8DA6' },
  Hindi: { from: '#5C2A08', to: '#1F0D02', accent: '#FFB877' },
  English: { from: '#0B3A5C', to: '#03111D', accent: '#7CC7FF' },
  Tamil: { from: '#4A2A08', to: '#1A0D02', accent: '#F9C76B' },
  Kannada: { from: '#3C1370', to: '#120524', accent: '#C39BFF' },
  Malayalam: { from: '#0B4A32', to: '#03150E', accent: '#7BE3B2' },
  Marathi: { from: '#5C1230', to: '#1D0310', accent: '#FF9BBE' },
  Bengali: { from: '#123C5C', to: '#04121D', accent: '#8FD4FF' },
}

const FALLBACKS = [
  { from: '#2A1700', to: '#120A00', accent: '#F5B95A' },
  { from: '#180A2E', to: '#08040F', accent: '#B08CFF' },
  { from: '#07281F', to: '#040F0B', accent: '#6FE0BD' },
  { from: '#2B0A0A', to: '#120404', accent: '#FF9A9A' },
]

export function LanguageShelf({ languages }) {
  const scroller = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const update = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setCanLeft(el.scrollLeft > 8)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }, [])

  useEffect(() => {
    update()
    const el = scroller.current
    if (!el) return
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update, languages.length])

  if (languages.length === 0) return null

  function scroll(direction) {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <section className="mt-7">
      <div className="mb-2 flex items-end justify-between px-4 md:px-7">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">
            Popular languages
          </h2>
          <p className="mt-0.5 text-[11.5px] text-white/40">Pick a language to see movies and shows in it.</p>
        </div>
        <Link
          to="/browse"
          className="hidden shrink-0 items-center gap-0.5 text-[11px] font-medium text-white/45 transition hover:text-prime sm:flex"
        >
          See all <ChevronRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="group/language relative">
        {canLeft && (
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll languages left"
            className="absolute left-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-r from-ink via-ink/80 to-transparent text-white opacity-0 transition group-hover/language:opacity-100 md:w-12"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 hover:bg-black/85">
              <ChevronLeftIcon className="h-4 w-4" />
            </span>
          </button>
        )}

        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 md:px-7"
        >
          {languages.map((language, index) => {
            const palette = PALETTES[language.name] ?? FALLBACKS[index % FALLBACKS.length]
            const meta = LANGUAGE_META[language.name]
            return (
              <Link
                key={language.name}
                to={`/browse?language=${encodeURIComponent(language.name)}`}
                className="group relative h-[150px] w-[270px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 transition duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:shadow-lg hover:shadow-black/40 sm:w-[290px]"
              >
                <Artwork
                  src={meta ? photo(meta.photo, 700, 400) : undefined}
                  alt=""
                  from={palette.from}
                  to={palette.to}
                  className="h-full w-full rounded-none border-0"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-[27px] font-bold leading-none tracking-tight text-white drop-shadow-lg">
                      {meta?.native ?? language.name}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-white/75">
                      {language.name}
                      <span className="text-white/45">·</span>
                      {language.count} {language.count === 1 ? 'title' : 'titles'}
                      <ChevronRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </p>
                  </div>
                </Artwork>
              </Link>
            )
          })}
        </div>

        {canRight && (
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll languages right"
            className="absolute right-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-l from-ink via-ink/80 to-transparent text-white opacity-0 transition group-hover/language:opacity-100 md:w-12"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 hover:bg-black/85">
              <ChevronRightIcon className="h-4 w-4" />
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
