import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { Artwork } from '../components/Artwork'
import { AUTH_IMAGE } from '../lib/images'
import { ZineflixLogo } from '../components/Logo'
import { CheckIcon } from '../components/icons'

export default function Auth({ mode }) {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/home'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/home" replace />

  async function submit(event) {
    event.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.')
      return
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Tell us your name so we can set up your account.')
      return
    }
    if (mode === 'signup' && !confirmPassword) {
      setError('Confirm your password to continue.')
      return
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signin') {
        await login(email.trim(), password)
      } else {
        await register({ name: name.trim(), email: email.trim(), password })
      }
      navigate(from === '/signin' || from === '/signup' ? '/home' : from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  const isSignIn = mode === 'signin'

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <Artwork
          src={AUTH_IMAGE}
          alt=""
          eager
          from="#2a1208"
          to="#140b12"
          motif="rings"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <ZineflixLogo />
          <div className="max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-prime">Membership</p>
            <h1 className="mt-3 font-display text-[42px] font-black uppercase leading-[0.95] tracking-tight">
              Endless entertainment, one membership
            </h1>
            <ul className="mt-7 space-y-3 text-[13.5px] text-white/70">
              {[
                'Zineflix Originals, films and live sport',
                'Watch on TV, phone, tablet or laptop',
                'Up to 4 profiles with personal watchlists',
                'Download and watch offline',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-prime/15 text-prime">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[11px] text-white/35">
            Demo experience · fictional catalogue · built with React, Spring Boot and MongoDB
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-ink px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/home">
              <ZineflixLogo />
            </Link>
          </div>

          <h2 className="text-[26px] font-bold tracking-tight">{isSignIn ? 'Sign in' : 'Create your account'}</h2>
          <p className="mt-1.5 text-[13px] text-white/50">
            {isSignIn ? 'Welcome back. Pick up where you left off.' : 'Start your Zineflix membership — it only takes a minute.'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isSignIn && (
              <div>
                <label htmlFor="name" className="text-[12px] uppercase tracking-[0.16em] text-white/40">
                  Your name
                </label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="text-[12px] uppercase tracking-[0.16em] text-white/40">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[12px] uppercase tracking-[0.16em] text-white/40">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="text-[11.5px] text-white/45 hover:text-white"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
              />
            </div>

            {!isSignIn && (
              <div>
                <label htmlFor="confirm-password" className="text-[12px] uppercase tracking-[0.16em] text-white/40">
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p className="rounded-md border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-[12.5px] text-red-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-prime px-4 py-3 text-sm font-bold text-ink transition hover:bg-prime/85 disabled:opacity-60"
            >
              {busy ? 'Please wait…' : isSignIn ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {isSignIn && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[12px] text-white/55">
              <p>
                <span className="font-medium text-white/75">Demo account</span>:
                <br />
                demo@zineflix.test · demo1234
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail('demo@zineflix.test')
                  setPassword('demo1234')
                }}
                className="shrink-0 rounded border border-white/15 px-2.5 py-1.5 font-semibold text-white/75 transition hover:border-white/40 hover:text-white"
              >
                Auto-fill
              </button>
            </div>
          )}

          <p className="mt-6 text-center text-[13px] text-white/50">
            {isSignIn ? 'New to Zineflix? ' : 'Already have an account? '}
            <Link to={isSignIn ? '/signup' : '/signin'} className="font-semibold text-prime hover:underline">
              {isSignIn ? 'Create an account' : 'Sign in'}
            </Link>
          </p>

          <p className="mt-8 text-center text-[11px] leading-relaxed text-white/30">
            By continuing you agree to the demo terms. No real payments are processed and all titles are fictional.
          </p>
        </div>
      </div>
    </div>
  )
}
