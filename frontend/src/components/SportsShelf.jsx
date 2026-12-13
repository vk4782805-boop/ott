import { Link } from 'react-router-dom'
import { titleBackdrop } from '../lib/images'
import { Artwork } from './Artwork'
import { ChevronRightIcon } from './icons'

export function SportsShelf({ items }) {
  if (items.length === 0) return null

  return (
    <section className="mt-7">
      <div className="mb-2 flex items-end justify-between px-4 md:px-7">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-white/90 md:text-[17px]">Popular sports</h2>
          <p className="mt-0.5 text-[11.5px] text-white/40">Big matches, comeback stories and sports drama.</p>
        </div>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 md:px-7">
        {items.map((title) => (
          <Link
            key={title.id}
            to={`/title/${title.slug}`}
            className="group relative h-[150px] w-[270px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 transition duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:shadow-lg hover:shadow-black/40 sm:w-[290px]"
          >
            <Artwork
              src={titleBackdrop(title, 700, 400)}
              alt=""
              from={title.backdropFrom ?? title.posterFrom}
              to={title.backdropTo ?? title.posterTo}
              motif={title.motif}
              className="h-full w-full rounded-none border-0"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[25px] font-bold leading-tight tracking-tight text-white drop-shadow-lg">
                  {title.name}
                </p>
                <p className="mt-1.5 flex items-center gap-1 text-[12px] font-medium text-white/75">
                  {title.genres.join(' · ')}
                  <ChevronRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </p>
              </div>
            </Artwork>
          </Link>
        ))}
      </div>
    </section>
  )
}
