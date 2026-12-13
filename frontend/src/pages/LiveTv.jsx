import { LiveTvIcon } from '../components/icons'

const TIMES = ['14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

const CHANNELS = [
  {
    name: 'BBC Kids',
    short: 'BBC',
    color: '#f2d24b',
    show: 'Hey Duggee',
    next: 'Mojo Swoptops',
  },
  {
    name: 'BBC Player',
    short: 'BBC',
    color: '#4f92ff',
    show: 'Hey Duggee',
    next: 'Bluey',
  },
  {
    name: 'Cartoon Club',
    short: 'CC',
    color: '#f06464',
    show: 'The Amazing World',
    next: 'Adventure Time',
  },
  {
    name: 'Junior TV',
    short: 'JT',
    color: '#42c9a2',
    show: 'Mighty Express',
    next: 'Puffin Rock',
  },
]

export default function LiveTv() {
  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 pb-16 pt-8 md:px-7">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-prime">Live TV</p>
        <h1 className="mt-2 text-[26px] font-bold tracking-tight md:text-[32px]">TV Guide</h1>
        <p className="mt-1 text-[13px] text-white/50">Live channels and upcoming programmes.</p>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-white/10 bg-[#11151a]">
        <div className="no-scrollbar overflow-x-auto">
          <div className="min-w-[980px]">
            <div className="grid h-16 grid-cols-[240px_1fr] border-b border-white/10">
              <div className="flex items-center gap-2 border-r border-white/10 px-5">
                <LiveTvIcon className="h-5 w-5 text-prime" />
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/55">Channels</span>
              </div>
              <div className="relative grid grid-cols-7 items-center">
                {TIMES.map((time) => (
                  <div key={time} className="border-l border-white/10 px-4 text-[12px] font-medium text-white/45">
                    {time}
                  </div>
                ))}
                <div className="absolute bottom-0 left-[15%] top-0 w-px bg-prime">
                  <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded bg-white px-2 py-1 text-[11px] font-bold text-ink">
                    14:42
                  </span>
                </div>
              </div>
            </div>

            {CHANNELS.map((channel) => (
              <div key={channel.name} className="grid h-[128px] grid-cols-[240px_1fr] border-b border-white/10 last:border-0">
                <div className="flex items-center gap-4 border-r border-white/10 px-5">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[13px] font-black text-black"
                    style={{ backgroundColor: channel.color }}
                  >
                    {channel.short}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-white/90">{channel.name}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-prime">On now</p>
                  </div>
                </div>

                <div className="relative grid grid-cols-[1.15fr_0.85fr_1.2fr_1fr_1fr_1fr_1fr]">
                  <div className="flex items-center gap-3 border-r border-white/10 bg-white/[0.035] px-4">
                    <div
                      className="h-[82px] w-[142px] shrink-0 overflow-hidden rounded-md"
                      style={{
                        background: `linear-gradient(135deg, ${channel.color} 0%, #1a2530 55%, #071014 100%)`,
                      }}
                    >
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[24px] font-black text-white/85">{channel.short}</span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-white/90">{channel.show}</p>
                      <p className="mt-1 text-[11px] text-white/40">Live now</p>
                    </div>
                  </div>

                  <div className="flex items-center border-r border-white/10 px-4 text-[12px] font-medium text-white/55">
                    {channel.next}
                  </div>
                  <div className="flex items-center border-r border-white/10 px-4 text-[12px] text-white/35">Kids Club</div>
                  <div className="flex items-center border-r border-white/10 px-4 text-[12px] text-white/35">Mojo</div>
                  <div className="flex items-center border-r border-white/10 px-4 text-[12px] text-white/35">Bluey</div>
                  <div className="flex items-center border-r border-white/10 px-4 text-[12px] text-white/35">Go Jetters</div>
                  <div className="flex items-center px-4 text-[12px] text-white/35">More shows</div>

                  <div className="absolute bottom-0 left-[15%] top-0 w-px bg-prime/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
