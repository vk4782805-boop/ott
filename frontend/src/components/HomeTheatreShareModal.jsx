import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { CheckIcon, ChevronRightIcon, CloseIcon, CopyIcon, FilmIcon } from './icons'
import { homeTheatreLink } from '../lib/homeTheatre'

/**
 * The invitation card used in two places: right after pressing "Home Theatre"
 * on a title, and from the top-right share button inside the theatre itself.
 */
export function HomeTheatreShareModal({
  open,
  party,
  isHost = false,
  onClose,
  onNext,
  nextLabel = 'Next',
}) {
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(undefined)
  const link = party ? homeTheatreLink(party.code) : ''

  useEffect(() => {
    if (!open || !party) return undefined
    let active = true
    setQr('')
    QRCode.toDataURL(link, {
      width: 560,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0b0b0d', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQr(url)
      })
      .catch(() => {
        if (active) setQr('')
      })
    return () => {
      active = false
    }
  }, [open, party?.code, link])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  if (!open || !party) return null

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      const field = document.createElement('textarea')
      field.value = link
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      try {
        document.execCommand('copy')
      } catch {
        /* The link remains selectable in the input. */
      }
      document.body.removeChild(field)
    }
    setCopied(true)
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  const title = party.title
  const episode = party.episode

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto px-3 py-6 sm:py-10">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-prime/15 text-prime">
            <FilmIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-prime">Home Theatre</p>
            <h2 className="truncate text-[16px] font-bold text-white">{title?.name ?? 'Watch together'}</h2>
            {episode && (
              <p className="truncate text-[12px] text-white/50">
                S{episode.season} E{episode.number}
                {episode.name ? ` · ${episode.name}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 px-5 py-5 sm:grid-cols-[188px_1fr]">
          <div>
            <div className="mx-auto flex h-[188px] w-[188px] items-center justify-center rounded-xl bg-white p-2 shadow-lg">
              {qr ? (
                <img src={qr} alt="Home Theatre invite QR code" className="h-full w-full" />
              ) : (
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-ink" />
              )}
            </div>
            <p className="mt-2 text-center text-[11.5px] text-white/45">
              Scan with a phone camera
              <span className="mx-1.5">·</span>
              Code <span className="font-mono font-semibold tracking-[0.18em] text-white/80">{party.code}</span>
            </p>
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between rounded-lg border border-prime/30 bg-prime/10 px-3 py-2 text-[12.5px] text-white">
              <span className="font-medium">
                {isHost ? 'Live until you end the theatre' : 'Theatre is live'}
              </span>
              <span className="max-w-[55%] truncate text-[11px] text-white/50">Code {party.code}</span>
            </div>

            <label className="mt-4 block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40">
              Shareable link
            </label>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                readOnly
                value={link}
                onFocus={(event) => event.target.select()}
                className="min-w-0 flex-1 rounded-md border border-white/15 bg-ink px-2.5 py-2 text-[12px] text-white/80 focus:border-prime focus:outline-none"
                aria-label="Home Theatre invitation link"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-white px-2.5 text-[12px] font-semibold text-ink transition hover:bg-white/85"
              >
                {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <p className="mt-3 text-[11.5px] leading-relaxed text-white/45">
              {isHost
                ? 'Anyone with this link can join and watch with you. Only you can play, pause or seek the movie. Ending the theatre closes this link.'
                : 'The host controls playback for everyone. Ask the host for a fresh link after they end the theatre.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-5 py-4">
          <div className="ml-auto flex items-center gap-2">
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 rounded-md bg-prime px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-prime-deep"
              >
                {nextLabel}
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
