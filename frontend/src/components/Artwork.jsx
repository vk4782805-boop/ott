import { useEffect, useState } from 'react'
import { titlePoster } from '../lib/images'

function Motif({ motif }) {
  const stroke = 'rgba(255,255,255,0.18)'
  const soft = 'rgba(255,255,255,0.08)'

  switch (motif) {
    case 'rings':
      return (
        <g fill="none" stroke={stroke}>
          {[14, 26, 38, 50, 62, 74].map((r) => (
            <circle key={r} cx="74" cy="26" r={r} strokeWidth="0.7" />
          ))}
          <circle cx="74" cy="26" r="8" fill="rgba(255,255,255,0.18)" stroke="none" />
        </g>
      )
    case 'rays':
      return (
        <g stroke={stroke} strokeWidth="0.6">
          {Array.from({ length: 18 }).map((_, i) => {
            const angle = (i * 20 * Math.PI) / 180
            return (
              <line
                key={i}
                x1="30"
                y1="88"
                x2={30 + Math.cos(angle) * 120}
                y2={88 + Math.sin(angle) * 120}
              />
            )
          })}
        </g>
      )
    case 'grid':
      return (
        <g stroke={stroke} strokeWidth="0.4">
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 10} y1="0" x2={i * 10} y2="100" />
          ))}
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 10} x2="100" y2={i * 10} />
          ))}
          <circle cx="70" cy="30" r="16" fill={soft} stroke="none" />
        </g>
      )
    case 'waves':
      return (
        <g fill="none" stroke={stroke} strokeWidth="0.7">
          {Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d={`M-10 ${22 + i * 9} C 20 ${6 + i * 9}, 45 ${38 + i * 9}, 70 ${20 + i * 9} S 105 ${32 + i * 9}, 115 ${18 + i * 9}`}
            />
          ))}
        </g>
      )
    case 'orbs':
      return (
        <g>
          <circle cx="24" cy="70" r="30" fill="rgba(255,255,255,0.10)" />
          <circle cx="72" cy="30" r="22" fill="rgba(255,255,255,0.07)" />
          <circle cx="86" cy="76" r="12" fill="rgba(255,255,255,0.10)" />
          <circle cx="46" cy="14" r="4" fill="rgba(255,255,255,0.35)" />
        </g>
      )
    case 'prism':
      return (
        <g>
          <polygon points="52,6 92,74 12,74" fill="rgba(255,255,255,0.06)" stroke={stroke} strokeWidth="0.6" />
          <polygon points="52,26 78,66 26,66" fill="rgba(255,255,255,0.05)" stroke={stroke} strokeWidth="0.5" />
          <line x1="4" y1="88" x2="96" y2="88" stroke={stroke} strokeWidth="0.6" />
        </g>
      )
    case 'eclipse':
      return (
        <g>
          <circle cx="66" cy="34" r="27" fill="none" stroke={stroke} strokeWidth="0.7" />
          <circle cx="66" cy="34" r="27" fill="rgba(255,255,255,0.06)" />
          <circle cx="56" cy="28" r="27" fill="rgba(0,0,0,0.42)" />
          <circle cx="66" cy="34" r="34" fill="none" stroke={soft} strokeWidth="0.5" />
        </g>
      )
    case 'noir':
      return (
        <g>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={i * 7} y="0" width={i % 3 === 0 ? 2.4 : 1} height="100" fill={i % 3 === 0 ? 'rgba(255,255,255,0.12)' : soft} />
          ))}
          <rect x="0" y="58" width="100" height="1.2" fill="rgba(255,255,255,0.25)" />
        </g>
      )
    case 'dunes':
      return (
        <g>
          <path d="M0 74 C 22 60, 34 78, 52 70 S 82 56, 100 66 V100 H0 Z" fill="rgba(255,255,255,0.07)" />
          <path d="M0 84 C 30 72, 48 90, 66 82 S 88 72, 100 78 V100 H0 Z" fill="rgba(255,255,255,0.10)" />
          <circle cx="74" cy="24" r="12" fill="rgba(255,255,255,0.20)" />
        </g>
      )
    case 'circuit':
      return (
        <g fill="none" stroke={stroke} strokeWidth="0.6">
          <path d="M12 100V58h18V34h22V12" />
          <path d="M88 100V70H68V46h14V22" />
          <path d="M4 26h14v14h12" />
          <circle cx="52" cy="34" r="2" fill={stroke} />
          <circle cx="68" cy="46" r="2" fill={stroke} />
          <circle cx="26" cy="40" r="1.6" fill={stroke} />
        </g>
      )
    default:
      return (
        <g fill="none" stroke={stroke} strokeWidth="0.6">
          <circle cx="78" cy="22" r="34" />
          <circle cx="18" cy="84" r="26" />
        </g>
      )
  }
}

export function Artwork({ from, to, motif, className = '', style, children, src, alt, eager }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(150deg, ${from} 0%, ${to} 100%)`, ...style }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <Motif motif={motif} />
      </svg>
      {src && !failed && (
        <img
          src={src}
          alt={alt ?? ''}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.16),transparent_55%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.45),transparent_34%,transparent_52%,rgba(0,0,0,0.72))]" />
      {children}
    </div>
  )
}

export function PosterArt({ title, className = '', showText = true }) {
  return (
    <Artwork
      src={titlePoster(title)}
      alt={title.name}
      from={title.posterFrom}
      to={title.posterTo}
      motif={title.motif}
      className={`aspect-[2/3] w-full rounded-[6px] border border-white/10 ${className}`}
    >
      {showText && (
        <div className="absolute inset-0 flex flex-col justify-between p-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/70">
              {title.type === 'SERIES' ? 'Series' : 'Film'}
            </span>
            <span className="rounded-sm bg-black/35 px-1 py-0.5 text-[9px] text-white/70">
              {title.maturityRating}
            </span>
          </div>
          <div>
            <h3 className="font-display text-[clamp(14px,1.35vw,20px)] font-bold uppercase leading-[1.05] tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              {title.name}
            </h3>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.14em] text-white/60">
              {title.genres.slice(0, 2).join(' · ')}
            </p>
          </div>
        </div>
      )}
    </Artwork>
  )
}

export function StillArt({ from, to, motif, className = '', children, src, alt, eager }) {
  return (
    <Artwork
      src={src}
      alt={alt}
      eager={eager}
      from={from}
      to={to}
      motif={motif}
      className={`aspect-video w-full rounded-[6px] ${className}`}
    >
      {children}
    </Artwork>
  )
}
