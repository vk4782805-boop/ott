import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { useToast } from '../state/ToastContext'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/Feedback'
import { CheckIcon, CloseIcon, PencilIcon, PlusIcon, TrashIcon } from '../components/icons'

const AVATAR_COUNT = 6

export default function Profiles() {
  const { user, profile, profiles, setActiveProfile, addProfile, updateProfile, deleteProfile } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [editor, setEditor] = useState(null)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('0')
  const [kids, setKids] = useState(false)
  const [busy, setBusy] = useState(false)

  function openNew() {
    if (profiles.length >= 4) {
      push('You can have up to 4 profiles', 'info')
      return
    }
    setEditor({ mode: 'new' })
    setName('')
    setAvatar(String(profiles.length % AVATAR_COUNT))
    setKids(false)
  }

  function openEdit(target) {
    setEditor({ mode: 'edit', profile: target })
    setName(target.name)
    setAvatar(target.avatar)
    setKids(target.kids)
  }

  function close() {
    setEditor(null)
    setBusy(false)
  }

  async function submit(event) {
    event.preventDefault()
    if (!editor) return
    const trimmed = name.trim()
    if (!trimmed) {
      push('Give your profile a name', 'error')
      return
    }
    setBusy(true)
    try {
      if (editor.mode === 'new') {
        const created = await addProfile({ name: trimmed, avatar, kids })
        setActiveProfile(created.id)
        push(`Profile “${created.name}” created`, 'success')
      } else {
        await updateProfile(editor.profile.id, { name: trimmed, avatar, kids })
        push('Profile updated', 'success')
      }
      close()
    } catch (error) {
      push(error instanceof Error ? error.message : 'Could not save profile', 'error')
      setBusy(false)
    }
  }

  async function remove(target) {
    if (profiles.length <= 1) {
      push('Keep at least one profile', 'info')
      return
    }
    setBusy(true)
    try {
      await deleteProfile(target.id)
      push('Profile deleted', 'success')
      close()
    } catch (error) {
      push(error instanceof Error ? error.message : 'Could not delete profile', 'error')
      setBusy(false)
    }
  }

  if (!user) {
    return (
      <EmptyState
        title="Who's watching?"
        body="Sign in to choose a profile or manage the people who share your Zineflix account."
        action={
          <Link to="/signin" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85">
            Sign in
          </Link>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-12 md:px-8">
      <h1 className="text-center text-[28px] font-bold tracking-tight md:text-[38px]">Who&rsquo;s watching?</h1>
      <p className="mt-2 text-center text-[13.5px] text-white/50">
        Profiles keep watchlists and recommendations personal. You have {profiles.length} of 4.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
        {profiles.map((item) => {
          const active = profile?.id === item.id
          return (
            <div key={item.id} className="group/card flex flex-col items-center">
              <button
                onClick={() => {
                  setActiveProfile(item.id)
                  navigate('/home')
                }}
                className="relative flex flex-col items-center rounded-xl p-2 transition focus:outline-none"
              >
                <span
                  className={`rounded-full p-1 transition ${
                    active ? 'ring-2 ring-prime ring-offset-2 ring-offset-ink' : 'ring-2 ring-transparent group-hover/card:ring-white/30 group-hover/card:ring-offset-2 group-hover/card:ring-offset-ink'
                  }`}
                >
                  <Avatar index={Number(item.avatar) || 0} size={104} />
                </span>
                <span className={`mt-3 max-w-[130px] truncate text-[14px] ${active ? 'font-semibold text-white' : 'text-white/70'}`}>
                  {item.name}
                </span>
                {item.kids && (
                  <span className="mt-1 rounded bg-prime/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-prime">
                    Kids
                  </span>
                )}
              </button>
              <button
                onClick={() => openEdit(item)}
                className="mt-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] text-white/45 opacity-0 transition hover:bg-white/10 hover:text-white group-hover/card:opacity-100"
              >
                <PencilIcon className="h-3.5 w-3.5" /> Manage
              </button>
            </div>
          )
        })}

        {profiles.length < 4 && (
          <div className="flex flex-col items-center">
            <button
              onClick={openNew}
              className="flex h-[112px] w-[112px] items-center justify-center rounded-full border border-dashed border-white/25 text-white/50 transition hover:border-white/60 hover:text-white"
              aria-label="Add profile"
            >
              <PlusIcon className="h-9 w-9" />
            </button>
            <span className="mt-3 text-[14px] text-white/55">Add profile</span>
          </div>
        )}
      </div>

      {editor && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={close} />
          <form
            onSubmit={submit}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-panel p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 rounded-md p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold">{editor.mode === 'new' ? 'Add a profile' : 'Edit profile'}</h2>
            <p className="mt-1 text-[12.5px] text-white/50">Choose a name and an avatar. Kids profiles get a safer catalogue.</p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {Array.from({ length: AVATAR_COUNT }).map((_, index) => {
                const selected = Number(avatar) === index
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setAvatar(String(index))}
                    className={`relative rounded-full transition ${selected ? 'scale-105' : 'opacity-70 hover:opacity-100'}`}
                    aria-label={`Avatar ${index + 1}`}
                  >
                    <Avatar index={index} size={selected ? 64 : 56} />
                    {selected && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-prime text-ink">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <label className="mt-6 block text-[12px] uppercase tracking-[0.16em] text-white/40">Profile name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="e.g. Vijay"
              className="mt-2 w-full rounded-md border border-white/15 bg-ink px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-prime focus:outline-none"
            />

            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5">
              <span>
                <span className="block text-[13px] font-medium text-white">Kids profile</span>
                <span className="block text-[11.5px] text-white/45">Only age-appropriate titles</span>
              </span>
              <span
                className={`relative h-6 w-11 rounded-full transition ${kids ? 'bg-prime' : 'bg-white/20'}`}
                role="switch"
                aria-checked={kids}
                onClick={() => setKids((k) => !k)}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${kids ? 'left-[22px]' : 'left-0.5'}`}
                />
              </span>
            </label>

            <div className="mt-7 flex items-center gap-2.5">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-white/85 disabled:opacity-60"
              >
                {editor.mode === 'new' ? 'Create profile' : 'Save changes'}
              </button>
              {editor.mode === 'edit' && (
                <button
                  type="button"
                  onClick={() => void remove(editor.profile)}
                  disabled={busy || profiles.length <= 1}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 px-3 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
                >
                  <TrashIcon className="h-4 w-4" /> Delete
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
