import { useState } from 'react'
import { MediaUpload } from './MediaUpload'
import { Field, inputCls } from './ui'
import { TrashIcon } from '../../components/icons'

export default function EpisodeEditor({ episode, index, onChange, onRemove }) {
  const [open, setOpen] = useState(index === 0)

  function set(key, value) {
    onChange({ ...episode, [key]: value })
  }

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group rounded-lg border border-white/10 bg-white/[0.015] [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5">
        <span className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-prime/12 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-prime">
            S{episode.season || '?'} · E{episode.number || index + 1}
          </span>
          <span className="truncate text-[12px] font-medium text-white/75">
            {episode.name?.trim() || 'Untitled episode'}
          </span>
          {episode.videoUrl && <span className="hidden text-[10px] text-emerald-300/70 sm:inline">video ✓</span>}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] text-white/30 group-open:hidden">Expand</span>
          <span className="hidden text-[10px] text-white/30 group-open:inline">Collapse</span>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              onRemove()
            }}
            className="rounded border border-white/10 p-1 text-white/40 transition hover:border-red-400/40 hover:text-red-300"
            title="Remove episode"
          >
            <TrashIcon className="h-3.5 w-3.5" />
          </button>
        </span>
      </summary>

      <div className="grid gap-3 border-t border-white/8 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Season">
          <input value={episode.season} onChange={(event) => set('season', event.target.value)} className={inputCls} inputMode="numeric" />
        </Field>
        <Field label="Episode number">
          <input value={episode.number} onChange={(event) => set('number', event.target.value)} className={inputCls} inputMode="numeric" />
        </Field>
        <Field label="Episode title" className="sm:col-span-2">
          <input
            value={episode.name}
            onChange={(event) => set('name', event.target.value)}
            placeholder="e.g. The Long Night"
            className={inputCls}
          />
        </Field>

        <Field label="Duration (minutes)">
          <input value={episode.runtimeMinutes} onChange={(event) => set('runtimeMinutes', event.target.value)} className={inputCls} inputMode="numeric" />
        </Field>
        <Field label="Release date">
          <input type="date" value={episode.releaseDate} onChange={(event) => set('releaseDate', event.target.value)} className={inputCls} />
        </Field>
        <Field label="Episode subtitle" className="sm:col-span-2">
          <input
            value={episode.subtitle}
            onChange={(event) => set('subtitle', event.target.value)}
            placeholder="Optional subtitle"
            className={inputCls}
          />
        </Field>

        <Field label="Episode description" className="sm:col-span-2 lg:col-span-4">
          <textarea
            rows={2}
            value={episode.synopsis}
            onChange={(event) => set('synopsis', event.target.value)}
            placeholder="What happens in this episode?"
            className={`${inputCls} resize-y`}
          />
        </Field>

        <div className="sm:col-span-2 lg:col-span-4">
          <MediaUpload
            compact
            label="Episode video"
            kind="video"
            value={episode.videoUrl}
            onChange={(url) => set('videoUrl', url)}
          />
        </div>
        <div className="sm:col-span-1">
          <MediaUpload
            compact
            label="Episode thumbnail"
            kind="image"
            value={episode.stillUrl}
            onChange={(url) => set('stillUrl', url)}
          />
        </div>
        <div className="sm:col-span-1">
          <MediaUpload
            compact
            label="Episode subtitles"
            kind="subtitle"
            value={episode.subtitlesUrl}
            onChange={(url) => set('subtitlesUrl', url)}
          />
        </div>
        <div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
          <Field label="Still gradient from">
            <input value={episode.stillFrom} onChange={(event) => set('stillFrom', event.target.value)} placeholder="#101014" className={inputCls} />
          </Field>
          <Field label="Still gradient to">
            <input value={episode.stillTo} onChange={(event) => set('stillTo', event.target.value)} placeholder="#3a3a46" className={inputCls} />
          </Field>
        </div>
      </div>
    </details>
  )
}
