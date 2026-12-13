import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { titleMeta } from '../lib/format'
import { titleBackdrop } from '../lib/images'
import { useLibrary } from '../state/LibraryContext'
import { Artwork } from './Artwork'
import { ZineflixCheck } from './Logo'
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
  PlayIcon,
  PlusIcon,
  StarIcon,
  VolumeIcon,
} from './icons'

export function Hero({ titles }) {
  const navigate = useNavigate()
  const { isSaved, toggleWatchlist } = useLibrary()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(true)
  const thumbnailScroller = useRef(null)

  useEffect(() => {
    if (paused || titles.length < 2) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % titles.length), 11000)
    return () => window.clearInterval(timer)
  }, [paused, titles.length])

  useEffect(() => {
    const scroller = thumbnailScroller.current
    const active = scroller?.querySelector('[data-active="true"]')
    if (!scroller || !active) return
    const left = active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2
    scroller.scrollTo({ left, behavior: 'smooth' })
  }, [index])

  if (!titles.length) return null
  const title = titles[Math.min(index, titles.length - 1)]
  const saved = isSaved(title.id)

  function scrollThumbnails(direction) {
    thumbnailScroller.current?.scrollBy({ left: direction * 220, behavior: 'smooth' })
  }

  return (
    <section
      className="relative isolate h-[70vh] min-h-[480px] w-full overflow-hidden sm:h-[76vh] lg:h-[82vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div key={title.id} className="absolute inset-0 ken-burns">
        <Artwork
          src={titleBackdrop(title, 1600, 900)}
          alt={title.name}
          eager
          from={title.backdropFrom ?? title.posterFrom}
          to={title.backdropTo ?? title.posterTo}
          motif={title.motif}
          className="h-full w-full"
        />
      </div>
      <div className="absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />

      <div className="absolute inset-x-0 bottom-[9%] px-4 md:bottom-[12%] md:px-10">
        <div key={title.id} className="fade-up max-w-[640px]">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-prime/15 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-prime">
              <StarIcon className="h-2.5 w-2.5 text-gold" /> {title.badge || 'Featured'}
            </span>
            <ZineflixCheck />
          </div>

          <h1 className="font-display text-[clamp(34px,5.6vw,68px)] font-black uppercase leading-[0.95] tracking-[-0.02em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.55)]">
            {title.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-white">
            <span className="inline-flex items-center gap-1 font-semibold text-gold">
              <StarIcon className="h-3 w-3" /> {title.imdbRating.toFixed(1)}
            </span>
            <span>{titleMeta(title.type, title.runtimeMinutes, title.seasonsCount, title.year)}</span>
            <span className="rounded border border-white/60 px-1.5 py-0.5 text-[11px]">{title.maturityRating}</span>
            <span className="rounded border border-white/45 px-1.5 py-0.5 text-[11px] text-white/90">4K</span>
            <span className="hidden text-white/85 sm:inline">{title.genres.join(' · ')}</span>
          </div>

          <p className="mt-4 line-clamp-3 max-w-[540px] text-[13.5px] leading-relaxed text-white/95 sm:text-sm">
            {title.tagline ? <span className="font-medium text-white">{title.tagline} </span> : null}
            {title.type === 'SERIES'
              ? `A Zineflix Original series — ${title.seasonsCount} season${title.seasonsCount === 1 ? '' : 's'} of cinematic storytelling.`
              : 'Stream this title now, only on Zineflix.'}
          </p>

          <div className="mt-6 flex items-center gap-2.5">
            <button
              onClick={() => navigate(`/watch/${title.slug}`)}
              className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/85"
            >
              <PlayIcon className="h-4 w-4" /> Play
            </button>
            <Link
              to={`/title/${title.slug}`}
              className="inline-flex items-center gap-2 rounded-md bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              <InfoIcon className="h-4 w-4" /> More info
            </Link>
            <button
              onClick={() => void toggleWatchlist(title.id)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white backdrop-blur transition hover:border-white"
              aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {saved ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setMuted((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-black/25 text-white backdrop-blur transition hover:border-white"
              aria-label={muted ? 'Unmute preview' : 'Mute preview'}
            >
              <VolumeIcon className="h-4 w-4" muted={muted} />
            </button>
          </div>
        </div>

        {/* Thumbnail slide navigator */}
        {titles.length > 1 && (
          <div className="absolute bottom-0 right-4 flex items-center md:right-10">
            <button
              type="button"
              onClick={() => scrollThumbnails(-1)}
              aria-label="Scroll previous hero thumbnails"
              className="z-10 flex h-14 w-8 items-center justify-center bg-gradient-to-r from-black/80 to-transparent text-white/80 transition hover:text-white"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>

            <div ref={thumbnailScroller} className="no-scrollbar flex max-w-[420px] gap-2 overflow-x-auto scroll-smooth">
              {titles.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  data-active={itemIndex === index}
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Show ${item.name}`}
                  className={`relative h-[72px] w-[120px] shrink-0 overflow-hidden rounded-md border transition ${
                    itemIndex === index
                      ? 'border-white/80 opacity-100'
                      : 'border-white/10 opacity-55 hover:border-white/45 hover:opacity-90'
                  }`}
                >
                  <Artwork
                    src={titleBackdrop(item, 320, 180)}
                    alt=""
                    from={item.backdropFrom ?? item.posterFrom}
                    to={item.backdropTo ?? item.posterTo}
                    motif={item.motif}
                    className="h-full w-full rounded-none border-0"
                  >
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-1.5 pt-5 text-left text-[9px] font-semibold text-white">
                      {item.name}
                    </span>
                  </Artwork>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollThumbnails(1)}
              aria-label="Scroll next hero thumbnails"
              className="z-10 flex h-14 w-8 items-center justify-center bg-gradient-to-l from-black/80 to-transparent text-white/80 transition hover:text-white"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
