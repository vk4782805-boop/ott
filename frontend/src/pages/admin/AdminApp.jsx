import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ZineflixLogo } from '../../components/Logo'
import { CloseIcon, LogoutIcon, MenuIcon } from '../../components/icons'
import {
  getAdminSession,
  getAdminToken,
  setAdminSession,
  setAdminToken,
} from '../../lib/adminApi'
import AdminLogin from './AdminLogin'
import ContentForm from './ContentForm'
import ContentList from './ContentList'
import Dashboard from './Dashboard'
import UsersDashboard from './UsersDashboard'
import {
  Alert,
  cx,
  DashboardIcon,
  LibraryIcon,
  UploadIcon,
  UsersIcon,
} from './ui'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/admin/content', label: 'Content library', icon: LibraryIcon, match: (path) => path === '/admin/content' || (path.startsWith('/admin/content/') && !path.endsWith('/new') && !path.endsWith('/edit')) },
  { to: '/admin/content/new', label: 'Add new content', icon: UploadIcon, match: (path) => path === '/admin/content/new' },
  { to: '/admin/users', label: 'Users', icon: UsersIcon, match: (path) => path === '/admin/users' },
]

export default function AdminApp() {
  const location = useLocation()
  const navigate = useNavigate()
  const [session, setSession] = useState(() => getAdminSession())
  const [authed, setAuthed] = useState(() => Boolean(getAdminToken()))
  const [navOpen, setNavOpen] = useState(false)
  const [notice, setNotice] = useState(null)

  const logout = useCallback(() => {
    setAdminToken(null)
    setAdminSession(null)
    setSession(null)
    setAuthed(false)
    setNavOpen(false)
    navigate('/admin', { replace: true })
  }, [navigate])

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(null), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!authed) {
    return (
      <AdminLogin
        onSuccess={(nextSession) => {
          setSession(nextSession ?? getAdminSession())
          setAuthed(true)
        }}
      />
    )
  }

  const editingRoute = /^\/admin\/content\/[^/]+\/edit$/.test(location.pathname)
  const initials = (session?.name || session?.email || 'A')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-ink text-white">
      {navOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-white/8 bg-[#0e0e11] transition-transform duration-200 lg:translate-x-0',
          navOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-4 py-4">
          <div className="flex items-center gap-2">
            <ZineflixLogo />
            <span className="rounded border border-prime/40 bg-prime/10 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.18em] text-prime">
              Studio
            </span>
          </div>
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            className="rounded p-1 text-white/40 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
          <p className="px-2 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/25">Manage</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = item.end
              ? location.pathname === item.to
              : item.match
                ? item.match(location.pathname)
                : location.pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cx(
                  'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition',
                  active ? 'bg-prime/15 text-prime' : 'text-white/55 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            )
          })}

          <p className="px-2 pb-1.5 pt-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/25">Shortcuts</p>
          <Link
            to="/admin/content?status=DRAFT"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-white/55 transition hover:bg-white/5 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Drafts
          </Link>
          <Link
            to="/admin/content?status=SCHEDULED"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-white/55 transition hover:bg-white/5 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Scheduled
          </Link>
          <Link
            to="/home"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-white/55 transition hover:bg-white/5 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white/35" /> View public site
          </Link>
        </nav>

        <div className="border-t border-white/8 p-3">
          <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.03] px-2.5 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-prime/20 text-[11px] font-bold text-prime">
              {initials || 'A'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold text-white/80">{session?.name || 'Administrator'}</p>
              <p className="truncate text-[10px] text-white/35">{session?.email || 'admin'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold text-white/45 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogoutIcon className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-white/8 bg-ink/95 backdrop-blur">
          <div className="mx-auto flex min-h-[72px] max-w-[1500px] items-center gap-3 px-3 py-4 md:px-6 md:py-5">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="rounded-md border border-white/10 p-1.5 text-white/60 hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <MenuIcon className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/30">Admin console</p>
              <p className="truncate text-[14px] font-semibold text-white/75">
                {editingRoute ? 'Editing content' : location.pathname === '/admin' ? 'Dashboard' : location.pathname.startsWith('/admin/content') ? 'Content management' : 'Studio'}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-[11px] font-medium text-prime">
                {session?.email || 'admin@gmail.com'}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-red-400/40 hover:text-red-300"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-3 py-4 md:px-6 md:py-5">
          {notice && (
            <div className="mb-4">
              <Alert tone="success" onDismiss={() => setNotice(null)}>{notice}</Alert>
            </div>
          )}

          <Routes>
            <Route index element={<Dashboard onAuthError={logout} />} />
            <Route path="content" element={<ContentList onAuthError={logout} notify={setNotice} />} />
            <Route path="content/new" element={<ContentForm onAuthError={logout} notify={setNotice} />} />
            <Route path="content/:id/edit" element={<ContentForm onAuthError={logout} notify={setNotice} />} />
            <Route path="users" element={<UsersDashboard onAuthError={logout} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
