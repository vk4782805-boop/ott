import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { runtimeLabel, titleMeta } from '../lib/format'
import { titleBackdrop } from '../lib/images'
import { useLibrary } from '../state/LibraryContext'
import { Artwork, PosterArt } from './Artwork'
import { CheckIcon, InfoIcon, PlayIcon, PlusIcon, StarIcon } from './icons'

export function TitleCardView({ title, progress, rank, className = '' }) {
  const navigate = useNavigate()
  const { isSaved, toggleWatchlist } = useLibrary()
  const saved = isSaved(title.id)

  const cardRef = useRef(null)
  const previewRef = useRef(null)
  const openTimer = useRef(undefined)
  const closeTimer = useRef(undefined)
  const trailerTimer = useRef(undefined)
  const introDone = useRef(false)
  const closing = useRef(false)

  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)
  const [layout, setLayout] = useState(null)
  const [showTrailer, setShowTrailer] = useState(false)
  const [trailerReady, setTrailerReady] = useState(false)

  function canHover() {
    return !(typeof window !== 'undefined' && window.matchMedia && !window.matchMedia('(hover: hover)').matches)
  }

  function expand() {
    closing.current = false
    if (introDone.current) {
      setEntered(true)
      return
    }
    window.requestAnimationFrame(() => {
      if (closing.current) return
      introDone.current = true
      setEntered(true)
    })
  }

  function openPreview() {
    if (!canHover()) return
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    if (open) {
      expand()
      return
    }
    openTimer.current = window.setTimeout(() => {
      const el = cardRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const width = Math.round(Math.max(272, Math.min(360, rect.width * 1.55)))
      let left = rect.left + rect.width / 2 - width / 2
      left = Math.min(Math.max(12, left), Math.max(12, window.innerWidth - width - 12))
      const top = Math.max(12, rect.top - 12)
      setLayout({
        left,
        top,
        width,
        anchorX: rect.left + rect.width / 2,
        anchorY: rect.top + rect.height / 2,
        fromScale: Math.max(0.55, Math.min(0.95, rect.width / width)),
        height: 0,
      })
      introDone.current = false
      closing.current = false
      setEntered(false)
      setOpen(true)
    }, 280)
  }

  function requestClose() {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(function check() {
      const overCard = cardRef.current?.matches(':hover')
      const overPreview = previewRef.current?.matches(':hover')
      if (overCard || overPreview) return
      closing.current = true
      setEntered(false)
      closeTimer.current = window.setTimeout(() => {
        setOpen(false)
        closing.current = false
        introDone.current = false
      }, 200)
    }, 90)
  }

  function keepOpen() {
    window.clearTimeout(closeTimer.current)
    expand()
  }

  useEffect(() => {
    return () => {
      window.clearTimeout(openTimer.current)
      window.clearTimeout(closeTimer.current)
      window.clearTimeout(trailerTimer.current)
    }
  }, [])

  // Always play the grow-in once the floating card is mounted.
  useEffect(() => {
    if (!open) return
    const id = window.requestAnimationFrame(() => {
      if (closing.current) return
      introDone.current = true
      setEntered(true)
    })
    return () => window.cancelAnimationFrame(id)
  }, [open])

  // Show the artwork first, then roll the trailer after a two-second beat.
  useEffect(() => {
    window.clearTimeout(trailerTimer.current)
    setTrailerReady(false)
    if (!open || !title.trailerUrl) {
      setShowTrailer(false)
      return undefined
    }
    trailerTimer.current = window.setTimeout(() => setShowTrailer(true), 2000)
    return () => window.clearTimeout(trailerTimer.current)
  }, [open, title.trailerUrl])

  // Close instantly if the page or the row scrolls, or on resize.
  useEffect(() => {
    if (!open) return
    function hide() {
      window.clearTimeout(openTimer.current)
      window.clearTimeout(closeTimer.current)
      closing.current = false
      introDone.current = false
      setOpen(false)
      setEntered(false)
    }
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return () => {
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
    }
  }, [open])

  // Measure and keep the floating card fully inside the viewport (runs before paint).
  useLayoutEffect(() => {
    if (!open || !layout || !previewRef.current) return
    const height = previewRef.current.offsetHeight
    let top = layout.top
    if (top + height > window.innerHeight - 12) top = window.innerHeight - height - 12
    if (top < 12) top = 12
    if (Math.abs(top - layout.top) > 1 || layout.height !== height) {
      setLayout((current) => (current ? { ...current, top, height } : current))
    }
  }, [open, layout])

  const backdropFrom = title.backdropFrom ?? title.posterFrom
  const backdropTo = title.backdropTo ?? title.posterTo

  const originX = layout ? Math.min(Math.max(0, layout.anchorX - layout.left), layout.width) : 0
  const originY = layout
    ? layout.height
      ? Math.min(Math.max(0, layout.anchorY - layout.top), layout.height)
      : Math.max(0, layout.anchorY - layout.top)
    : 0

  const previewStyle = layout
    ? {
        left: `${layout.left}px`,
        top: `${layout.top}px`,
        width: `${layout.width}px`,
        transformOrigin: `${originX}px ${originY}px`,
        transform: entered ? 'scale(1)' : `scale(${layout.fromScale})`,
        opacity: entered ? 1 : 0,
      }
    : undefined

  return (
    <div
      ref={cardRef}
      className={`group relative shrink-0 transition-opacity duration-200 ${open ? 'opacity-0' : 'opacity-100'} ${className}`}
      onMouseEnter={openPreview}
      onMouseLeave={requestClose}
      style={rank ? { width: 'clamp(150px,16vw,225px)' } : undefined}
    >
      {rank ? (
        <div className="flex items-end gap-1">
          <span
            className="select-none font-display text-[clamp(76px,9vw,132px)] font-black leading-[0.72] tracking-[-0.08em] text-transparent"
            style={{ WebkitTextStroke: '2px rgba(255,255,255,0.35)' }}
          >
            {rank}
          </span>
          <Link to={`/title/${title.slug}`} className="relative block w-[62%]">
            <PosterArt title={title} className="transition duration-300 group-hover:brightness-110" />
          </Link>
        </div>
      ) : (
        <Link
          to={`/title/${title.slug}`}
          className="relative block overflow-hidden rounded-md ring-1 ring-transparent transition duration-300 group-hover:-translate-y-0.5 group-hover:ring-white/30"
        >
          <PosterArt title={title} className="transition duration-300 group-hover:brightness-110" />
          {progress !== undefined && progress > 0 && (
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
              <div className="h-full bg-prime" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
          )}
        </Link>
      )}

      {!rank && (
        <div className="mt-2 px-0.5">
          <p className="truncate text-[11px] text-white/45">
            {titleMeta(title.type, title.runtimeMinutes, title.seasonsCount, title.year)}
          </p>
        </div>
      )}

      {open &&
        layout &&
        createPortal(
          <div
            ref={previewRef}
            className="pop-anim fixed z-[60] overflow-hidden rounded-xl border border-white/10 bg-panel shadow-[0_24px_70px_rgba(0,0,0,0.78)]"
            style={previewStyle}
            onMouseEnter={keepOpen}
            onMouseLeave={requestClose}
          >
            <Link to={`/title/${title.slug}`} className="block">
              <Artwork
                src={titleBackdrop(title, 640, 360)}
                alt={title.name}
                from={backdropFrom}
                to={backdropTo}
                motif={title.motif}
                className="aspect-video w-full"
              >
                {showTrailer && title.trailerUrl && (
                  <video
                    src={title.trailerUrl}
                    className={"absolute inset-0 h-full w-full object-cover transition-opacity duration-500 " + (trailerReady ? "opacity-100" : "opacity-0")}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onCanPlay={() => setTrailerReady(true)}
                    onError={() => setShowTrailer(false)}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/25 to-transparent" />
                <span className="absolute right-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/85">
                  {title.type === 'SERIES'
                    ? `${title.seasonsCount} season${title.seasonsCount === 1 ? '' : 's'}`
                    : runtimeLabel(title.runtimeMinutes)}
                </span>
              </Artwork>
            </Link>

            <div className="p-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/watch/${title.slug}`)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink transition hover:bg-white/85"
                  aria-label={`Play ${title.name}`}
                >
                  <PlayIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => void toggleWatchlist(title.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 text-white transition hover:border-white hover:bg-white/10"
                  aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
                >
                  {saved ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
                </button>
                <Link
                  to={`/title/${title.slug}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 text-white transition hover:border-white hover:bg-white/10"
                  aria-label="More info"
                >
                  <InfoIcon className="h-4 w-4" />
                </Link>
                <span className="ml-auto rounded bg-white/5 px-2 py-1 text-[9.5px] font-bold tracking-[0.14em] text-prime">
                  ZINEFLIX
                </span>
              </div>

              <Link to={`/title/${title.slug}`} className="mt-2.5 block truncate text-[14px] font-semibold hover:underline">
                {title.name}
              </Link>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-white/60">
                <span className="inline-flex items-center gap-0.5 font-semibold text-gold">
                  <StarIcon className="h-2.5 w-2.5" /> {title.imdbRating.toFixed(1)}
                </span>
                <span>{titleMeta(title.type, title.runtimeMinutes, title.seasonsCount, title.year)}</span>
                <span className="rounded border border-white/25 px-1 text-[10px]">{title.maturityRating}</span>
                <span className="rounded border border-white/15 px-1 text-[10px] text-white/45">HD</span>
              </div>

              <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-snug text-white/55">
                {title.tagline || title.genres.join(' · ')}
              </p>

              {progress !== undefined && progress > 0 && (
                <div className="mt-2.5">
                  <div className="h-[3px] overflow-hidden rounded-full bg-white/20">
                    <div className="h-full bg-prime" style={{ width: `${Math.min(100, progress)}%` }} />
                  </div>
                  <p className="mt-1 text-[10px] text-white/40">{Math.round(progress)}% watched</p>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
