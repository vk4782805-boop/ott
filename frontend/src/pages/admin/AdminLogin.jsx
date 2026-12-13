import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ZineflixLogo } from '../../components/Logo'
import { adminApi, setAdminSession, setAdminToken } from '../../lib/adminApi'
import { Alert, Button, Field, inputCls } from './ui'

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('admin@gmail.com')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your admin email and password.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const session = await adminApi.login(email.trim(), password)
      setAdminToken(session.token)
      setAdminSession({ email: session.email, name: session.name })
      onSuccess?.(session)
    } catch (err) {
      setError(err?.message ?? 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-10">
      <div className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-prime/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[380px] w-[380px] rounded-full bg-sky-500/10 blur-[120px]" />

      <div className="relative w-full max-w-[390px]">
        <div className="mb-6 text-center">
          <ZineflixLogo />
          <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-prime">Content Studio</p>
          <h1 className="mt-1.5 text-[23px] font-bold tracking-tight text-white">Sign in to manage content</h1>
          <p className="mt-1 text-[12px] text-white/40">This area is restricted to administrators.</p>
        </div>

        <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-panel p-5 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
          <Field label="Email" required>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputCls}
              placeholder="admin@gmail.com"
              autoComplete="username"
              autoFocus
            />
          </Field>

          <div className="mt-3">
            <Field label="Password" required>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${inputCls} pr-16`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((current) => !current)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-white/40 transition hover:text-white"
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
            </Field>
          </div>

          {error && (
            <div className="mt-3">
              <Alert tone="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="mt-4 w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>

        </form>

        <p className="mt-5 text-center text-[11px] text-white/25">
          <Link to="/home" className="transition hover:text-white/60">
            ← Back to Zineflix
          </Link>
        </p>
      </div>
    </div>
  )
}
