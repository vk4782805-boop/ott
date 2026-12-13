export function ZineflixLogo({ compact = false }) {
  return (
    <span className="relative inline-block font-display leading-none">
      <span className={`font-extrabold tracking-tight text-white ${compact ? 'text-[15px]' : 'text-[18px]'}`}>
        zineflix
      </span>
      <svg
        className="absolute -bottom-[5px] left-0 w-full"
        height="5"
        viewBox="0 0 40 7"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M1 2c9 3.4 25 3.6 38 0" stroke="#FF6B2C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function ZineflixCheck() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-white/70">
      <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m3 13 5 5L21 5" stroke="#FF6B2C" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Included with Zineflix
    </span>
  )
}
