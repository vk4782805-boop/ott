import { useRef, useState } from 'react'
import { adminApi } from '../../lib/adminApi'
import { formatBytes, UPLOAD_RULES } from './contentTypes'
import { AudioIcon, Button, cx, ImageIcon, SubtitleIcon, UploadIcon, VideoIcon } from './ui'
import { CloseIcon } from '../../components/icons'

function kindIcon(kind) {
  if (kind === 'video') return <VideoIcon className="h-4 w-4" />
  if (kind === 'subtitle') return <SubtitleIcon className="h-4 w-4" />
  if (kind === 'audio') return <AudioIcon className="h-4 w-4" />
  return <ImageIcon className="h-4 w-4" />
}

function baseName(url) {
  if (!url) return ''
  try {
    return decodeURIComponent(url.split('?')[0].split('/').pop() ?? url)
  } catch {
    return url
  }
}

function validateFile(file, kind) {
  const rule = UPLOAD_RULES[kind] ?? UPLOAD_RULES.image
  const ext = String(file.name.split('.').pop() || '').toLowerCase()
  if (!rule.ext.includes(ext)) {
    return `Unsupported ${rule.label} format “.${ext}”. Allowed: ${rule.ext.join(', ')}`
  }
  if (file.size > rule.maxMB * 1024 * 1024) {
    return `${rule.label[0].toUpperCase()}${rule.label.slice(1)} is too large. Maximum ${rule.maxMB} MB.`
  }
  return null
}

function Preview({ value, kind, aspect }) {
  if (!value) return null
  if (kind === 'image') {
    return (
      <img
        src={value}
        alt=""
        className={cx('w-full rounded-md object-cover', aspect === 'poster' ? 'max-h-52' : aspect === 'logo' ? 'max-h-24 object-contain' : 'max-h-44')}
        onError={(event) => {
          event.currentTarget.style.display = 'none'
        }}
      />
    )
  }
  if (kind === 'video') {
    return <video src={value} controls preload="metadata" className="w-full rounded-md bg-black" />
  }
  if (kind === 'audio') {
    return <audio src={value} controls className="w-full" />
  }
  return (
    <div className="flex items-center gap-2 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[12px] text-white/65">
      <SubtitleIcon className="h-4 w-4 text-prime" />
      <span className="truncate">{baseName(value)}</span>
    </div>
  )
}

/**
 * Drag-and-drop single-file upload with progress, validation, preview and
 * replace/remove. The binary goes to the backend; only the returned URL is
 * kept in the form state.
 */
export function MediaUpload({
  label,
  hint,
  value,
  onChange,
  kind = 'image',
  aspect = 'video',
  required = false,
  allowUrl = true,
  compact = false,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [meta, setMeta] = useState(null)
  const [showUrl, setShowUrl] = useState(false)

  const rule = UPLOAD_RULES[kind] ?? UPLOAD_RULES.image

  async function handleFile(file) {
    if (!file) return
    const validation = validateFile(file, kind)
    if (validation) {
      setError(validation)
      return
    }
    setError(null)
    setUploading(true)
    setProgress(0)
    try {
      const result = await adminApi.upload(file, kind, setProgress)
      setMeta(result)
      onChange(result.url)
    } catch (err) {
      setError(err?.message ?? 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function remove() {
    const previous = value
    onChange('')
    setMeta(null)
    setError(null)
    if (previous?.startsWith('/api/media/')) {
      adminApi.deleteUpload(previous).catch(() => {})
    }
  }

  function onDrop(event) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer?.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="block">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55">
          <span className="text-white/35">{kindIcon(kind)}</span>
          {label}
          {required && <span className="text-prime">*</span>}
        </span>
        <span className="text-right text-[10px] font-normal normal-case text-white/30">
          {hint ?? `${rule.ext.join(', ')} · max ${rule.maxMB >= 1024 ? `${rule.maxMB / 1024} GB` : `${rule.maxMB} MB`}`}
        </span>
      </div>

      <div
        className={cx(
          'rounded-lg border transition',
          dragging ? 'border-prime/70 bg-prime/5' : 'border-white/10 bg-black/20',
        )}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {value ? (
          <div className={cx('flex gap-3 p-2.5', kind === 'subtitle' ? 'items-center' : 'items-start')}>
            <div className={cx('min-w-0 flex-1', kind === 'image' && aspect === 'poster' ? 'max-w-[120px]' : '')}>
              <Preview value={value} kind={kind} aspect={aspect} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="truncate text-[11.5px] font-medium text-white/75">{meta?.name ?? baseName(value)}</p>
              <p className="text-[10px] text-white/35">
                {meta ? `${formatBytes(meta.size)} · ${String(meta.contentType || rule.label).replace('image/', '').replace('video/', '')}` : 'Uploaded file'}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5">
                <Button size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
                  {uploading ? `Uploading ${progress}%` : 'Replace'}
                </Button>
                <Button size="sm" variant="danger" onClick={remove} disabled={uploading}>
                  Remove
                </Button>
                <a
                  href={value}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg border border-white/12 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/55 transition hover:border-white/30 hover:text-white"
                >
                  Open
                </a>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cx(
              'flex w-full flex-col items-center justify-center gap-1.5 text-center transition',
              compact ? 'px-3 py-5' : 'px-4 py-8',
              uploading ? 'opacity-70' : 'hover:bg-white/[0.03]',
            )}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/40">
              <UploadIcon className="h-4 w-4" />
            </span>
            <span className="text-[12px] font-semibold text-white/70">
              {uploading ? `Uploading… ${progress}%` : 'Drop file here or click to upload'}
            </span>
            <span className="text-[10.5px] text-white/30">
              {rule.ext.join(', ')} · up to {rule.maxMB >= 1024 ? `${rule.maxMB / 1024} GB` : `${rule.maxMB} MB`}
            </span>
          </button>
        )}

        {uploading && (
          <div className="px-3 pb-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-prime transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={rule.accept}
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      <div className="mt-1 flex items-start justify-between gap-2">
        <span className="text-[11px] text-red-300">{error}</span>
        {allowUrl && !value && (
          <button
            type="button"
            onClick={() => setShowUrl((current) => !current)}
            className="shrink-0 text-[10.5px] text-white/35 underline-offset-2 transition hover:text-white/70 hover:underline"
          >
            {showUrl ? 'Hide URL field' : 'or paste a URL'}
          </button>
        )}
      </div>

      {(showUrl || (allowUrl && value && !value.startsWith('/api/media/'))) && (
        <input
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value.trim())}
          placeholder={`https://…/${kind === 'video' ? 'title.mp4' : kind === 'subtitle' ? 'subtitles.vtt' : kind === 'audio' ? 'track.mp3' : 'artwork.jpg'}`}
          className="mt-1 w-full rounded-lg border border-white/10 bg-black/35 px-3 py-1.5 text-[11.5px] text-white/80 outline-none placeholder:text-white/20 focus:border-prime/60"
        />
      )}
    </div>
  )
}

/** Multiple audio tracks stored as a list of URLs. */
export function AudioTracksUpload({ value = [], onChange }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  async function handleFile(file) {
    if (!file) return
    const validation = validateFile(file, 'audio')
    if (validation) {
      setError(validation)
      return
    }
    setError(null)
    setUploading(true)
    setProgress(0)
    try {
      const result = await adminApi.upload(file, 'audio', setProgress)
      onChange([...(value ?? []), result.url])
    } catch (err) {
      setError(err?.message ?? 'Upload failed.')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function removeAt(index) {
    const url = value[index]
    onChange(value.filter((_, i) => i !== index))
    if (url?.startsWith('/api/media/')) adminApi.deleteUpload(url).catch(() => {})
  }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55">
          <AudioIcon className="h-4 w-4 text-white/35" />
          Audio tracks
        </span>
        <span className="text-[10px] text-white/30">mp3, m4a, aac, wav, ogg · max 120 MB</span>
      </div>

      <div className="space-y-2">
        {(value ?? []).map((url, index) => (
          <div key={`${url}-${index}`} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/25 px-2.5 py-2">
            <AudioIcon className="h-4 w-4 shrink-0 text-prime" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] text-white/70">{baseName(url)}</p>
              <audio src={url} controls className="mt-1 h-7 w-full max-w-[260px]" />
            </div>
            <button
              type="button"
              onClick={() => removeAt(index)}
              className="shrink-0 rounded p-1 text-white/35 transition hover:bg-white/5 hover:text-red-300"
              aria-label="Remove audio track"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/15 px-3 py-2 text-[11.5px] font-semibold text-white/55 transition hover:border-prime/50 hover:text-white disabled:opacity-60"
      >
        <UploadIcon className="h-3.5 w-3.5" />
        {uploading ? `Uploading… ${progress}%` : 'Add audio track'}
      </button>

      {uploading && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-prime transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <p className="mt-1 text-[11px] text-red-300">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_RULES.audio.accept}
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  )
}
