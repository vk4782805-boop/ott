import { useEffect } from 'react'
import { CloseIcon, InfoIcon } from '../../components/icons'

export const inputCls =
  'w-full rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-[13px] text-white outline-none transition placeholder:text-white/25 focus:border-prime/60 focus:ring-2 focus:ring-prime/15 disabled:cursor-not-allowed disabled:opacity-50'

export const selectCls = `${inputCls} appearance-none bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff88' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.65rem_center] bg-no-repeat pr-9`

export function cx(...values) {
  return values.filter(Boolean).join(' ')
}

/* ---------------------------------------------------------------- icons -- */

const iconBase = 'h-4 w-4'

function Svg({ children, className = iconBase, ...rest }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function DashboardIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </Svg>
  )
}

export function LibraryIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="4" y="4" width="4" height="16" rx="1" />
      <rect x="10" y="4" width="4" height="16" rx="1" />
      <path d="m16.5 5 3.4 14" />
    </Svg>
  )
}

export function UsersIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19v-1.5A4.5 4.5 0 0 1 8 13h2a4.5 4.5 0 0 1 4.5 4.5V19" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 13.5h1.8a3.7 3.7 0 0 1 3.7 3.7V19" />
    </Svg>
  )
}

export function UploadIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5" />
      <path d="M4 15.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3.5" />
    </Svg>
  )
}

export function ImageIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.6" />
      <path d="m4 17 4.6-4.6a1.5 1.5 0 0 1 2.1 0L16 18" />
      <path d="m14 15 1.7-1.7a1.5 1.5 0 0 1 2.1 0L21 16.5" />
    </Svg>
  )
}

export function VideoIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="2.5" y="6" width="13" height="12" rx="2" />
      <path d="m15.5 11 6-3v8l-6-3" />
    </Svg>
  )
}

export function SubtitleIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M6.5 12.5h5M6.5 15.5h3M13 15.5h4.5M13 12.5h4.5" />
    </Svg>
  )
}

export function AudioIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </Svg>
  )
}

export function EyeIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  )
}

export function CalendarIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </Svg>
  )
}

export function SaveIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <path d="M5 3.5h11l3.5 3.5v13a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5v-16A.5.5 0 0 1 5 3.5Z" />
      <path d="M8 3.5v5h7v-5M8 20.5v-6h8v6" />
    </Svg>
  )
}

export function FilterIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <path d="M3 5.5h18l-7 8v6l-4 2v-8l-7-8Z" />
    </Svg>
  )
}

export function PublishedIcon({ className = iconBase }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.6 2.6L16.5 9" />
    </Svg>
  )
}

/* ------------------------------------------------------------ primitives -- */

export function Field({ label, hint, error, required, children, className = '', tooltip }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/55">
          {label}
          {required && <span className="text-prime">*</span>}
          {tooltip && (
            <span title={tooltip} className="cursor-help text-white/30 transition hover:text-white/70">
              <InfoIcon className="h-3 w-3" />
            </span>
          )}
        </span>
        {hint && <span className="text-right text-[10px] font-normal normal-case text-white/30">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-[11px] text-red-300">{error}</span>}
    </label>
  )
}

export function SectionCard({ title, description, icon, step, children, className = '' }) {
  return (
    <section className={cx('rounded-xl border border-white/10 bg-panel/60', className)}>
      {(title || description) && (
        <div className="flex items-start gap-3 border-b border-white/5 px-4 py-3.5 md:px-5">
          {(icon || step) && (
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-prime/12 text-prime">
              {icon ?? <span className="text-[12px] font-bold">{step}</span>}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold tracking-tight text-white/90">{title}</h3>
            {description && <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/40">{description}</p>}
          </div>
        </div>
      )}
      <div className="p-4 md:p-5">{children}</div>
    </section>
  )
}

export function Toggle({ checked, onChange, label, hint, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-left transition hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium text-white/85">{label}</span>
        {hint && <span className="mt-0.5 block text-[10.5px] leading-snug text-white/35">{hint}</span>}
      </span>
      <span
        className={cx(
          'relative h-5 w-9 shrink-0 rounded-full transition',
          checked ? 'bg-prime' : 'bg-white/15',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  )
}

export function ChipSelect({ options, value, onChange, className = '' }) {
  const selected = new Set(value ?? [])
  function toggle(option) {
    if (selected.has(option)) onChange((value ?? []).filter((item) => item !== option))
    else onChange([...(value ?? []), option])
  }
  return (
    <div className={cx('flex flex-wrap gap-1.5', className)}>
      {options.map((option) => {
        const active = selected.has(option)
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={cx(
              'rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition',
              active
                ? 'border-prime bg-prime/15 text-prime'
                : 'border-white/12 text-white/55 hover:border-white/30 hover:text-white',
            )}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'border-white/12 bg-white/5 text-white/60',
    prime: 'border-prime/40 bg-prime/10 text-prime',
    green: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    amber: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    red: 'border-red-400/30 bg-red-500/10 text-red-300',
    sky: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
    violet: 'border-violet-400/30 bg-violet-500/10 text-violet-300',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em]',
        tones[tone] ?? tones.neutral,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ status, scheduledAt }) {
  const normalized = String(status || 'PUBLISHED').toUpperCase()
  if (normalized === 'DRAFT') return <Badge tone="amber">Draft</Badge>
  if (normalized === 'SCHEDULED') {
    const when = scheduledAt ? new Date(scheduledAt) : null
    const label = when && !Number.isNaN(when.getTime())
      ? `Scheduled · ${when.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
      : 'Scheduled'
    return <Badge tone="sky">{label}</Badge>
  }
  return <Badge tone="green">Published</Badge>
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}) {
  const variants = {
    primary: 'bg-prime text-white hover:bg-prime-deep border border-transparent',
    secondary: 'border border-white/12 text-white/70 hover:border-white/30 hover:text-white',
    ghost: 'border border-transparent text-white/55 hover:bg-white/5 hover:text-white',
    danger: 'border border-red-400/30 bg-red-500/10 text-red-200 hover:bg-red-500/20',
    success: 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25',
  }
  const sizes = {
    sm: 'px-2.5 py-1.5 text-[11.5px]',
    md: 'px-3.5 py-2 text-[12.5px]',
    lg: 'px-4 py-2.5 text-[13px]',
  }
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant] ?? variants.secondary,
        sizes[size] ?? sizes.md,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  const widths = { sm: 'max-w-[420px]', md: 'max-w-[640px]', lg: 'max-w-[900px]', xl: 'max-w-[1080px]' }
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-3 py-6 backdrop-blur-sm sm:py-10">
      <div
        className={cx(
          'w-full overflow-hidden rounded-xl border border-white/10 bg-panel shadow-[0_30px_90px_rgba(0,0,0,0.8)]',
          widths[size] ?? widths.md,
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-4 py-3.5 md:px-5">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold tracking-tight text-white">{title}</h2>
            {description && <p className="mt-0.5 text-[11.5px] text-white/40">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/10 p-1.5 text-white/50 transition hover:border-white/25 hover:text-white"
            aria-label="Close"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[calc(100vh-13rem)] overflow-y-auto px-4 py-4 md:px-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 px-4 py-3.5 md:px-5">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', busy, onCancel, onConfirm }) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[12.5px] leading-relaxed text-white/55">{message}</p>
    </Modal>
  )
}

export function Alert({ tone = 'error', children, onDismiss }) {
  const tones = {
    error: 'border-red-400/30 bg-red-500/10 text-red-200',
    success: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    info: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
    warning: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
  }
  return (
    <div className={cx('flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-[12px] leading-relaxed', tones[tone])}>
      <span>{children}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="shrink-0 opacity-60 transition hover:opacity-100">
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

export function Spinner({ label }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-16 text-[12.5px] text-white/45">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-prime" />
      {label ?? 'Loading…'}
    </div>
  )
}

export function EmptyState({ icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
      {icon && (
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/30">
          {icon}
        </span>
      )}
      <h3 className="text-[15px] font-semibold text-white/80">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-[12px] leading-relaxed text-white/40">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
