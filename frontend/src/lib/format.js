export function runtimeLabel(minutes) {
  if (!minutes) return ''
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export function titleMeta(type, runtimeMinutes, seasonsCount, year) {
  if (type === 'SERIES') {
    return `${seasonsCount} Season${seasonsCount === 1 ? '' : 's'} · ${year}`
  }
  return `${runtimeLabel(runtimeMinutes)} · ${year}`
}

export function timeLabel(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function percentLabel(percent) {
  return `${Math.round(percent)}%`
}

export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}
