const PALETTES = [
  ['#1D4ED8', '#7C3AED'],
  ['#0E7490', '#22D3EE'],
  ['#B45309', '#F59E0B'],
  ['#BE123C', '#FB7185'],
  ['#15803D', '#4ADE80'],
  ['#4C1D95', '#C084FC'],
]

export function Avatar({ index, size = 48, className = '' }) {
  const palette = PALETTES[Math.abs(index) % PALETTES.length]
  const id = `av-${index}-${Math.round(size)}`
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette[0]} />
          <stop offset="100%" stopColor={palette[1]} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#${id})`} />
      <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
      <ellipse cx="38" cy="40" rx="5" ry="6" fill="rgba(11,11,13,0.75)" />
      <ellipse cx="63" cy="40" rx="5" ry="6" fill="rgba(11,11,13,0.75)" />
      <path d="M34 58c5 9 12 13 17 13s12-4 17-13" stroke="rgba(11,11,13,0.75)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="28" cy="55" r="5" fill="rgba(255,255,255,0.16)" />
      <circle cx="73" cy="55" r="5" fill="rgba(255,255,255,0.16)" />
    </svg>
  )
}

export function AvatarSkeleton({ size = 48, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-elevated text-white/50 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="9" r="3.4" />
        <path d="M5 20c1.4-3.6 4-5.4 7-5.4s5.6 1.8 7 5.4" />
      </svg>
    </span>
  )
}
