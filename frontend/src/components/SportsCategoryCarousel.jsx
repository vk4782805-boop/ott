import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POPULAR_SPORTS } from '../lib/sports'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from './icons'

export function SportsCategoryCarousel({ activeKey = null, onSelect }) {
  const scroller = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScroll = useCallback(() => {
    const element = scroller.current
    if (!element) return
    setCanScrollLeft(element.scrollLeft > 8)
    setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 8)
  }, [])

  useEffect(() => {
    updateScroll()
    const element = scroller.current
    if (!element) return
    element.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)
    return () => {
      element.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [updateScroll])

  function scroll(direction) {
    const element = scroller.current
    if (!element) return
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <div className="group/sports relative">
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll sports left"
          className="absolute left-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-r from-ink via-ink/80 to-transparent text-white md:w-12"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 hover:bg-black/85">
            <ChevronLeftIcon className="h-4 w-4" />
          </span>
        </button>
      )}
      <div
        ref={scroller}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-1 pb-2"
      >
        {POPULAR_SPORTS.map((sport) => {
          const selected = activeKey === sport.key
          const className = `group relative aspect-[16/10] w-[270px] shrink-0 snap-start overflow-hidden rounded-xl border text-left transition duration-300 sm:w-[290px] ${
            selected
              ? 'border-prime ring-2 ring-prime/60'
              : 'border-white/10 hover:border-white/35'
          }`
          const content = (
            <>
              <img
                src={sport.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/5" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                <span className="min-w-0">
                  <span className="block truncate font-display text-[14px] font-bold uppercase tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] sm:text-[15px]">
                    {sport.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-white/60 sm:text-[10.5px]">
                    {sport.tagline}
                  </span>
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                    selected
                      ? 'bg-prime text-black'
                      : 'bg-black/45 text-white/80 group-hover:bg-white/20'
                  }`}
                >
                  {selected ? <CheckIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                </span>
              </span>
            </>
          )

          return onSelect ? (
            <button
              key={sport.key}
              type="button"
              onClick={() => onSelect(sport.key)}
              aria-pressed={selected}
              className={className}
            >
              {content}
            </button>
          ) : (
            <Link key={sport.key} to={`/sports?sport=${sport.key}`} className={className}>
              {content}
            </Link>
          )
        })}
      </div>
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll sports right"
          className="absolute right-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-l from-ink via-ink/80 to-transparent text-white md:w-12"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 hover:bg-black/85">
            <ChevronRightIcon className="h-4 w-4" />
          </span>
        </button>
      )}
    </div>
  )
}
