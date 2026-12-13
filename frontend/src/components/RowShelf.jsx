import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { TitleCardView } from './TitleCard'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

export function RowShelf({ row, progressById }) {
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
  }, [update])

  function scroll(direction) {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <section className="group/row relative mt-7">
      <div className="mb-2 flex items-end justify-between px-4 md:px-7">
        <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">{row.title}</h2>
        <Link
          to={row.moreTo ?? (row.id === 'top10' ? '/movies' : `/movies?genre=${encodeURIComponent(row.items[0]?.genres[0] ?? 'All')}`)}
          className="hidden shrink-0 items-center gap-0.5 text-[11px] font-medium text-white/45 opacity-0 transition hover:text-prime group-hover/row:opacity-100 sm:flex"
        >
          See more <ChevronRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="relative">
        {canLeft && (
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="absolute left-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-r from-ink via-ink/80 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 md:w-12"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 hover:bg-black/85">
              <ChevronLeftIcon className="h-4 w-4" />
            </span>
          </button>
        )}
        <div
          ref={scroller}
          className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 pb-10 pt-1 md:gap-4 md:px-7"
        >
          {row.items.map((item, index) => (
            <TitleCardView
              key={item.id}
              title={item}
              rank={row.layout === 'top10' ? index + 1 : undefined}
              progress={progressById?.get(item.id)}
              className={row.layout === 'top10' ? undefined : 'w-[clamp(150px,16vw,230px)]'}
            />
          ))}
        </div>
        {canRight && (
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="absolute right-0 top-0 z-20 flex h-full w-10 items-center justify-center bg-gradient-to-l from-ink via-ink/80 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 md:w-12"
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
