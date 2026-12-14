import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { timeLabel } from '../lib/format'
import { titleBackdrop } from '../lib/images'
import { useAuth } from '../state/AuthContext'
import { useToast } from '../state/ToastContext'
import { Artwork } from '../components/Artwork'
import { ErrorState, Spinner } from '../components/Feedback'
import {
  BackIcon,
  CcIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FullscreenIcon,
  InfoIcon,
  PlayIcon,
  SettingsIcon,
  VolumeIcon,
} from '../components/icons'

const QUALITY_OPTIONS = [
  { id: 'AUTO', label: 'Auto' },
  { id: '1080', label: '1080p' },
  { id: '720', label: '720p' },
  { id: '480', label: '480p' },
  { id: '360', label: '360p' },
]

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2]

function SettingsRow({ label, value, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-3 px-3 py-2 text-left text-[12.5px] text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className="shrink-0 font-medium">{label}</span>
      <span className="ml-auto min-w-0 truncate text-[11.5px] text-white/45">{value}</span>
      <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-white/35" />
    </button>
  )
}

function PauseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4.5" width="4" height="15" rx="1" />
      <rect x="14" y="4.5" width="4" height="15" rx="1" />
    </svg>
  )
}

function SkipBackIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5v5h5" />
      <path d="M4.6 10a8 8 0 1 1 2 5" />
      <text x="12" y="15.5" fontSize="6.5" fill="currentColor" stroke="none" textAnchor="middle">10</text>
    </svg>
  )
}

function SkipForwardIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 5v5h-5" />
      <path d="M19.4 10a8 8 0 1 0-2 5" />
      <text x="12" y="15.5" fontSize="6.5" fill="currentColor" stroke="none" textAnchor="middle">10</text>
    </svg>
  )
}

export default function Watch() {
  const { slug = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const epParam = params.get('ep')
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { push } = useToast()

  const [detail, setDetail] = useState(null)
  const [error, setError] = useState(null)
  const [startProgress, setStartProgress] = useState(null)

  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [previewMode, setPreviewMode] = useState(false)
  const [ended, setEnded] = useState(false)
  const [controls, setControls] = useState(true)
  const [captions, setCaptions] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsPane, setSettingsPane] = useState('main')
  const [quality, setQuality] = useState('AUTO')
  const [speed, setSpeed] = useState(1)
  const [audio, setAudio] = useState('Original')
  const [captionIndex, setCaptionIndex] = useState(0)
  const [subtitleTracks, setSubtitleTracks] = useState([])

  const videoRef = useRef(null)
  const shellRef = useRef(null)
  const hideTimer = useRef(undefined)
  const readyRef = useRef(false)
  const hasStartedRef = useRef(false)
  const resumeAppliedRef = useRef(false)

  useEffect(() => {
    let active = true
    setDetail(null)
    setError(null)
    const query = profile ? `?profileId=${profile.id}` : ''
    api
      .get(`/api/catalog/titles/${slug}${query}`)
      .then((data) => {
        if (active) setDetail(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not start playback')
      })
    return () => {
      active = false
    }
  }, [slug, profile])

  useEffect(() => {
    if (!user || !profile || !detail) {
      setStartProgress(null)
      return
    }
    api
      .get(`/api/library/progress?profileId=${profile.id}&titleId=${detail.id}`)
      .then((p) => setStartProgress(p))
      .catch(() => setStartProgress(null))
  }, [user, profile, detail])

  const playlist = useMemo(
    () => (detail?.type === 'SERIES' ? detail.seasons.flatMap((s) => s.episodes) : []),
    [detail],
  )

  const activeEpisode = useMemo(() => {
    if (!detail || detail.type !== 'SERIES') return null
    const byParam = epParam ? playlist.find((e) => e.id === epParam) : undefined
    if (byParam) return byParam
    const byProgress = startProgress?.episodeId
      ? playlist.find((e) => e.id === startProgress.episodeId)
      : undefined
    return byProgress ?? playlist[0] ?? null
  }, [detail, epParam, playlist, startProgress])

  const sourceUrl = detail ? (detail.type === 'SERIES' ? activeEpisode?.videoUrl ?? '' : detail.videoUrl) : ''
  const subtitleUrl = detail
    ? detail.type === 'SERIES'
      ? activeEpisode?.subtitlesUrl || detail.subtitlesUrl || ''
      : detail.subtitlesUrl || ''
    : ''
  const fallbackSeconds = activeEpisode ? activeEpisode.runtimeMinutes * 60 : (detail?.runtimeMinutes ?? 0) * 60

  const resumeSeconds = useMemo(() => {
    if (!startProgress || !detail) return 0
    if (detail.type === 'MOVIE') return startProgress.positionSeconds
    if (activeEpisode && startProgress.episodeId === activeEpisode.id) return startProgress.positionSeconds
    return 0
  }, [startProgress, detail, activeEpisode])

  const activeIndex = activeEpisode ? playlist.findIndex((e) => e.id === activeEpisode.id) : -1
  const nextEpisode = activeIndex >= 0 ? playlist[activeIndex + 1] ?? null : null

  useEffect(() => {
    setCurrent(0)
    setDuration(0)
    setPlaying(false)
    setEnded(false)
    setPreviewMode(false)
    readyRef.current = false
    hasStartedRef.current = false
    resumeAppliedRef.current = false
  }, [sourceUrl])

  function refreshTextTracks() {
    const video = videoRef.current
    if (!video) return
    const list = []
    for (let index = 0; index < video.textTracks.length; index += 1) {
      const track = video.textTracks[index]
      list.push({ index, label: track.label || track.language || `Track ${index + 1}` })
    }
    setSubtitleTracks(list)
  }

  useEffect(() => {
    setCaptionIndex(0)
    const id = window.setTimeout(refreshTextTracks, 0)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtitleUrl, sourceUrl])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const tracks = video.textTracks
    for (let index = 0; index < tracks.length; index += 1) {
      tracks[index].mode = captions && index === captionIndex ? 'showing' : 'hidden'
    }
  }, [captions, captionIndex, subtitleUrl, sourceUrl, subtitleTracks.length])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = speed
  }, [speed, sourceUrl])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = volume
    video.muted = muted
  }, [volume, muted, sourceUrl, previewMode])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !video.audioTracks) return
    const tracks = video.audioTracks
    for (let index = 0; index < tracks.length; index += 1) {
      const track = tracks[index]
      if (audio === 'Original') {
        track.enabled = index === 0
      } else {
        const haystack = `${track.label ?? ''} ${track.language ?? ''}`.toLowerCase()
        track.enabled = haystack.includes(audio.toLowerCase())
      }
    }
  }, [audio, sourceUrl])

  // Seek to the saved position as soon as the resume point and video are ready.
  // This runs before the user presses play, so playback never starts from 0.
  useEffect(() => {
    if (previewMode || resumeAppliedRef.current) return
    if (!(resumeSeconds > 3)) return
    const video = videoRef.current
    if (!video) return

    const apply = () => {
      if (resumeAppliedRef.current) return
      try {
        video.currentTime = resumeSeconds
      } catch {
        /* ignore seek errors */
      }
      resumeAppliedRef.current = true
      setCurrent(resumeSeconds)
    }

    if (video.readyState >= 1) {
      apply()
      return
    }
    video.addEventListener('loadedmetadata', apply)
    return () => video.removeEventListener('loadedmetadata', apply)
  }, [resumeSeconds, previewMode, sourceUrl])

  // In preview mode there is no video element, so seed the simulated clock.
  useEffect(() => {
    if (!previewMode || hasStartedRef.current) return
    if (resumeSeconds > 3) {
      setCurrent(resumeSeconds)
      setDuration((d) => d || fallbackSeconds)
    }
  }, [previewMode, resumeSeconds, fallbackSeconds])

  const currentRef = useRef(0)
  const durationRef = useRef(0)
  currentRef.current = current
  durationRef.current = duration

  function saveNow(positionOverride) {
    if (!user || !profile || !detail) return
    const total = Math.max(1, Math.floor(durationRef.current || fallbackSeconds))
    const pos = Math.min(total, Math.max(0, Math.floor(positionOverride ?? currentRef.current)))
    if (pos < 3) return
    api
      .put('/api/library/progress', {
        profileId: profile.id,
        titleId: detail.id,
        episodeId: activeEpisode?.id ?? null,
        positionSeconds: pos,
        durationSeconds: total,
      })
      .catch(() => undefined)
  }
  const saveRef = useRef(saveNow)
  saveRef.current = saveNow

  useEffect(() => {
    if (!user || !profile || !detail) return
    const id = window.setInterval(() => saveRef.current(), 12000)
    return () => {
      window.clearInterval(id)
      saveRef.current()
    }
  }, [user, profile, detail, activeEpisode])

  useEffect(() => {
    function onBeforeUnload() {
      saveRef.current()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  function finish() {
    setPlaying(false)
    setEnded(true)
    saveRef.current(durationRef.current || fallbackSeconds)
  }

  // Preview-mode simulated clock
  useEffect(() => {
    if (!previewMode || !playing) return
    const id = window.setInterval(() => {
      setCurrent((prev) => {
        const total = durationRef.current || fallbackSeconds || 1
        if (prev + 1 >= total) return total
        return prev + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [previewMode, playing, fallbackSeconds])

  useEffect(() => {
    if (duration > 0 && current >= duration && playing) finish()
    // finish is stable enough via refs inside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, duration, playing])

  // Fall back to preview mode if the stream never becomes ready
  useEffect(() => {
    if (!sourceUrl || previewMode) return
    const id = window.setTimeout(() => {
      if (!readyRef.current) setPreviewMode(true)
    }, 6000)
    return () => window.clearTimeout(id)
  }, [sourceUrl, previewMode])

  function safePlay() {
    const video = videoRef.current
    if (!video) return
    video.play().catch(() => {
      setPreviewMode(true)
      setPlaying(true)
      setDuration((d) => d || fallbackSeconds)
    })
  }

  function togglePlay() {
    if (ended) {
      replay()
      return
    }
    if (previewMode) {
      if (!durationRef.current) setDuration(fallbackSeconds)
      if (!hasStartedRef.current && resumeSeconds > 3 && currentRef.current < 3) {
        setCurrent(resumeSeconds)
      }
      hasStartedRef.current = true
      setPlaying((p) => !p)
      return
    }
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      if (!hasStartedRef.current) {
        hasStartedRef.current = true
        if (!resumeAppliedRef.current && resumeSeconds > 3 && video.currentTime < 2) {
          try {
            video.currentTime = resumeSeconds
          } catch {
            /* ignore seek errors */
          }
          resumeAppliedRef.current = true
        }
      }
      safePlay()
    } else {
      video.pause()
    }
  }

  function replay() {
    setEnded(false)
    hasStartedRef.current = true
    resumeAppliedRef.current = true
    setCurrent(0)
    if (previewMode) {
      setPlaying(true)
      return
    }
    const video = videoRef.current
    if (video) {
      try {
        video.currentTime = 0
      } catch {
        /* ignore */
      }
      safePlay()
    }
  }

  function seekTo(value) {
    const total = durationRef.current || fallbackSeconds
    const next = Math.max(0, Math.min(value, total || 0))
    setCurrent(next)
    if (next < total) setEnded(false)
    if (!previewMode) {
      const video = videoRef.current
      if (video && Number.isFinite(video.duration)) video.currentTime = next
    }
  }

  function skip(delta) {
    seekTo(currentRef.current + delta)
  }

  function toggleMute() {
    setMuted((m) => !m)
  }

  function changeVolume(next) {
    const value = Math.max(0, Math.min(1, next))
    setVolume(value)
    if (value > 0 && muted) setMuted(false)
  }

  function toggleFullscreen() {
    const shell = shellRef.current
    if (!shell) return
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined)
    } else {
      void shell.requestFullscreen?.().catch(() => undefined)
    }
  }

  function goToEpisode(episode) {
    const next = new URLSearchParams(params)
    next.set('ep', episode.id)
    setParams(next, { replace: true })
  }

  function returnToPreviousPage() {
    const historyIndex = window.history.state?.idx
    if (typeof historyIndex === 'number' && historyIndex > 0) {
      navigate(-1)
      return
    }
    navigate('/home', { replace: true })
  }

  function poke() {
    setControls(true)
    window.clearTimeout(hideTimer.current)
    if (playing && !settingsOpen) {
      hideTimer.current = window.setTimeout(() => setControls(false), 3000)
    }
  }

  useEffect(() => {
    if (!playing) {
      setControls(true)
      window.clearTimeout(hideTimer.current)
    } else {
      poke()
    }
    return () => window.clearTimeout(hideTimer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  useEffect(() => {
    if (!settingsOpen) return
    setControls(true)
    window.clearTimeout(hideTimer.current)
  }, [settingsOpen])

  useEffect(() => {
    function onKey(event) {
      const target = event.target
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (event.key === 'Escape' && settingsOpen) {
        event.preventDefault()
        setSettingsOpen(false)
        return
      }
      switch (event.key.toLowerCase()) {
        case ' ':
        case 'k':
          event.preventDefault()
          togglePlay()
          break
        case 'arrowleft':
          event.preventDefault()
          skip(-10)
          break
        case 'arrowright':
          event.preventDefault()
          skip(10)
          break
        case 'arrowup':
          event.preventDefault()
          changeVolume(volume + 0.05)
          break
        case 'arrowdown':
          event.preventDefault()
          changeVolume(volume - 0.05)
          break
        case 'f':
          toggleFullscreen()
          break
        case 'm':
          toggleMute()
          break
        default:
          break
      }
      poke()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended, previewMode, muted, volume, resumeSeconds, settingsOpen])

  function syncFromVideo() {
    const video = videoRef.current
    if (!video) return
    setCurrent(video.currentTime)
    if (Number.isFinite(video.duration) && video.duration > 0) setDuration(video.duration)
  }

  if (error) return <ErrorState message={error} onRetry={() => navigate(0)} />
  if (!detail) return <Spinner label="Preparing stream" />

  const total = duration || fallbackSeconds
  const progressPercent = total > 0 ? Math.min(100, (current / total) * 100) : 0
  const titleLine =
    detail.type === 'SERIES' && activeEpisode
      ? `${detail.name} · S${activeEpisode.season} E${activeEpisode.number}`
      : detail.name
  const subLine =
    detail.type === 'SERIES' && activeEpisode ? activeEpisode.name : detail.tagline || detail.genres.join(' · ')

  const languageChoices = (() => {
    const langs = Array.isArray(detail.languages) ? detail.languages.filter(Boolean) : []
    return [...new Set(['Original', ...langs])]
  })()
  const audioOptions = languageChoices.map((language) => ({
    id: language,
    label: language === 'Original' ? 'Original audio' : language,
    selected: audio === language,
  }))

  const availableSubtitleTracks = subtitleTracks.length
    ? subtitleTracks
    : subtitleUrl
      ? [{ index: 0, label: 'English' }]
      : []
  const subtitleOptions = [
    { id: 'OFF', label: 'Off', selected: !captions },
    ...availableSubtitleTracks.map((track) => ({
      id: String(track.index),
      label: track.label,
      selected: captions && captionIndex === track.index,
    })),
  ]

  const qualityOptions = QUALITY_OPTIONS.map((option) => ({ ...option, selected: quality === option.id }))
  const speedOptions = SPEED_OPTIONS.map((value) => ({
    id: String(value),
    label: value === 1 ? 'Normal (1x)' : `${value}x`,
    selected: speed === value,
  }))

  const currentSubtitle = availableSubtitleTracks.find((track) => track.index === captionIndex)
  const qualityLabel = QUALITY_OPTIONS.find((option) => option.id === quality)?.label ?? 'Auto'
  const speedLabel = speed === 1 ? 'Normal' : `${speed}x`
  const subtitlesLabel = captions
    ? currentSubtitle?.label ?? (subtitleUrl ? 'English' : 'Off')
    : 'Off'
  const audioLabel = audio === 'Original' ? 'Original' : audio

  const panes = {
    audio: { title: 'Audio', items: audioOptions },
    subtitles: { title: 'Subtitles', items: subtitleOptions },
    quality: { title: 'Quality', items: qualityOptions },
    speed: { title: 'Speed', items: speedOptions },
  }
  const activePane = panes[settingsPane] ?? null

  function toggleSettings() {
    if (settingsOpen) {
      setSettingsOpen(false)
      return
    }
    setSettingsPane('main')
    setSettingsOpen(true)
    setControls(true)
  }

  function chooseSetting(item) {
    if (settingsPane === 'audio') {
      setAudio(item.id)
      push(`Audio: ${item.label}`, 'info')
    } else if (settingsPane === 'subtitles') {
      if (item.id === 'OFF') {
        setCaptions(false)
        push('Subtitles off', 'info')
      } else {
        setCaptions(true)
        setCaptionIndex(Number(item.id))
        push(`Subtitles: ${item.label}`, 'info')
      }
    } else if (settingsPane === 'quality') {
      setQuality(item.id)
      push(`Quality: ${item.label}`, 'info')
    } else if (settingsPane === 'speed') {
      setSpeed(Number(item.id))
      push(`Playback speed: ${item.label}`, 'info')
    }
    setSettingsPane('main')
  }

  return (
    <div
      ref={shellRef}
      className="relative flex h-screen w-full select-none flex-col overflow-hidden bg-black text-white"
      onMouseMove={poke}
      onTouchStart={poke}
    >
      {!previewMode && sourceUrl ? (
        <video
          ref={videoRef}
          src={sourceUrl}
          className="absolute inset-0 h-full w-full object-contain"
          playsInline
          muted={muted}
          onLoadedMetadata={() => {
            readyRef.current = true
            const video = videoRef.current
            if (video && Number.isFinite(video.duration) && video.duration > 0) setDuration(video.duration)
            if (video) video.playbackRate = speed
            refreshTextTracks()
          }}
          onTimeUpdate={syncFromVideo}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={finish}
          onError={() => {
            setPreviewMode(true)
            setPlaying(false)
            setDuration((d) => d || fallbackSeconds)
          }}
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
        >
          {subtitleUrl && (
            <track
              key={subtitleUrl}
              kind="subtitles"
              src={subtitleUrl}
              srcLang="en"
              label="English"
              default
            />
          )}
        </video>
      ) : (
        <div className="absolute inset-0">
          <Artwork
            src={titleBackdrop(detail, 1600, 900)}
            alt={detail.name}
            from={(detail.type === 'SERIES' && activeEpisode ? undefined : detail.backdropFrom) ?? detail.posterFrom}
            to={(detail.type === 'SERIES' && activeEpisode ? undefined : detail.backdropTo) ?? detail.posterTo}
            motif={detail.motif}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full border border-prime/40 bg-black/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-prime">
            Preview mode · sample stream
          </div>
        </div>
      )}

      {/* Top bar */}
      <div
        className={`absolute inset-x-0 top-0 z-20 flex items-start gap-4 bg-gradient-to-b from-black/85 to-transparent px-4 pb-16 pt-4 transition-opacity duration-300 md:px-7 ${
          controls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          onClick={returnToPreviousPage}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/70"
          aria-label="Go back"
        >
          <BackIcon className="h-5 w-5" />
        </button>
        <div className="min-w-0 pt-1.5">
          <p className="truncate text-[15px] font-semibold text-white/95">{titleLine}</p>
          <p className="truncate text-[12.5px] text-white/60">{subLine}</p>
        </div>
        {nextEpisode && (
          <button
            onClick={() => goToEpisode(nextEpisode)}
            className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-[12px] text-white/70 backdrop-blur transition hover:border-white/40 hover:text-white"
            aria-label={`Play next episode: ${nextEpisode.name}`}
            title={`Next: ${nextEpisode.name}`}
          >
            <span className="hidden max-w-[220px] truncate sm:inline">Next: {nextEpisode.name}</span>
            <span className="sm:hidden">Next episode</span>
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Center play / paused poster */}
      {!playing && !ended && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 text-white"
          aria-label={resumeSeconds > 3 && current < 3 ? 'Resume playback' : 'Play'}
        >
          <span className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white/95 text-ink shadow-2xl transition hover:scale-105 hover:bg-white">
            <PlayIcon className="ml-1 h-8 w-8" />
          </span>
          {resumeSeconds > 3 && current < 3 && (
            <span className="rounded-full bg-black/60 px-3 py-1 text-[12px] text-white/80 backdrop-blur">
              Resume from {timeLabel(resumeSeconds)}
            </span>
          )}
        </button>
      )}

      {/* Ended overlay (movies only — series use the top-right next button) */}
      {ended && !nextEpisode && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 px-4">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-panel/95 p-6 text-center shadow-2xl backdrop-blur">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/45">You finished</p>
            <h2 className="mt-2 text-xl font-bold">
              {detail.type === 'SERIES' && activeEpisode
                ? `${detail.name} · S${activeEpisode.season} E${activeEpisode.number}`
                : detail.name}
            </h2>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={replay}
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/85"
              >
                <PlayIcon className="h-4 w-4" /> Watch again
              </button>
              <button
                onClick={() => navigate(`/title/${detail.slug}`)}
                className="inline-flex items-center gap-2 rounded-md border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white"
              >
                <InfoIcon className="h-4 w-4" /> More info
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-5 pt-20 transition-opacity duration-300 md:px-7 ${
          controls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mb-2 flex items-center gap-3">
          <span className="w-14 shrink-0 text-right text-[11.5px] tabular-nums text-white/70">{timeLabel(current)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(total, 1)}
            step={1}
            value={Math.min(current, total)}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="pv-range w-full"
            style={{
              background: `linear-gradient(to right, var(--color-prime) ${progressPercent}%, rgba(255,255,255,0.25) ${progressPercent}%)`,
            }}
            aria-label="Seek"
          />
          <span className="w-14 shrink-0 text-[11.5px] tabular-nums text-white/55">{timeLabel(total)}</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button onClick={togglePlay} className="rounded-md p-2 text-white transition hover:bg-white/10" aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button onClick={() => skip(-10)} className="rounded-md p-2 text-white/85 transition hover:bg-white/10" aria-label="Back 10 seconds">
            <SkipBackIcon />
          </button>
          <button onClick={() => skip(10)} className="rounded-md p-2 text-white/85 transition hover:bg-white/10" aria-label="Forward 10 seconds">
            <SkipForwardIcon />
          </button>
          <div className="flex items-center">
            <button onClick={toggleMute} className="rounded-md p-2 text-white/85 transition hover:bg-white/10" aria-label={muted ? 'Unmute' : 'Mute'}>
              <VolumeIcon muted={muted || volume === 0} />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={muted ? 0 : Math.round(volume * 100)}
              onChange={(e) => changeVolume(Number(e.target.value) / 100)}
              className="pv-range ml-1.5 hidden w-20 sm:block"
              style={{
                background: `linear-gradient(to right, var(--color-prime) ${
                  muted ? 0 : Math.round(volume * 100)
                }%, rgba(255,255,255,0.25) ${muted ? 0 : Math.round(volume * 100)}%)`,
              }}
              aria-label="Volume"
              title="Volume"
            />
          </div>
          <span className="hidden text-[12.5px] font-medium text-white/70 sm:inline">{titleLine}</span>

          <div className="relative ml-auto flex items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={() => {
                setCaptions((c) => !c)
                push(captions ? 'Subtitles off' : 'Subtitles on (English)', 'info')
              }}
              className={`rounded-md p-2 transition hover:bg-white/10 ${captions ? 'text-white' : 'text-white/45'}`}
              aria-label="Toggle subtitles"
            >
              <CcIcon />
            </button>
            <button
              onClick={toggleSettings}
              className={`rounded-md p-2 transition hover:bg-white/10 ${settingsOpen ? 'bg-white/10 text-white' : 'text-white/85'}`}
              aria-label="Playback settings"
              aria-expanded={settingsOpen}
            >
              <SettingsIcon />
            </button>
            <button onClick={toggleFullscreen} className="rounded-md p-2 text-white/85 transition hover:bg-white/10" aria-label="Fullscreen">
              <FullscreenIcon />
            </button>

            {settingsOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setSettingsOpen(false)} aria-hidden="true" />
                <div className="absolute bottom-full right-0 z-40 mb-2 w-[236px] overflow-hidden rounded-xl border border-white/10 bg-[#141416]/98 text-left shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur">
                  {settingsPane === 'main' || !activePane ? (
                    <div className="py-1">
                      <SettingsRow label="Audio" value={audioLabel} onClick={() => setSettingsPane('audio')} />
                      <SettingsRow
                        label="Subtitles"
                        value={subtitlesLabel}
                        onClick={() => setSettingsPane('subtitles')}
                        disabled={availableSubtitleTracks.length === 0}
                      />
                      <SettingsRow label="Quality" value={qualityLabel} onClick={() => setSettingsPane('quality')} />
                      <SettingsRow label="Speed" value={speedLabel} onClick={() => setSettingsPane('speed')} />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-1.5 border-b border-white/10 px-2 py-2">
                        <button
                          type="button"
                          onClick={() => setSettingsPane('main')}
                          className="rounded p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
                          aria-label="Back to settings"
                        >
                          <ChevronLeftIcon className="h-4 w-4" />
                        </button>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">{activePane.title}</p>
                      </div>
                      <ul className="max-h-[260px] overflow-y-auto py-1">
                        {activePane.items.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => chooseSetting(item)}
                              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-[12.5px] text-white/80 transition hover:bg-white/10"
                            >
                              <span className="truncate">{item.label}</span>
                              {item.selected && <CheckIcon className="h-4 w-4 shrink-0 text-prime" />}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
