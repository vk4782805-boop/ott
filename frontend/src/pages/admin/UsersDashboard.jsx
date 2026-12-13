import { useCallback, useEffect, useMemo, useState } from 'react'
import { adminApi } from '../../lib/adminApi'
import { formatDate } from './adminUtils'
import {
  Alert,
  Badge,
  EmptyState,
  SectionCard,
  Spinner,
  UsersIcon,
  inputCls,
} from './ui'

function initials(name, email) {
  const value = name?.trim() || email?.trim() || 'User'
  return value
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function UsersDashboard({ onAuthError }) {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminApi.users()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        onAuthError?.()
        return
      }
      setError(err?.message ?? 'Could not load users.')
    } finally {
      setLoading(false)
    }
  }, [onAuthError])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return users
    return users.filter((user) =>
      [user.name, user.email, user.role, user.plan, user.id]
        .some((value) => String(value ?? '').toLowerCase().includes(term)),
    )
  }, [query, users])

  if (loading) return <Spinner label="Loading users…" />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-prime">Accounts</p>
          <h1 className="mt-1 text-[24px] font-bold tracking-tight md:text-[28px]">User dashboard</h1>
          <p className="mt-1 text-[12.5px] text-white/45">
            View every registered account and its profiles.
          </p>
        </div>
        <Badge tone="prime">{users.length} total users</Badge>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <SectionCard
        title="Registered users"
        description="Account details are read-only and passwords are never shown."
        icon={<UsersIcon />}
      >
        <div className="border-b border-white/5 px-4 py-3 md:px-5">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, role, plan or user ID"
            aria-label="Search users"
            className={inputCls}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={users.length ? 'No matching users' : 'No registered users'}
            message={users.length ? 'Try a different search.' : 'New accounts will appear here.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.14em] text-white/35">
                  <th className="px-4 py-3 font-semibold md:px-5">User</th>
                  <th className="px-3 py-3 font-semibold">Role / plan</th>
                  <th className="px-3 py-3 font-semibold">Profiles</th>
                  <th className="px-3 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold md:px-5">User ID</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.025]">
                    <td className="px-4 py-3 md:px-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-prime/15 text-[11px] font-bold text-prime">
                          {initials(user.name, user.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-semibold text-white/85">{user.name || 'Unnamed user'}</p>
                          <p className="truncate text-[11px] text-white/40">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={user.role === 'ADMIN' ? 'prime' : 'neutral'}>{user.role || 'USER'}</Badge>
                        <Badge tone="neutral">{user.plan || 'ZINEFLIX'}</Badge>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-[12px] font-medium text-white/70">{user.profiles?.length ?? 0} profiles</p>
                      <p className="mt-0.5 max-w-[240px] truncate text-[10.5px] text-white/35">
                        {user.profiles?.map((profile) => profile.name).filter(Boolean).join(', ') || 'No profiles'}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-[11.5px] text-white/55">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3 font-mono text-[10.5px] text-white/35 md:px-5">{user.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}
