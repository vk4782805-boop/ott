import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { getAdminToken } from '../lib/adminApi'
import { Avatar } from './Avatar'
import { ZineflixLogo } from './Logo'
import {
  BookmarkIcon,
  CategoriesIcon,
  ChevronDownIcon,
  CloseIcon,
  FilmIcon,
  GamepadIcon,
  HomeIcon,
  LiveTvIcon,
  LogoutIcon,
  MenuIcon,
  SearchIcon,
  TvIcon,
  TrophyIcon,
  WildlifeIcon,
} from './icons'

const NAV = [
  { to: '/home', label: 'Home', icon: HomeIcon },
  { to: '/movies', label: 'Movies', icon: FilmIcon },
  { to: '/tv', label: 'TV shows', icon: TvIcon },
  { to: '/sports', label: 'Sports', icon: TrophyIcon },
  { to: '/games', label: 'Games', icon: GamepadIcon },
  { to: '/live-tv', label: 'Live TV', icon: LiveTvIcon },
  { to: '/wildlife', label: 'Wildlife', icon: WildlifeIcon },
  { to: '/categories', label: 'Categories', icon: CategoriesIcon },
  { to: '/my-stuff', label: 'My Stuff', icon: BookmarkIcon },
]

const POPULAR_LANGUAGES = [
  { code: 'EN', name: 'English' },
  { code: 'HI', name: 'Hindi' },
  { code: 'TA', name: 'Tamil' },
  { code: 'TE', name: 'Telugu' },
  { code: 'KN', name: 'Kannada' },
  { code: 'ML', name: 'Malayalam' },
  { code: 'MR', name: 'Marathi' },
  { code: 'BN', name: 'Bengali' },
]

function navClass(active) {
  return `group relative flex w-full flex-col items-center gap-1.5 rounded-lg px-1 py-3 text-[10px] font-medium transition ${
    active ? 'text-white' : 'text-white/55 hover:text-white'
  }`
}

function ProfileMenu() {
  const { user, profile, profiles, setActiveProfile, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onClick(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    if (!confirmLogout) return
    function onKeyDown(event) {
      if (event.key === 'Escape') setConfirmLogout(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [confirmLogout])

  if (!user || !profile) {
    return (
      <Link
        to="/signin"
        className="rounded-md border border-white/25 px-3.5 py-1.5 text-sm font-medium text-white transition hover:border-white hover:bg-white/10"
      >
        Sign in
      </Link>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full p-0.5 transition hover:bg-white/10"
        aria-label="Profile menu"
      >
        <Avatar index={Number(profile.avatar) || 0} size={32} />
        <ChevronDownIcon className={`h-4 w-4 text-white/60 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-panel/98 p-2 shadow-2xl backdrop-blur">
          <p className="px-3 pb-2 pt-1 text-[11px] uppercase tracking-[0.18em] text-white/40">Switch profile</p>
          {profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setActiveProfile(p.id)
                setOpen(false)
                navigate('/home')
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-white/10 ${
                p.id === profile.id ? 'bg-white/5 text-white' : 'text-white/80'
              }`}
            >
              <Avatar index={Number(p.avatar) || 0} size={30} />
              <span className="flex-1 truncate">{p.name}</span>
              {p.kids && <span className="rounded bg-prime/20 px-1.5 py-0.5 text-[10px] text-prime">Kids</span>}
              {p.id === profile.id && <span className="h-1.5 w-1.5 rounded-full bg-prime" />}
            </button>
          ))}
          <div className="my-2 h-px bg-white/10" />
          <Link
            to="/profiles"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            Manage profiles
          </Link>
          <Link
            to="/account"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            Account
          </Link>
          <button
            onClick={() => {
              setOpen(false)
              setConfirmLogout(true)
            }}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm text-white/80 transition hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
      )}

      {confirmLogout &&
        createPortal(
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmLogout(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="relative w-full max-w-[460px] rounded-2xl border border-white/10 bg-[#171717] px-6 py-7 text-center shadow-2xl md:px-9 md:py-9"
          >
            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-1.5 text-white/45 transition hover:bg-white/10 hover:text-white"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-pink-400/30 bg-pink-500/15 text-pink-400">
              <LogoutIcon className="h-7 w-7" />
            </div>
            <h2 id="logout-title" className="mt-5 text-[20px] font-bold text-white">
              Are you sure you want to log out?
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-white/50">
              You will need to sign in again to watch your favourites.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="flex-1 rounded-md bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  logout()
                  setConfirmLogout(false)
                  navigate('/home')
                }}
                className="flex-1 rounded-md bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  )
}

function LanguageButton() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(POPULAR_LANGUAGES[0])
  const ref = useRef(null)

  useEffect(() => {
    function onClick(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:border-white/25 hover:bg-white/10"
      >
        {selected.code}
        <ChevronDownIcon className={`h-3.5 w-3.5 text-white/60 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(440px,calc(100vw-32px))] rounded-xl border border-white/10 bg-[#171717]/98 p-4 shadow-2xl backdrop-blur">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Popular languages</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
            {POPULAR_LANGUAGES.map((language) => (
              <button
                key={language.code}
                type="button"
                onClick={() => {
                  setSelected(language)
                  setOpen(false)
                }}
                className={`rounded-md px-2 py-2 text-left text-[12px] font-medium transition hover:bg-white/10 ${
                  selected.code === language.code ? 'text-prime' : 'text-white/80'
                }`}
              >
                {language.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function Layout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const isAdmin = Boolean(getAdminToken())
  const [query, setQuery] = useState('')
  const [drawer, setDrawer] = useState(false)

  // Sports, Live TV and Wildlife are normal-profile only sections; hide them on kids profiles.
  const navItems = profile?.kids
    ? NAV.filter((item) => !['/sports', '/live-tv', '/wildlife'].includes(item.to))
    : NAV

  useEffect(() => {
    if (location.pathname === '/search') {
      const q = new URLSearchParams(location.search).get('q') ?? ''
      setQuery(q)
    }
  }, [location])

  useEffect(() => {
    setDrawer(false)
  }, [location.pathname])

  function submit(event) {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
    setDrawer(false)
  }

  return (
    <div className="flex min-h-screen bg-ink">
      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col items-center border-r border-white/5 bg-[#0b0b0d] py-5 md:flex">
        <Link to="/home" className="mb-7 px-1" aria-label="Zineflix home">
          <ZineflixLogo compact />
        </Link>
        <nav className="flex w-full flex-col items-center gap-1 px-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/home'} className={({ isActive }) => navClass(isActive)}>
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute left-[-8px] top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-prime" />}
                  <Icon className={`h-[22px] w-[22px] ${isActive ? 'text-prime' : ''}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 md:pl-[84px]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-white/[0.03] bg-ink/35 px-4 backdrop-blur-md md:h-[76px] md:px-7">
          <button
            onClick={() => setDrawer(true)}
            className="rounded-md p-2 text-white/80 hover:bg-white/10 md:hidden"
            aria-label="Open menu"
          >
            <MenuIcon />
          </button>
          <Link to="/home" className="md:hidden">
            <ZineflixLogo />
          </Link>

          <nav className="hidden items-center gap-5 text-[13.5px] text-white/100 lg:flex">
            {navItems.slice(1).map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1.5 transition hover:bg-white hover:text-black ${
                    isActive ? 'font-semibold text-white' : ''
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <Link to="/profiles" className="rounded-md px-2.5 py-1.5 transition hover:bg-white hover:text-black">
              Who's watching
            </Link>
          </nav>

          <form onSubmit={submit} className="ml-auto flex items-center">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 transition focus-within:border-prime/60 focus-within:bg-white/10">
              <SearchIcon className="h-4 w-4 shrink-0 text-white/50" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search titles"
                className="w-28 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none sm:w-44 lg:w-60"
              />
            </div>
          </form>

          <div className="flex items-center gap-3">
            <div className="hidden lg:block">
              <LanguageButton />
            </div>
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-white/25 hover:text-white sm:block"
              >
                Admin panel
              </Link>
            )}
            {!isAdmin && <ProfileMenu />}
          </div>
        </header>

        <main>{children}</main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-panel p-5">
            <div className="mb-8 flex items-center justify-between">
              <ZineflixLogo />
              <button onClick={() => setDrawer(false)} className="rounded-md p-1.5 text-white/70 hover:bg-white/10" aria-label="Close menu">
                <CloseIcon />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {navItems.concat([{ to: '/profiles', label: 'Profiles', icon: ChevronDownIcon }]).map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/home'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                      isActive ? 'bg-white/10 text-white' : 'text-white/70'
                    }`
                  }
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </NavLink>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="mt-2 flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                  Admin panel
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}
    </div>
  )
}
