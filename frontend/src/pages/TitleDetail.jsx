import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { createHomeTheatre, rememberHostToken } from '../lib/homeTheatre'
import { runtimeLabel, timeLabel, titleMeta } from '../lib/format'
import { episodeStill, titleBackdrop } from '../lib/images'
import { useAuth } from '../state/AuthContext'
import { useLibrary } from '../state/LibraryContext'
import { useToast } from '../state/ToastContext'
import { Artwork, StillArt } from '../components/Artwork'
import { ErrorState, Spinner } from '../components/Feedback'
import { ZineflixCheck } from '../components/Logo'
import { HomeTheatreShareModal } from '../components/HomeTheatreShareModal'
import { TitleCardView } from '../components/TitleCard'
import {
  BackIcon,
  CheckIcon,
  DownloadIcon,
  FilmIcon,
  PlayIcon,
  PlusIcon,
  ShareIcon,
  StarIcon,
} from '../components/icons'

export default function TitleDetailPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { isSaved, toggleWatchlist } = useLibrary()
  const { push } = useToast()
  const [detail, setDetail] = useState(null)
  const [similar, setSimilar] = useState([])
  const [progress, setProgress] = useState(null)
  const [season, setSeason] = useState(1)
  const [error, setError] = useState(null)
  const [theatreOpen, setTheatreOpen] = useState(false)
  const [theatreParty, setTheatreParty] = useState(null)
  const [theatreBusy, setTheatreBusy] = useState(false)
  const [theatreError, setTheatreError] = useState(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const query = profile ? `?profileId=${profile.id}` : ''
      const kids = profile?.kids ?? false
      const [title, related] = await Promise.all([
        api.get(`/api/catalog/titles/${slug}${query}`),
        api.get(`/api/catalog/titles/${slug}/similar?limit=14&kids=${kids}`),
      ])
      setDetail(title)
      setSimilar(related)
      if (title.seasons.length) {
        setSeason(title.seasons[0].number)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this title')
    }
  }, [slug, profile])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!user || !profile || !detail) {
      setProgress(null)
      return
    }
    api
      .get(`/api/library/progress?profileId=${profile.id}&titleId=${detail.id}`)
      .then((p) => setProgress(p))
      .catch(() => setProgress(null))
  }, [user, profile, detail])

  useEffect(() => {
    setTheatreOpen(false)
    setTheatreParty(null)
    setTheatreError(null)
  }, [slug])

  const activeSeason = useMemo(
    () => detail?.seasons.find((s) => s.number === season) ?? detail?.seasons[0],
    [detail, season],
  )

  if (error) return <ErrorState message={error} onRetry={() => void load()} />
  if (!detail) return <Spinner label="Loading title" />

  const saved = isSaved(detail.id)
  const resumeEpisode = progress?.episodeId
    ? detail.seasons.flatMap((s) => s.episodes).find((e) => e.id === progress.episodeId)
    : null
  const playTarget = resumeEpisode
    ? `/watch/${detail.slug}?ep=${resumeEpisode.id}`
    : detail.type === 'SERIES' && activeSeason
      ? `/watch/${detail.slug}?ep=${activeSeason.episodes[0]?.id ?? ''}`
      : `/watch/${detail.slug}`

  async function share() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/title/${detail.slug}`)
      push('Link copied to clipboard', 'success')
    } catch {
      push('Could not copy link', 'error')
    }
  }

  async function openHomeTheatre() {
    setTheatreOpen(true)
    setTheatreError(null)
    if (theatreParty) return
    setTheatreBusy(true)
    try {
      const episodeId =
        detail.type === 'SERIES'
          ? resumeEpisode?.id || activeSeason?.episodes?.[0]?.id || detail.seasons?.[0]?.episodes?.[0]?.id || null
          : null
      const startSeconds =
        detail.type === 'SERIES'
          ? progress?.episodeId && progress.episodeId === episodeId
            ? progress.positionSeconds
            : 0
          : progress?.positionSeconds || 0
      const created = await createHomeTheatre({
        slug: detail.slug,
        episodeId,
        hostName: profile?.name || user?.name || 'Host',
        startSeconds,
      })
      rememberHostToken(created.code, created.hostToken)
      setTheatreParty(created.party)
    } catch (err) {
      setTheatreError(err instanceof Error ? err.message : 'Could not start the home theatre')
    } finally {
      setTheatreBusy(false)
    }
  }

  return (
    <div className="pb-16">
      <div className="relative h-[58vh] min-h-[420px] w-full overflow-hidden">
        <Artwork
          src={titleBackdrop(detail, 1600, 900)}
          alt={detail.name}
          eager
          from={detail.backdropFrom ?? detail.posterFrom}
          to={detail.backdropTo ?? detail.posterTo}
          motif={detail.motif}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 hero-fade" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/30 to-transparent" />

        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75 md:left-7"
          aria-label="Go back"
        >
          <BackIcon className="h-5 w-5" />
        </button>

        <div className="absolute inset-x-0 bottom-8 px-4 md:bottom-10 md:px-9">
          <div className="max-w-[680px]">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              {detail.badge && (
                <span className="rounded-sm bg-prime/15 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-prime">
                  {detail.badge}
                </span>
              )}
              <ZineflixCheck />
            </div>
            <h1 className="font-display text-[clamp(32px,5vw,62px)] font-black uppercase leading-[0.95] tracking-tight">
              {detail.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-white/80">
              <span className="inline-flex items-center gap-1 font-semibold text-gold">
                <StarIcon className="h-3 w-3" /> {detail.imdbRating.toFixed(1)}
              </span>
              <span>{titleMeta(detail.type, detail.runtimeMinutes, detail.seasonsCount, detail.year)}</span>
              <span className="rounded border border-white/35 px-1.5 py-0.5 text-[11px]">{detail.maturityRating}</span>
              <span className="rounded border border-white/20 px-1.5 py-0.5 text-[11px] text-white/60">HD</span>
              {detail.genres.map((g) => (
                <Link
                  key={g}
                  to={`/movies?genre=${encodeURIComponent(g)}`}
                  className="text-white/60 transition hover:text-prime"
                >
                  {g}
                </Link>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                to={playTarget}
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/85"
              >
                <PlayIcon className="h-4 w-4" />
                {progress ? `Resume${resumeEpisode ? ` S${resumeEpisode.season} E${resumeEpisode.number}` : ''}` : 'Play'}
              </Link>
              <button
                onClick={() => void toggleWatchlist(detail.id)}
                className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold backdrop-blur transition hover:border-white hover:bg-white/20"
              >
                {saved ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
                {saved ? 'In Watchlist' : 'Watchlist'}
              </button>
              {(detail.type === 'MOVIE' || detail.type === 'SERIES') && (
                <button
                  type="button"
                  onClick={() => void openHomeTheatre()}
                  disabled={theatreBusy}
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold backdrop-blur transition hover:border-white hover:bg-white/20 disabled:cursor-wait disabled:opacity-60"
                >
                  <FilmIcon className="h-4 w-4" />
                  Home Theatre
                </button>
              )}
              <button
                onClick={() => push('Download queued — available on the Zineflix app', 'success')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 transition hover:border-white"
                aria-label="Download"
              >
                <DownloadIcon className="h-4 w-4" />
              </button>
              <button
                onClick={() => void share()}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 transition hover:border-white"
                aria-label="Share"
              >
                <ShareIcon className="h-4 w-4" />
              </button>
            </div>

            {progress && (
              <div className="mt-4 max-w-sm">
                <div className="h-1 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full bg-prime" style={{ width: `${progress.percent}%` }} />
                </div>
                <p className="mt-1.5 text-[11.5px] text-white/50">
                  {progress.percent}% watched · {timeLabel(progress.positionSeconds)} of {timeLabel(progress.durationSeconds)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-8 px-4 pt-6 md:grid-cols-[1fr_280px] md:px-9">
        <div>
          {detail.tagline && <p className="text-[15px] font-medium text-white/90">{detail.tagline}</p>}
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-white/65">{detail.synopsis}</p>

          <div className="mt-5 grid gap-y-2 text-[12.5px] text-white/55 sm:grid-cols-2">
            <p>
              <span className="text-white/35">Cast: </span>
              {detail.cast.join(', ')}
            </p>
            <p>
              <span className="text-white/35">Director: </span>
              {detail.directors.join(', ')}
            </p>
            <p>
              <span className="text-white/35">Audio: </span>
              {detail.languages.join(', ')}
            </p>
            <p>
              <span className="text-white/35">Subtitles: </span>
              English, Hindi, Tamil
            </p>
          </div>
        </div>

        <aside className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">Included with Zineflix</p>
          <ul className="mt-3 space-y-2 text-[12.5px] text-white/65">
            <li>Unlimited streaming on any device</li>
            <li>Download and watch offline</li>
            <li>Ad-free Zineflix Originals</li>
            <li>Cancel anytime</li>
          </ul>
          {!user && (
            <Link
              to="/signup"
              className="mt-4 block rounded-md bg-prime px-3 py-2 text-center text-[13px] font-semibold text-ink transition hover:bg-prime/85"
            >
              Start your free trial
            </Link>
          )}
        </aside>
      </div>

      {detail.type === 'SERIES' && detail.seasons.length > 0 && (
        <section className="mt-8 px-4 md:px-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Episodes</h2>
            <div className="flex gap-1.5">
              {detail.seasons.map((s) => (
                <button
                  key={s.number}
                  onClick={() => setSeason(s.number)}
                  className={`rounded-md border px-3 py-1.5 text-[12.5px] transition ${
                    s.number === season
                      ? 'border-prime bg-prime/15 text-prime'
                      : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
                  }`}
                >
                  Season {s.number}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/5 border-y border-white/5">
            {activeSeason?.episodes.map((episode) => {
              const isCurrent = progress?.episodeId === episode.id
              return (
                <Link
                  key={episode.id}
                  to={`/watch/${detail.slug}?ep=${episode.id}`}
                  className="group flex items-center gap-4 px-1 py-4 transition hover:bg-white/[0.03]"
                >
                  <span className="w-6 shrink-0 text-center text-[13px] text-white/40">{episode.number}</span>
                  <div className="relative hidden w-40 shrink-0 sm:block">
                    <StillArt
                      src={episodeStill(detail, episode, `s${episode.season}e${episode.number}`)}
                      alt={`${detail.name} — ${episode.name}`}
                      from={episode.stillFrom}
                      to={episode.stillTo}
                      motif={detail.motif}
                      className="border border-white/10"
                    >
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink">
                          <PlayIcon className="h-3.5 w-3.5" />
                        </span>
                      </span>
                      {isCurrent && progress && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                          <span className="block h-full bg-prime" style={{ width: `${progress.percent}%` }} />
                        </span>
                      )}
                    </StillArt>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-[14px] font-medium text-white">{episode.name}</p>
                      <span className="shrink-0 text-[11.5px] text-white/40">{runtimeLabel(episode.runtimeMinutes)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-white/50">{episode.synopsis}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-10 px-4 md:px-9">
          <h2 className="text-lg font-semibold">Customers also watched</h2>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {similar.map((item) => (
              <TitleCardView key={item.id} title={item} className="w-full" />
            ))}
          </div>
        </section>
      )}

      {theatreOpen && !theatreParty && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setTheatreOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-panel p-6 text-center shadow-2xl">
            {theatreBusy ? (
              <>
                <span className="mx-auto block h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-prime" />
                <p className="mt-4 text-sm font-semibold">Creating your home theatre…</p>
                <p className="mt-1 text-[12px] text-white/45">Preparing your invite and QR code.</p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-bold">Could not start the home theatre</h2>
                <p className="mt-2 text-sm text-white/55">{theatreError || 'Please try again.'}</p>
                <div className="mt-5 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void openHomeTheatre()}
                    className="rounded-md bg-prime px-4 py-2 text-sm font-semibold text-white transition hover:bg-prime-deep"
                  >
                    Try again
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheatreOpen(false)}
                    className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-white hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <HomeTheatreShareModal
        open={theatreOpen && Boolean(theatreParty)}
        party={theatreParty}
        isHost
        onClose={() => setTheatreOpen(false)}
        onNext={() => theatreParty && navigate(`/home-theatre/${theatreParty.code}`)}
        nextLabel="Next"
      />
    </div>
  )
}
