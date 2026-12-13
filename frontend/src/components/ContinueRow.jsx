import { Link } from 'react-router-dom'
import { timeLabel } from '../lib/format'
import { episodeStill } from '../lib/images'
import { useAuth } from '../state/AuthContext'
import { useToast } from '../state/ToastContext'
import { api } from '../lib/api'
import { StillArt } from './Artwork'
import { CloseIcon, PlayIcon } from './icons'

export function ContinueRow({ items, onChanged }) {
  const { profile } = useAuth()
  const { push } = useToast()

  async function remove(item) {
    if (!profile) return
    try {
      await api.delete(`/api/library/progress?profileId=${profile.id}&titleId=${item.title.id}`)
      push('Removed from Continue watching', 'success')
      onChanged()
    } catch {
      push('Could not update Continue watching', 'error')
    }
  }

  if (!items.length) return null

  return (
    <section className="group/row relative mt-7">
      <div className="mb-2 flex items-end justify-between px-4 md:px-7">
        <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">Continue watching</h2>
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-8 md:px-7">
        {items.map((item) => {
          const episodeLabel = item.episode
            ? `S${item.episode.season} E${item.episode.number} · ${item.episode.name}`
            : item.title.type === 'MOVIE'
              ? `${Math.max(1, Math.round((item.progress.durationSeconds - item.progress.positionSeconds) / 60))}m left`
              : 'Resume'
          const remaining = Math.max(0, item.progress.durationSeconds - item.progress.positionSeconds)
          return (
            <div key={item.title.id} className="group/card relative w-[280px] shrink-0 sm:w-[320px]">
              <Link
                to={`/watch/${item.title.slug}${item.episode ? `?ep=${item.episode.id}` : ''}`}
                className="block overflow-hidden rounded-lg border border-white/10 bg-panel"
              >
                <div className="relative">
                  <StillArt
                    src={episodeStill(
                      item.title,
                      item.episode,
                      item.episode ? `s${item.episode.season}e${item.episode.number}` : 'movie',
                    )}
                    alt={item.title.name}
                    from={item.episode?.stillFrom ?? item.title.posterFrom}
                    to={item.episode?.stillTo ?? item.title.posterTo}
                    motif={item.title.motif}
                    className="rounded-none border-0"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover/card:opacity-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-xl">
                        <PlayIcon className="h-5 w-5" />
                      </span>
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <p className="truncate text-[13px] font-semibold text-white">{item.title.name}</p>
                      <p className="mt-0.5 truncate text-[11px] text-white/65">{episodeLabel}</p>
                    </div>
                  </StillArt>
                  <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                    <div className="h-full bg-prime" style={{ width: `${item.progress.percent}%` }} />
                  </div>
                </div>
              </Link>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-white/45">
                <span>{timeLabel(item.progress.positionSeconds)} watched</span>
                <button
                  onClick={() => void remove(item)}
                  aria-label={`Remove ${item.title.name}`}
                  className="rounded-full p-1 opacity-0 transition hover:bg-white/10 hover:text-white group-hover/card:opacity-100"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="sr-only">{`${timeLabel(remaining)} remaining`}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
