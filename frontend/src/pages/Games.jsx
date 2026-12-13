import { GamepadIcon } from '../components/icons'

export default function Games() {
  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 pb-16 pt-8 md:px-7">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-prime">Games</p>
        <h1 className="mt-2 text-[26px] font-bold tracking-tight md:text-[32px]">Games</h1>
        <p className="mt-1 text-[13px] text-white/50">Your games will appear here.</p>
      </div>

      <div className="mt-10 flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02]">
        <div className="flex flex-col items-center px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-white/35">
            <GamepadIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-[17px] font-semibold text-white/85">No games available</h2>
          <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-white/45">
            Games will be added here when they become available.
          </p>
        </div>
      </div>
    </div>
  )
}
