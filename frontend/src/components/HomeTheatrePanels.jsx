import { useEffect, useRef, useState } from 'react'
import { MicIcon, SendIcon, VideoIcon } from './icons'

function initials(name) {
  const parts = String(name ?? 'G').trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part.charAt(0).toUpperCase()).join('') || 'G'
}

/** One camera tile in the strip below the movie. */
export function ParticipantTile({ participant, stream, isSelf, micOn, cameraOn }) {
  const videoRef = useRef(null)
  const showVideo = Boolean(stream && cameraOn)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (video.srcObject !== stream) video.srcObject = stream ?? null
    if (stream) video.play().catch(() => undefined)
  }, [stream])

  return (
    <div className="relative aspect-video w-[132px] shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#101012] sm:w-[168px]">
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-elevated to-black">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[15px] font-bold text-white/85">
          {initials(participant.name)}
        </span>
      </div>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isSelf}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity ${showVideo ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-2 pb-1.5 pt-5">
        <span className="min-w-0 truncate text-[11px] font-medium text-white/90">
          {participant.name}
          {isSelf ? ' (You)' : ''}
        </span>
        {participant.host && (
          <span className="shrink-0 rounded bg-prime px-1 py-[1px] text-[8.5px] font-bold uppercase tracking-wide text-white">
            Host
          </span>
        )}
        <span className={`ml-auto shrink-0 ${micOn ? 'text-emerald-400' : 'text-white/40'}`}>
          <MicIcon className="h-3.5 w-3.5" muted={!micOn} />
        </span>
      </div>
      {!cameraOn && (
        <span className="absolute right-1.5 top-1.5 rounded bg-black/60 p-1 text-white/55">
          <VideoIcon className="h-3.5 w-3.5" off />
        </span>
      )}
    </div>
  )
}

/** Right-hand chat column, also used as a mobile drawer. */
export function ChatPanel({ messages, selfId, onSend, onClose, className = '' }) {
  const [text, setText] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  function submit(event) {
    event.preventDefault()
    const value = text.trim()
    if (!value) return
    onSend(value)
    setText('')
  }

  return (
    <div className={`flex min-h-0 flex-col bg-[#101012] ${className}`}>
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/50">Theatre chat</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-md px-2 py-1 text-[12px] text-white/50 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            Close
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <p className="mt-6 text-center text-[12px] leading-relaxed text-white/35">
            No messages yet. Say hello to everyone watching with you.
          </p>
        ) : (
          messages.map((message) => {
            const own = message.participantId === selfId
            const time = new Date(message.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            return (
              <div key={message.id} className={`flex flex-col ${own ? 'items-end' : 'items-start'}`}>
                <div className="mb-1 flex items-center gap-1.5 text-[10.5px] text-white/35">
                  <span className={own ? 'font-semibold text-prime/80' : 'font-semibold text-white/60'}>
                    {own ? 'You' : message.name}
                  </span>
                  <span>{time}</span>
                </div>
                <div
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-[12.5px] leading-relaxed ${
                    own ? 'rounded-br-sm bg-prime text-white' : 'rounded-bl-sm bg-elevated text-white/85'
                  }`}
                >
                  {message.text}
                </div>
              </div>
            )
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-white/10 p-3">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={600}
          placeholder="Message everyone…"
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-ink px-3.5 py-2 text-[12.5px] text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-prime text-white transition hover:bg-prime-deep disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <SendIcon className="h-4 w-4" />
        </button>
      </form>
    </div>
  )
}
