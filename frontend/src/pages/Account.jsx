import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { Avatar } from '../components/Avatar'
import { Spinner } from '../components/Feedback'
import {
  BackIcon,
  ChevronRightIcon,
  HomeIcon,
  SettingsIcon,
  TvIcon,
} from '../components/icons'

const MENU = [
  { id: 'overview', label: 'Overview', icon: HomeIcon },
  { id: 'membership', label: 'Membership', icon: CreditCardIcon },
  { id: 'security', label: 'Security', icon: ShieldIcon },
  { id: 'devices', label: 'Devices', icon: DevicesIcon },
  { id: 'profiles', label: 'Profiles', icon: ProfileIcon },
]

const QUICK_LINKS = [
  { label: 'Change plan', icon: PlanIcon },
  { label: 'Manage payment method', icon: CreditCardIcon },
  { label: 'Manage access and devices', icon: DevicesIcon },
  { label: 'Update password', icon: PasswordIcon },
]

function CreditCardIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M7 15h4" />
    </svg>
  )
}

function ShieldIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.2c0 4.7 3 8.2 7.5 9.8 4.5-1.6 7.5-5.1 7.5-9.8V6L12 3Z" />
      <path d="m8.8 12 2.1 2.1 4.4-4.5" />
    </svg>
  )
}

function DevicesIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="13" height="10" rx="1.5" />
      <path d="M7 18h5M9.5 14v4M17 10h4v9h-5" />
    </svg>
  )
}

function ProfileIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2.5" />
      <path d="M5.8 17c.7-2.2 2-3.3 3.2-3.3s2.5 1.1 3.2 3.3M15 9h3M15 13h3" />
    </svg>
  )
}

function PlanIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="12" height="10" rx="1.5" />
      <path d="M7 18h9a3 3 0 0 0 3-3v-5M7 8h4" />
    </svg>
  )
}

function PasswordIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
    </svg>
  )
}

function maskEmail(email) {
  const [name, domain] = email.split('@')
  if (!name || !domain) return email
  const visible = name.slice(0, Math.min(2, name.length))
  return `${visible}${'*'.repeat(Math.max(3, name.length - visible.length))}@${domain}`
}

export default function Account() {
  const { user, profile, profiles, setActiveProfile, loading } = useAuth()
  const [activeMenu, setActiveMenu] = useState('overview')
  const scrollPosition = useRef(null)

  useEffect(() => {
    if (!loading) return
    function captureScroll() {
      scrollPosition.current = window.scrollY
    }
    captureScroll()
    window.addEventListener('scroll', captureScroll, { passive: true })
    return () => window.removeEventListener('scroll', captureScroll)
  }, [loading])

  useLayoutEffect(() => {
    if (loading || scrollPosition.current === null) return
    const position = scrollPosition.current
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: position, behavior: 'instant' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [loading])

  if (loading) {
    return <Spinner label="Loading account" />
  }

  if (!user) {
    return (
      <div
        className="account-dashboard min-h-[calc(100vh-76px)] px-4 py-16 text-center"
        style={{ backgroundColor: '#f6f6f6', color: '#171717' }}
      >
        <h1 className="text-[26px] font-bold">Account</h1>
        <p className="mt-2 text-[13px] text-black/75">Sign in to view your account details.</p>
        <Link
          to="/signin"
          className="mt-6 inline-flex rounded-md bg-[#171717] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    )
  }

  const plan = user.plan === 'ZINEFLIX' ? 'ZINEFLIX plan' : 'Basic plan'

  return (
    <div
      className="account-dashboard min-h-[calc(100vh-76px)] px-4 py-8 md:px-7 md:py-10"
      style={{ backgroundColor: '#f6f6f6', color: '#171717' }}
    >
      <div className="mx-auto max-w-[1120px]">
        <Link
          to="/home"
          className="inline-flex items-center gap-2 text-[12px] font-semibold text-black/85 transition hover:text-black"
        >
          <BackIcon className="h-4 w-4" />
          Back to Zineflix
        </Link>

        <div className="account-layout mt-7">
          <aside>
            <h1 className="text-[34px] font-bold tracking-tight">Account</h1>
            <p className="mt-1 text-[13px] text-black/75">Membership details</p>

            <nav className="mt-7 space-y-1">
              {MENU.map(({ id, label, icon: Icon, to }) => {
                const content = (
                  <>
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                  </>
                )

                return to ? (
                  <Link
                    key={label}
                    to={to}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-black/85 transition hover:bg-black/5 hover:text-black"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveMenu(id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold ${
                      activeMenu === id ? 'bg-black/[0.06] text-black' : 'text-black/85'
                    }`}
                  >
                    {content}
                  </button>
                )
              })}
            </nav>
          </aside>

          <main>
            {activeMenu === 'membership' ? (
              <div>
                <h2 className="text-[15px] font-bold">Plan Details</h2>
                <section className="mt-3 overflow-hidden rounded-xl border border-black/10 bg-white">
                  <div className="h-1 bg-gradient-to-r from-orange-500 via-orange-400 to-orange-600" />
                  <div className="p-5">
                    <p className="text-[16px] font-bold">Basic plan</p>
                    <p className="mt-1 text-[13px] text-black/75">720p video resolution, ad-free watching and more.</p>
                  </div>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between border-t border-black/10 px-5 py-4 text-left text-[13px] font-semibold transition hover:bg-black/[0.025]"
                  >
                    Change plan
                    <ChevronRightIcon className="h-4 w-4 text-black/55" />
                  </button>
                </section>

                <h2 className="mt-7 text-[15px] font-bold">Payment info</h2>
                <section className="mt-3 overflow-hidden rounded-xl border border-black/10 bg-white">
                  <div className="p-5">
                    <p className="text-[15px] font-bold">Next payment</p>
                    <p className="mt-1 text-[13px] text-black/75">21 December 2026</p>
                    <p className="mt-3 flex items-center gap-2 text-[12px] font-medium text-black/65">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#efe8ff] text-[#6f42d8]">
                        <SettingsIcon className="h-3 w-3" />
                      </span>
                      {maskEmail(user.email)}
                    </p>
                  </div>
                  {['Manage payment method', 'Redeem gift or promo code', 'View payment history'].map((label, index) => (
                    <button
                      key={label}
                      type="button"
                      className={`flex w-full items-center justify-between px-5 py-4 text-left text-[13px] font-semibold transition hover:bg-black/[0.025] ${
                        index === 0 ? 'border-t' : 'border-t'
                      } border-black/10`}
                    >
                      {label}
                      <ChevronRightIcon className="h-4 w-4 text-black/55" />
                    </button>
                  ))}
                </section>

                <button
                  type="button"
                  className="mt-6 w-full rounded-lg border border-black/10 bg-white px-5 py-3 text-[13px] font-semibold text-[#ef1b2d] transition hover:bg-black/[0.025]"
                >
                  Cancel Membership
                </button>
              </div>
            ) : activeMenu === 'security' ? (
              <div>
                <h2 className="text-[28px] font-bold tracking-tight">Security</h2>
                <p className="mt-1 text-[13px] text-black/75">Account details</p>

                <section className="mt-5 overflow-hidden rounded-xl border border-black/10 bg-white">
                  <button
                    type="button"
                    className="flex w-full items-center gap-4 px-5 py-5 text-left transition hover:bg-black/[0.025]"
                  >
                    <PasswordIcon className="h-5 w-5 text-black/65" />
                    <span className="flex-1 text-[14px] font-semibold">Password</span>
                    <ChevronRightIcon className="h-4 w-4 text-black/55" />
                  </button>

                  <button
                    type="button"
                    className="flex w-full items-center gap-4 border-t border-black/10 px-5 py-5 text-left transition hover:bg-black/[0.025]"
                  >
                    <span className="flex h-5 w-5 items-center justify-center text-black/65">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m4 7 8 6 8-6" />
                      </svg>
                    </span>
                    <span className="flex-1">
                      <span className="block text-[14px] font-semibold">Email</span>
                      <span className="mt-1 block text-[12px] text-black/75">{user.email}</span>
                      <span className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#168a56]">
                        <span>✓</span> Verified
                      </span>
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-black/55" />
                  </button>

                  <button
                    type="button"
                    className="flex w-full items-center gap-4 border-t border-black/10 px-5 py-5 text-left transition hover:bg-black/[0.025]"
                  >
                    <span className="flex h-5 w-5 items-center justify-center text-black/65">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <rect x="7" y="2.5" width="10" height="19" rx="2" />
                        <path d="M10 5h4M11.5 18.5h1" />
                      </svg>
                    </span>
                    <span className="flex-1">
                      <span className="block text-[14px] font-semibold">Mobile phone</span>
                      <span className="mt-1 block text-[12px] text-black/75">07XXXXXX102</span>
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-black/55" />
                  </button>
                </section>

                <button
                  type="button"
                  className="mt-6 w-full rounded-lg border border-black/10 bg-white px-5 py-3 text-[13px] font-semibold text-[#7d1028] transition hover:bg-black/[0.025]"
                >
                  Delete Account
                </button>
              </div>
            ) : activeMenu === 'devices' ? (
              <div>
                <h2 className="text-[28px] font-bold tracking-tight">Devices</h2>
                <p className="mt-1 text-[13px] text-black/75">Account access</p>

                <section className="mt-5 rounded-xl border border-black/10 bg-white">
                  <button
                    type="button"
                    className="flex w-full items-center gap-4 px-5 py-5 text-left transition hover:bg-black/[0.025]"
                  >
                    <DevicesIcon className="h-5 w-5 text-black/65" />
                    <span className="flex-1">
                      <span className="block text-[14px] font-semibold">Access and devices</span>
                      <span className="mt-1 block text-[12px] text-black/75">Manage signed-in devices</span>
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-black/55" />
                  </button>
                </section>
              </div>
            ) : activeMenu === 'profiles' ? (
              <div className="mx-auto max-w-[720px]">
                <h2 className="text-[15px] font-bold">Profile settings</h2>
                <section className="mt-3 rounded-xl border border-black/10 bg-white p-5">
                  {profiles.map((item) => {
                    const active = profile?.id === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveProfile(item.id)}
                        className="flex w-full items-center gap-3 border-b border-black/10 px-2 py-3 text-left transition last:border-0 hover:bg-black/[0.025]"
                      >
                        <Avatar index={Number(item.avatar) || 0} size={44} />
                        <span className="flex-1 text-[13px] font-semibold">{item.name}</span>
                        {item.kids && (
                          <span className="rounded bg-[#ef2b68] px-2 py-1 text-[10px] font-bold text-white">Kids</span>
                        )}
                        {active && (
                          <span className="rounded bg-[#d9f2ff] px-2 py-1 text-[10px] font-semibold text-[#087ca8]">
                            Now watching
                          </span>
                        )}
                        <ChevronRightIcon className="h-4 w-4 text-black/55" />
                      </button>
                    )
                  })}

                  {profiles.length < 4 && (
                    <Link
                      to="/profiles"
                      className="mt-4 flex w-full items-center justify-center rounded-md border border-black/20 px-4 py-2.5 text-[13px] font-semibold transition hover:bg-black/[0.025]"
                    >
                      Add Profile
                    </Link>
                  )}
                  <p className="mt-3 text-center text-[11px] text-black/45">
                    Add up to 4 profiles for anyone who lives with you.
                  </p>
                </section>
              </div>
            ) : (
              <>
                <section className="rounded-xl border border-black/10 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-6">
                  <div className="inline-flex rounded-full bg-gradient-to-r from-[#5c35d9] to-[#8b55f2] px-4 py-2 text-[11px] font-semibold text-white">
                    Member since June 2026
                  </div>

                  <div className="mt-5 rounded-lg border border-black/10 bg-[#fafafa] p-5">
                    <p className="text-[16px] font-bold">{plan}</p>
                    <p className="mt-1 text-[13px] text-black/75">Next payment: 21 December 2026</p>
                    <p className="mt-3 flex items-center gap-2 text-[12px] font-medium text-black/65">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#efe8ff] text-[#6f42d8]">
                        <SettingsIcon className="h-3 w-3" />
                      </span>
                      {maskEmail(user.email)}
                    </p>

                    <div className="mt-5 border-t border-black/10 pt-4">
                      <button
                        type="button"
                        onClick={() => setActiveMenu('membership')}
                        className="flex w-full items-center justify-between text-[13px] font-semibold text-black transition"
                      >
                        Manage membership
                        <ChevronRightIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </section>

                <section className="mt-7">
                  <h2 className="text-[15px] font-bold">Quick links</h2>
                  <div className="mt-3 overflow-hidden rounded-xl border border-black/10 bg-white">
                    {QUICK_LINKS.map(({ label, icon: Icon }, index) => (
                      <button
                        key={label}
                        type="button"
                        className={`flex w-full items-center gap-3 px-5 py-4 text-left text-[13px] font-semibold transition hover:bg-black/[0.025] ${
                          index < QUICK_LINKS.length - 1 ? 'border-b border-black/10' : ''
                        }`}
                      >
                        <Icon className="h-5 w-5 text-black/65" />
                        <span className="flex-1">{label}</span>
                        <ChevronRightIcon className="h-4 w-4 text-black/55" />
                      </button>
                    ))}
                  </div>
                </section>

                <div className="mt-5 flex items-center gap-2 text-[12px] text-black/65">
                  <TvIcon className="h-4 w-4" />
                  {profiles.length} profile{profiles.length === 1 ? '' : 's'} · Active profile: {profile?.name ?? 'None'}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
