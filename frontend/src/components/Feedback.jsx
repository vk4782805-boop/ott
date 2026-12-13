export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-white/60">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-prime" />
      <span className="text-xs uppercase tracking-[0.2em]">{label}</span>
    </div>
  )
}

export function EmptyState({ title, body, action, icon }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      {icon && <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-elevated text-white/50">{icon}</div>}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/55">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      <h3 className="text-lg font-semibold text-white">Something went wrong</h3>
      <p className="mt-2 text-sm text-white/55">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/85"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function PosterGridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 px-4 py-6 sm:grid-cols-3 md:grid-cols-4 md:px-7 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[2/3] w-full rounded-md" />
          <div className="skeleton mt-2 h-2.5 w-2/3 rounded" />
        </div>
      ))}
    </div>
  )
}
