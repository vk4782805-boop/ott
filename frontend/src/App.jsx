import { useEffect } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ToastProvider } from './state/ToastContext'
import { AuthProvider } from './state/AuthContext'
import { LibraryProvider } from './state/LibraryContext'
import { Layout } from './components/Layout'
import { ZineflixLogo } from './components/Logo'
import Home from './pages/Home'
import Browse from './pages/Browse'
import Sports from './pages/Sports'
import Games from './pages/Games'
import LiveTv from './pages/LiveTv'
import Wildlife from './pages/Wildlife'
import Search from './pages/Search'
import Categories from './pages/Categories'
import TitleDetailPage from './pages/TitleDetail'
import Watch from './pages/Watch'
import HomeTheatre from './pages/HomeTheatre'
import MyStuff from './pages/MyStuff'
import Profiles from './pages/Profiles'
import Account from './pages/Account'
import Auth from './pages/Auth'
import Admin from './pages/Admin'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function Shell() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}

function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <ZineflixLogo />
      <p className="mt-8 text-[64px] font-black leading-none text-white/15">404</p>
      <h1 className="mt-2 text-xl font-bold">We can&rsquo;t find that page</h1>
      <p className="mt-2 text-sm text-white/55">The link may be broken or the title may no longer be available.</p>
      <Link to="/home" className="mt-6 rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85">
        Back to home
      </Link>
    </div>
  )
}

function Providers({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <LibraryProvider>{children}</LibraryProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

export default function App() {
  return (
    <Providers>
      <ScrollToTop />
      <Routes>
        <Route element={<Shell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/movies" element={<Browse type="MOVIE" />} />
          <Route path="/tv" element={<Browse type="SERIES" />} />
          <Route path="/sports" element={<Sports />} />
          <Route path="/games" element={<Games />} />
          <Route path="/live-tv" element={<LiveTv />} />
          <Route path="/wildlife" element={<Wildlife />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/search" element={<Search />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/title/:slug" element={<TitleDetailPage />} />
          <Route path="/my-stuff" element={<MyStuff />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/account" element={<Account />} />
        </Route>
        <Route path="/watch/:slug" element={<Watch />} />
        <Route path="/home-theatre/:code" element={<HomeTheatre />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/signin" element={<Auth mode="signin" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Providers>
  )
}
