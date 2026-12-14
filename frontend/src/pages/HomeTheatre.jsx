import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { apiWsUrl } from '../lib/apiBase'
import { timeLabel } from '../lib/format'
import { titleBackdrop } from '../lib/images'
import {
  endHomeTheatre,
  fetchHomeTheatre,
  hostTokenFor,
} from '../lib/homeTheatre'
import { useAuth } from '../state/AuthContext'
import { useToast } from '../state/ToastContext'
import { Artwork } from '../components/Artwork'
import { HomeTheatreShareModal } from '../components/HomeTheatreShareModal'
import { ChatPanel, ParticipantTile } from '../components/HomeTheatrePanels'
import { ZineflixLogo } from '../components/Logo'
import { Spinner } from '../components/Feedback'
import {
  ChatIcon,
  FilmIcon,
  FullscreenIcon,
  InfoIcon,
  LogoutIcon,
  MicIcon,
  PlayIcon,
  ShareIcon,
  UsersIcon,
  VideoIcon,
  VolumeIcon,
} from '../components/icons'

const ICE_SERVERS = {
  iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  ],
}

function PauseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4.5" width="4" height="15" rx="1" />
      <rect x="14" y="4.5" width="4" height="15" rx="1" />
    </svg>
  )
}

function CenteredCard({ children }) {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink px-4 text-white">
      {children}
    </div>
  )
}

export default function HomeTheatre() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { push } = useToast()

  const hostToken = useMemo(() => hostTokenFor(code), [code])
  const isHost = Boolean(hostToken)

  const [phase, setPhase] = useState('checking')
  const [party, setParty] = useState(null)
  const [error, setError] = useState('')
  const [joinName, setJoinName] = useState(profile?.name || user?.name || '')
  const [connecting, setConnecting] = useState(false)

  const [selfId, setSelfId] = useState('')
  const [participants, setParticipants] = useState([])
  const [chat, setChat] = useState([])
  const [hostOnline, setHostOnline] = useState(false)

  const [localStream, setLocalStream] = useState(null)
  const [remoteStreams, setRemoteStreams] = useState({})
  const [micOn, setMicOn] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)
  const [mediaReady, setMediaReady] = useState(false)

  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  const [shareOpen, setShareOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  const wsRef = useRef(null)
  const selfIdRef = useRef('')
  const hostRef = useRef(isHost)
  const localStreamRef = useRef(null)
  const pcRefs = useRef(new Map())
  const remoteStreamsRef = useRef({})
  const pendingIceRef = useRef(new Map())
  const pendingPlaybackRef = useRef(null)
  const lastPlaybackRef = useRef(null)
  const generationRef = useRef(0)
  const connectingRef = useRef(false)
  const rejectedRef = useRef(false)
  const endedRef = useRef(false)
  const videoRef = useRef(null)
  const playerShellRef = useRef(null)

  useEffect(() => {
    if (!joinName && (profile?.name || user?.name)) {
      setJoinName(profile?.name || user?.name || '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, user])

  useEffect(() => {
    let active = true
    setPhase('checking')
    setError('')
    setParty(null)
    setParticipants([])
    setChat([])
    setSelfId('')
    selfIdRef.current = ''
    setPreviewMode(false)
    setDuration(0)
    setCurrent(0)
    rejectedRef.current = false
    endedRef.current = false

    fetchHomeTheatre(code)
      .then((info) => {
        if (!active) return
        setParty(info)
        setHostOnline(Boolean(info.hostOnline))
        setPhase(hostToken ? 'connecting' : 'join')
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Could not open this home theatre')
        setPhase('error')
      })

    return () => {
      active = false
    }
  }, [code, hostToken])

  useEffect(() => {
    return () => {
      teardown()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  // The host lands straight in the theatre. StrictMode-safe: the cleanup from a
  // discarded mount cancels the async connect through the generation counter.
  useEffect(() => {
    if (!party?.code || !hostToken) return undefined
    let active = true
    const timer = window.setTimeout(() => {
      if (active) void connect(party.hostName)
    }, 80)
    return () => {
      active = false
      window.clearTimeout(timer)
      teardown()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [party?.code, hostToken])

  useEffect(() => {
    if (!isHost || phase !== 'room') return undefined
    const id = window.setInterval(() => {
      const video = videoRef.current
      if (video && !video.paused) {
        wsSend({ type: 'sync', action: 'sync', position: video.currentTime, playing: true })
      }
    }, 4000)
    return () => window.clearInterval(id)
  }, [isHost, phase])

  useEffect(() => {
    if (phase !== 'room') return undefined
    const video = videoRef.current
    if (!video) return undefined
    if (pendingPlaybackRef.current && video.readyState >= 1) {
      applyPlaybackNow(pendingPlaybackRef.current)
    }
    return undefined
  }, [phase, party?.streamUrl])

  useEffect(() => {
    if (phase !== 'room') return undefined
    function onKey(event) {
      const tag = event.target?.tagName
      if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return
      if (event.key === ' ' && hostRef.current) {
        event.preventDefault()
        togglePlay()
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault()
        toggleMute()
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        toggleFullscreen()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  function teardown() {
    generationRef.current += 1
    connectingRef.current = false
    const ws = wsRef.current
    wsRef.current = null
    if (ws) {
      try {
        ws.close()
      } catch {
        /* ignore */
      }
    }
    pcRefs.current.forEach((pc) => {
      try {
        pc.close()
      } catch {
        /* ignore */
      }
    })
    pcRefs.current.clear()
    pendingIceRef.current.clear()
    const stream = localStreamRef.current
    localStreamRef.current = null
    if (stream) stream.getTracks().forEach((track) => track.stop())
    remoteStreamsRef.current = {}
    setRemoteStreams({})
    setLocalStream(null)
    setMicOn(false)
    setCameraOn(false)
  }

  function wsSend(payload) {
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload))
    }
  }

  async function requestMedia() {
    if (!navigator.mediaDevices?.getUserMedia) return null
    const video = { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: 'user' }
    const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    try {
      return await navigator.mediaDevices.getUserMedia({ video, audio })
    } catch {
      /* Try each device on its own below. */
    }
    try {
      return await navigator.mediaDevices.getUserMedia({ audio })
    } catch {
      /* no microphone */
    }
    try {
      return await navigator.mediaDevices.getUserMedia({ video })
    } catch {
      return null
    }
  }

  async function acquireMedia() {
    setMediaReady(false)
    const stream = await requestMedia()
    if (!stream) {
      setMediaReady(true)
      push('Camera and microphone could not start. You can still watch and chat.', 'error')
      return null
    }
    stream.getAudioTracks().forEach((track) => {
      track.enabled = false
    })
    localStreamRef.current = stream
    setLocalStream(stream)
    setMicOn(false)
    setCameraOn(stream.getVideoTracks().length > 0)
    setMediaReady(true)
    return stream
  }

  async function connect(name) {
    if (connectingRef.current) return
    connectingRef.current = true
    setConnecting(true)
    setPhase('connecting')
    setError('')
    rejectedRef.current = false

    const generation = ++generationRef.current
    const stream = await acquireMedia()
    if (generation !== generationRef.current) {
      if (stream) stream.getTracks().forEach((track) => track.stop())
      return
    }

    const params = new URLSearchParams({ code, name: name?.trim() || 'Guest' })
    if (hostToken) params.set('hostToken', hostToken)
    const ws = new WebSocket(apiWsUrl(`/api/home-theatre/ws/room?${params.toString()}`))
    wsRef.current = ws

    ws.onmessage = (event) => {
      if (wsRef.current !== ws) return
      try {
        handleMessage(JSON.parse(event.data))
      } catch {
        /* Ignore malformed frames. */
      }
    }
    ws.onclose = () => {
      if (wsRef.current !== ws) return
      wsRef.current = null
      connectingRef.current = false
      setConnecting(false)
      if (rejectedRef.current || endedRef.current) return
      setError('The theatre connection closed. Reopen the invite link to rejoin.')
      setPhase((prev) => (prev === 'room' ? 'disconnected' : 'error'))
    }
    ws.onerror = () => {
      /* onclose handles the user-facing state. */
    }
  }

  function handleMessage(message) {
    switch (message.type) {
      case 'welcome': {
        const stream = localStreamRef.current
        selfIdRef.current = message.selfId
        setSelfId(message.selfId)
        hostRef.current = Boolean(message.host)
        setParty(message.party)
        setHostOnline(Boolean(message.party?.hostOnline))
        setParticipants(message.participants || [])
        setChat(message.chat || [])
        connectingRef.current = false
        setConnecting(false)
        setPhase('room')
        queuePlayback(message.playback)
        wsSend({
          type: 'state',
          micOn: false,
          cameraOn: Boolean(stream && stream.getVideoTracks().length > 0),
        })
        const others = (message.participants || []).filter((participant) => participant.id !== message.selfId)
        others.forEach((participant) => {
          void startOffer(participant.id)
        })
        break
      }
      case 'participant:joined': {
        const participant = message.participant
        if (!participant?.id) break
        setParticipants((prev) => (prev.some((item) => item.id === participant.id) ? prev : [...prev, participant]))
        break
      }
      case 'participant:updated': {
        const participant = message.participant
        if (!participant?.id) break
        setParticipants((prev) => prev.map((item) => (item.id === participant.id ? participant : item)))
        break
      }
      case 'participant:left': {
        setParticipants((prev) => prev.filter((item) => item.id !== message.participantId))
        cleanupPeer(message.participantId)
        break
      }
      case 'host': {
        setHostOnline(Boolean(message.online))
        if (!message.online) push('The host left the theatre. Playback is paused.', 'info')
        break
      }
      case 'control': {
        if (hostRef.current) break
        const at = Number(message.at) || Date.now()
        const elapsed = message.playing ? Math.max(0, (Date.now() - at) / 1000) : 0
        queuePlayback({
          position: Math.max(0, Number(message.position) || 0) + elapsed,
          playing: Boolean(message.playing),
        })
        break
      }
      case 'chat': {
        if (!message.message) break
        setChat((prev) => [...prev, message.message].slice(-200))
        break
      }
      case 'rtc': {
        if (message.from && message.signal) void handleRtc(message.from, message.signal)
        break
      }
      case 'ended': {
        endedRef.current = true
        setError(message.message || 'The host ended this home theatre.')
        setPhase('ended')
        connectingRef.current = false
        setConnecting(false)
        break
      }
      case 'error': {
        rejectedRef.current = true
        setError(message.message || 'This home theatre is unavailable.')
        setPhase('error')
        connectingRef.current = false
        setConnecting(false)
        break
      }
      default:
        break
    }
  }

  function queuePlayback(playback) {
    if (!playback) return
    lastPlaybackRef.current = playback
    const video = videoRef.current
    if (video && video.readyState >= 1) {
      applyPlaybackNow(playback)
    } else {
      pendingPlaybackRef.current = playback
    }
  }

  function applyPlaybackNow(playback) {
    const video = videoRef.current
    if (!video) return
    pendingPlaybackRef.current = null
    const rawPosition = Math.max(0, Number(playback.position) || 0)
    let position = rawPosition
    if (Number.isFinite(video.duration) && video.duration > 0) {
      position = Math.min(rawPosition, video.duration)
    }
    setPlaying(Boolean(playback.playing))
    if (Math.abs(video.currentTime - position) > 1.1) {
      try {
        video.currentTime = position
      } catch {
        /* Seeking can fail before metadata is ready. */
      }
    }
    if (playback.playing) {
      video
        .play()
        .then(() => setNeedsTap(false))
        .catch(() => setNeedsTap(true))
    } else {
      video.pause()
    }
  }

  function onLoadedMetadata() {
    const video = videoRef.current
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      setDuration(video.duration)
    }
    if (pendingPlaybackRef.current) applyPlaybackNow(pendingPlaybackRef.current)
  }

  function syncFromVideo() {
    const video = videoRef.current
    if (!video) return
    setCurrent(video.currentTime)
    if (Number.isFinite(video.duration) && video.duration > 0) setDuration(video.duration)
  }

  function onVideoPlay() {
    setPlaying(true)
    setNeedsTap(false)
    if (hostRef.current) {
      wsSend({
        type: 'control',
        action: 'play',
        position: videoRef.current?.currentTime ?? 0,
        playing: true,
      })
    }
  }

  function onVideoPause() {
    setPlaying(false)
    if (hostRef.current) {
      wsSend({
        type: 'control',
        action: 'pause',
        position: videoRef.current?.currentTime ?? 0,
        playing: false,
      })
    }
  }

  function onVideoSeeked() {
    if (!hostRef.current) return
    const video = videoRef.current
    wsSend({
      type: 'control',
      action: 'seek',
      position: video?.currentTime ?? 0,
      playing: Boolean(video && !video.paused),
    })
  }

  function togglePlay() {
    if (!hostRef.current) {
      if (needsTap) resumeGuest()
      return
    }
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }

  function resumeGuest() {
    const video = videoRef.current
    if (!video) return
    if (lastPlaybackRef.current) applyPlaybackNow(lastPlaybackRef.current)
    video
      .play()
      .then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true))
  }

  function seekTo(value) {
    if (!hostRef.current) return
    const video = videoRef.current
    const position = Number(value)
    setCurrent(position)
    if (video) {
      try {
        video.currentTime = position
      } catch {
        /* ignore */
      }
    }
    wsSend({ type: 'control', action: 'seek', position, playing: Boolean(video && !video.paused) })
  }

  function toggleMute() {
    const video = videoRef.current
    setMuted((prev) => {
      const next = !prev
      if (video) video.muted = next
      return next
    })
  }

  function toggleFullscreen() {
    const shell = playerShellRef.current
    if (!shell) return
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined)
    } else {
      void shell.requestFullscreen?.().catch(() => undefined)
    }
  }

  function toggleMic() {
    const stream = localStreamRef.current
    if (!stream || stream.getAudioTracks().length === 0) {
      void enableMedia()
      return
    }
    const next = !micOn
    stream.getAudioTracks().forEach((track) => {
      track.enabled = next
    })
    setMicOn(next)
    wsSend({ type: 'state', micOn: next, cameraOn })
  }

  function toggleCamera() {
    const stream = localStreamRef.current
    if (!stream || stream.getVideoTracks().length === 0) {
      void enableMedia()
      return
    }
    const next = !cameraOn
    stream.getVideoTracks().forEach((track) => {
      track.enabled = next
    })
    setCameraOn(next)
    wsSend({ type: 'state', micOn, cameraOn: next })
  }

  async function enableMedia() {
    const stream = await acquireMedia()
    if (!stream) return
    const updated = []
    pcRefs.current.forEach((pc) => {
      stream.getTracks().forEach((track) => {
        if (!pc.getSenders().some((sender) => sender.track === track)) {
          pc.addTrack(track, stream)
          updated.push(pc)
        }
      })
    })
    wsSend({
      type: 'state',
      micOn: false,
      cameraOn: stream.getVideoTracks().length > 0,
    })
    for (const [participantId, pc] of pcRefs.current.entries()) {
      if (pc.signalingState !== 'stable') continue
      try {
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        wsSend({ type: 'rtc', target: participantId, signal: { sdp: pc.localDescription } })
      } catch {
        /* The sufferer can reconnect if renegotiation fails. */
      }
    }
  }

  function ensurePc(participantId) {
    const existing = pcRefs.current.get(participantId)
    if (existing) return existing
    const pc = new RTCPeerConnection(ICE_SERVERS)
    const stream = localStreamRef.current
    if (stream && stream.getTracks().length > 0) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream))
    } else {
      pc.addTransceiver('video', { direction: 'recvonly' })
      pc.addTransceiver('audio', { direction: 'recvonly' })
    }
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        wsSend({ type: 'rtc', target: participantId, signal: { candidate: event.candidate } })
      }
    }
    pc.ontrack = (event) => {
      const current = remoteStreamsRef.current[participantId]
      const tracks = current ? current.getTracks() : []
      if (tracks.some((track) => track.id === event.track.id)) return
      const next = new MediaStream([...tracks, event.track])
      remoteStreamsRef.current = { ...remoteStreamsRef.current, [participantId]: next }
      setRemoteStreams(remoteStreamsRef.current)
    }
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        cleanupPeer(participantId)
      }
    }
    pcRefs.current.set(participantId, pc)
    return pc
  }

  async function startOffer(participantId) {
    try {
      const pc = ensurePc(participantId)
      if (pc.signalingState !== 'stable') return
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      wsSend({ type: 'rtc', target: participantId, signal: { sdp: pc.localDescription } })
    } catch {
      /* The peer may have left while the offer was being created. */
    }
  }

  async function handleRtc(from, signal) {
    try {
      const pc = ensurePc(from)
      if (signal.sdp) {
        if (signal.sdp.type === 'offer') {
          await pc.setRemoteDescription(signal.sdp)
          await flushIce(from)
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          wsSend({ type: 'rtc', target: from, signal: { sdp: pc.localDescription } })
        } else if (signal.sdp.type === 'answer' && pc.signalingState === 'have-local-offer') {
          await pc.setRemoteDescription(signal.sdp)
          await flushIce(from)
        }
      } else if (signal.candidate) {
        if (pc.remoteDescription?.type) {
          await pc.addIceCandidate(signal.candidate)
        } else {
          const queue = pendingIceRef.current.get(from) ?? []
          queue.push(signal.candidate)
          pendingIceRef.current.set(from, queue)
        }
      }
    } catch {
      /* Late candidates and stale offers are safe to drop. */
    }
  }

  async function flushIce(participantId) {
    const queued = pendingIceRef.current.get(participantId)
    if (!queued) return
    pendingIceRef.current.delete(participantId)
    const pc = pcRefs.current.get(participantId)
    if (!pc) return
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(candidate)
      } catch {
        /* ignore */
      }
    }
  }

  function cleanupPeer(participantId) {
    const pc = pcRefs.current.get(participantId)
    if (pc) {
      try {
        pc.close()
      } catch {
        /* ignore */
      }
      pcRefs.current.delete(participantId)
    }
    pendingIceRef.current.delete(participantId)
    if (remoteStreamsRef.current[participantId]) {
      const next = { ...remoteStreamsRef.current }
      delete next[participantId]
      remoteStreamsRef.current = next
      setRemoteStreams(next)
    }
  }

  function sendChat(text) {
    wsSend({ type: 'chat', text })
  }

  async function confirmExit() {
    setExitOpen(false)
    if (isHost && party) {
      try {
        await endHomeTheatre(party.code, hostToken)
      } catch {
        /* The room may already be gone; leaving still works. */
      }
    }
    teardown()
    if (party?.title?.slug) navigate(`/title/${party.title.slug}`)
    else navigate('/home')
  }

  if (phase === 'checking') {
    return (
      <CenteredCard>
        <Spinner label="Opening home theatre" />
      </CenteredCard>
    )
  }

  if (phase === 'error' || !party) {
    return (
      <CenteredCard>
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-panel p-7 text-center shadow-2xl">
          <ZineflixLogo />
          <h1 className="mt-5 text-xl font-bold">Home Theatre</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/55">{error || 'This invitation is not available.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-white hover:text-white"
            >
              Back to home
            </button>
          </div>
        </div>
      </CenteredCard>
    )
  }

  const title = party.title
  const episode = party.episode
  const art = titleBackdrop(
    { slug: title?.slug, backdropUrl: title?.backdropUrl, posterUrl: title?.posterUrl },
    1600,
    900,
  )
  const episodeLine = episode
    ? `S${episode.season} E${episode.number}${episode.name ? ` · ${episode.name}` : ''}`
    : ''
  const titleLine = title?.name || 'Home Theatre'

  if (phase === 'join') {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink px-4 py-8 text-white">
        <div className="absolute inset-0">
          <Artwork
            src={art}
            alt={titleLine}
            from={title?.backdropFrom ?? title?.posterFrom}
            to={title?.backdropTo ?? title?.posterTo}
            motif={title?.motif}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
        </div>

        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-panel/95 shadow-2xl backdrop-blur">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <ZineflixLogo />
            <span className="rounded-full border border-prime/30 bg-prime/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-prime">
              Home Theatre
            </span>
          </div>

          <div className="px-5 py-5">
            <h1 className="text-[22px] font-bold leading-tight text-white">{titleLine}</h1>
            {episodeLine && <p className="mt-1 text-[13px] text-white/55">{episodeLine}</p>}
            <p className="mt-2 text-[12.5px] text-white/45">
              <span className="text-white/70">{party.hostName}</span> invited you to watch together.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-lg border border-prime/25 bg-prime/10 px-3 py-2 text-[12px] text-white/80">
              <span className="font-medium">You are invited to the theatre</span>
              <span className="inline-flex items-center gap-1.5 text-white/45">
                <UsersIcon className="h-3.5 w-3.5" />
                {party.participants || 1}
              </span>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                void connect(joinName)
              }}
            >
              <label className="mt-5 block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40">
                Your name in the theatre
              </label>
              <input
                value={joinName}
                onChange={(event) => setJoinName(event.target.value)}
                maxLength={40}
                placeholder="e.g. Vijay"
                className="mt-1.5 w-full rounded-md border border-white/15 bg-ink px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
              />

              <div className="mt-4 space-y-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3 text-[12px] leading-relaxed text-white/50">
                <p className="flex items-start gap-2">
                  <FilmIcon className="mt-0.5 h-4 w-4 shrink-0 text-prime" />
                  Only the movie plays on screen. Nothing is screen-shared.
                </p>
                <p className="flex items-start gap-2">
                  <MicIcon className="mt-0.5 h-4 w-4 shrink-0 text-prime" muted />
                  Your camera and mic let everyone see and hear you. The mic starts muted.
                </p>
                <p className="flex items-start gap-2">
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-prime" />
                  Only {party.hostName} can play, pause or seek the movie.
                </p>
              </div>

              <button
                type="submit"
                disabled={connecting}
                className="mt-5 w-full rounded-md bg-prime px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-prime-deep disabled:cursor-not-allowed disabled:opacity-60"
              >
                {connecting ? 'Joining the theatre…' : 'Join the theatre'}
              </button>
              <p className="mt-3 text-center text-[11px] text-white/35">
                The link works until the host ends the theatre.
              </p>
            </form>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'connecting') {
    return (
      <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-ink px-4 text-center text-white">
        <div className="absolute inset-0 opacity-30">
          <Artwork
            src={art}
            alt={titleLine}
            from={title?.backdropFrom ?? title?.posterFrom}
            to={title?.backdropTo ?? title?.posterTo}
            motif={title?.motif}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-ink/80" />
        </div>
        <div className="relative">
          <Spinner label={mediaReady ? 'Connecting the theatre' : 'Starting camera and microphone'} />
          <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-white/40">
            Allow camera and microphone access so everyone can see and hear each other. The mic starts muted.
          </p>
        </div>
      </div>
    )
  }

  if (phase === 'ended') {
    return (
      <CenteredCard>
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-panel p-7 text-center shadow-2xl">
          <ZineflixLogo />
          <h1 className="mt-5 text-xl font-bold">The theatre ended</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            {error || 'The host ended this home theatre.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate(title?.slug ? `/title/${title.slug}` : '/home')}
              className="rounded-md bg-prime px-4 py-2 text-sm font-semibold text-white transition hover:bg-prime-deep"
            >
              Back to the title
            </button>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-white hover:text-white"
            >
              Home
            </button>
          </div>
        </div>
      </CenteredCard>
    )
  }

  if (phase === 'disconnected') {
    return (
      <CenteredCard>
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-panel p-7 text-center shadow-2xl">
          <ZineflixLogo />
          <h1 className="mt-5 text-xl font-bold">You left the theatre</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/55">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md bg-prime px-4 py-2 text-sm font-semibold text-white transition hover:bg-prime-deep"
            >
              Rejoin
            </button>
            <button
              type="button"
              onClick={() => navigate(`/title/${title?.slug ?? ''}`)}
              className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-white hover:text-white"
            >
              Back to the title
            </button>
          </div>
        </div>
      </CenteredCard>
    )
  }

  const fallbackSeconds = (episode?.runtimeMinutes || title?.runtimeMinutes || 0) * 60
  const total = duration || fallbackSeconds
  const progressPercent = total > 0 ? Math.min(100, (current / total) * 100) : 0
  const order = (() => {
    const self = participants.find((participant) => participant.id === selfId)
    return self
      ? [self, ...participants.filter((participant) => participant.id !== selfId)]
      : participants
  })()
  const showPreview = !party.streamUrl || previewMode

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-ink text-white">
      <header className="z-20 flex shrink-0 items-center gap-2.5 border-b border-white/10 bg-[#0b0b0d] px-3 py-2.5 md:px-5">
        <button
          type="button"
          onClick={() => setExitOpen(true)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-[12px] font-semibold text-white/85 transition hover:border-red-400/50 hover:bg-red-500/15 hover:text-white"
          aria-label="Exit the theatre"
        >
          <LogoutIcon className="h-4 w-4" />
          Exit
        </button>
        <ZineflixLogo compact />
        <div className="min-w-0 border-l border-white/10 pl-2.5">
          <p className="truncate text-[13px] font-semibold text-white/95">{titleLine}</p>
          <p className="truncate text-[11px] text-white/45">{episodeLine || 'Home Theatre'}</p>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60 sm:inline-flex">
            <UsersIcon className="h-3.5 w-3.5" />
            {participants.length || 1}
          </span>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-prime px-2.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-prime-deep"
          >
            <ShareIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-white/70 transition hover:bg-white/15 hover:text-white lg:hidden"
            aria-label="Open chat"
          >
            <ChatIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <div ref={playerShellRef} className="relative min-h-0 flex-1 overflow-hidden bg-black">
            {showPreview ? (
              <div className="absolute inset-0">
                <Artwork
                  src={art}
                  alt={titleLine}
                  from={title?.backdropFrom ?? title?.posterFrom}
                  to={title?.backdropTo ?? title?.posterTo}
                  motif={title?.motif}
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-black/55" />
                <span className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-prime/40 bg-black/60 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-prime">
                  Preview mode
                </span>
              </div>
            ) : (
              <video
                ref={videoRef}
                src={party.streamUrl}
                playsInline
                muted={muted}
                className="absolute inset-0 h-full w-full object-contain"
                onLoadedMetadata={onLoadedMetadata}
                onTimeUpdate={syncFromVideo}
                onPlay={onVideoPlay}
                onPause={onVideoPause}
                onSeeked={onVideoSeeked}
                onEnded={onVideoPause}
                onError={() => {
                  setPreviewMode(true)
                  setPlaying(false)
                }}
                onClick={() => {
                  if (isHost) togglePlay()
                  else if (needsTap) resumeGuest()
                }}
                onDoubleClick={toggleFullscreen}
              >
                {party.subtitleUrl && (
                  <track key={party.subtitleUrl} kind="subtitles" src={party.subtitleUrl} srcLang="en" label="English" default />
                )}
              </video>
            )}

            {!hostOnline && (
              <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-center gap-2 bg-red-950/80 px-4 py-2 text-[11.5px] text-red-100 backdrop-blur">
                <InfoIcon className="h-4 w-4" />
                The host disconnected. Playback is paused until they return.
              </div>
            )}

            {!showPreview && isHost && !playing && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 z-10 flex items-center justify-center"
                aria-label="Play"
              >
                <span className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-white/95 text-ink shadow-2xl transition hover:scale-105 hover:bg-white">
                  <PlayIcon className="ml-1 h-8 w-8" />
                </span>
              </button>
            )}

            {!showPreview && !isHost && needsTap && (
              <button
                type="button"
                onClick={resumeGuest}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/50 text-white backdrop-blur-sm"
              >
                <span className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-prime text-white shadow-2xl">
                  <PlayIcon className="ml-1 h-8 w-8" />
                </span>
                <span className="rounded-full bg-black/70 px-3 py-1 text-[12px] text-white/85">
                  Tap to sync playback with the host
                </span>
              </button>
            )}

            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-3 pb-3 pt-16 md:px-5">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="w-12 shrink-0 text-right text-[11px] tabular-nums text-white/70 sm:w-14">
                  {timeLabel(current)}
                </span>
                {isHost ? (
                  <input
                    type="range"
                    min={0}
                    max={Math.max(total, 1)}
                    step={1}
                    value={Math.min(current, total || 0)}
                    onChange={(event) => seekTo(Number(event.target.value))}
                    className="pv-range w-full"
                    style={{
                      background: `linear-gradient(to right, var(--color-prime) ${progressPercent}%, rgba(255,255,255,0.25) ${progressPercent}%)`,
                    }}
                    aria-label="Seek"
                  />
                ) : (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-prime" style={{ width: `${progressPercent}%` }} />
                  </div>
                )}
                <span className="w-12 shrink-0 text-[11px] tabular-nums text-white/55 sm:w-14">{timeLabel(total)}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {isHost ? (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="rounded-md p-2 text-white transition hover:bg-white/10"
                    aria-label={playing ? 'Pause' : 'Play'}
                  >
                    {playing ? <PauseIcon /> : <PlayIcon />}
                  </button>
                ) : (
                  <span className="rounded border border-white/15 px-2 py-1 text-[10px] uppercase tracking-wider text-white/45">
                    Host controls playback
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleMute}
                  className="rounded-md p-2 text-white/85 transition hover:bg-white/10"
                  aria-label={muted ? 'Unmute' : 'Mute'}
                >
                  <VolumeIcon muted={muted} />
                </button>
                <span className="ml-1 hidden items-center gap-1.5 text-[11.5px] text-white/35 sm:inline-flex">
                  <FilmIcon className="h-3.5 w-3.5" />
                  Only the movie is shared
                </span>
                <div className="ml-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="rounded-md p-2 text-white/85 transition hover:bg-white/10"
                    aria-label="Fullscreen"
                  >
                    <FullscreenIcon />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-white/10 bg-[#0e0e10] px-3 pb-2 pt-2.5 md:px-4">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMic}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium transition ${
                  micOn
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-white/60 hover:border-white/30 hover:text-white'
                }`}
              >
                <MicIcon className="h-4 w-4" muted={!micOn} />
                {micOn ? 'Mic on' : 'Mic off'}
              </button>
              <button
                type="button"
                onClick={toggleCamera}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium transition ${
                  cameraOn
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-white/60 hover:border-white/30 hover:text-white'
                }`}
              >
                <VideoIcon className="h-4 w-4" off={!cameraOn} />
                {cameraOn ? 'Camera on' : 'Camera off'}
              </button>
              <span className="ml-auto truncate text-[11px] text-white/35">
                {hostOnline
                  ? isHost
                    ? 'You are hosting · only you can play or pause'
                    : `Host: ${party.hostName}`
                  : 'Host disconnected'}
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {order.map((participant) => {
                const self = participant.id === selfId
                return (
                  <ParticipantTile
                    key={participant.id}
                    participant={participant}
                    stream={self ? localStream : remoteStreams[participant.id]}
                    isSelf={self}
                    micOn={self ? micOn : participant.micOn}
                    cameraOn={self ? cameraOn : participant.cameraOn}
                  />
                )
              })}
              {order.length === 0 && (
                <div className="flex h-[74px] w-full items-center justify-center rounded-lg border border-dashed border-white/10 text-[11.5px] text-white/35">
                  Waiting for everyone to join…
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="hidden w-[330px] shrink-0 border-l border-white/10 lg:flex">
          <ChatPanel className="min-h-0 flex-1" messages={chat} selfId={selfId} onSend={sendChat} />
        </aside>
      </div>

      {chatOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setChatOpen(false)} />
          <div className="relative ml-auto flex h-full w-[88vw] max-w-sm flex-col border-l border-white/10 bg-[#101012]">
            <ChatPanel
              className="min-h-0 flex-1"
              messages={chat}
              selfId={selfId}
              onSend={sendChat}
              onClose={() => setChatOpen(false)}
            />
          </div>
        </div>
      )}

      {exitOpen && (
        <div className="fixed inset-0 z-[96] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setExitOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-panel p-6 text-center shadow-2xl">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-500/15 text-red-300">
              <LogoutIcon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold">{isHost ? 'End the home theatre?' : 'Leave the theatre?'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              {isHost
                ? 'This disconnects everyone, closes the invite and stops this link and QR code from working. Starting again creates a fresh link.'
                : 'You can rejoin with the same link until the host ends the theatre.'}
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setExitOpen(false)}
                className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-white hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmExit()}
                className="rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                {isHost ? 'End theatre' : 'Leave'}
              </button>
            </div>
          </div>
        </div>
      )}

      <HomeTheatreShareModal
        open={shareOpen}
        party={party}
        isHost={isHost}
        onClose={() => setShareOpen(false)}
      />
    </div>
  )
}
