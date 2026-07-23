export function formatCountdown(dueDateIso: string, now: Date = new Date()): string {
  const due = new Date(dueDateIso)
  const diffMs = due.getTime() - now.getTime()
  const overdue = diffMs < 0
  const absMs = Math.abs(diffMs)

  const days = Math.floor(absMs / (24 * 60 * 60 * 1000))
  const hours = Math.floor((absMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))

  let label: string
  if (days > 0) {
    label = `${days}d ${hours}h`
  } else if (hours > 0) {
    label = `${hours}h`
  } else {
    const minutes = Math.floor((absMs % (60 * 60 * 1000)) / (60 * 1000))
    label = `${minutes}m`
  }

  return overdue ? `${label} overdue` : `${label} left`
}

export function isOverdue(dueDateIso: string, now: Date = new Date()): boolean {
  return new Date(dueDateIso).getTime() <= now.getTime()
}

export function formatDate(dateIso: string): string {
  return new Date(dateIso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function toDatetimeLocalValue(dateIso: string): string {
  const d = new Date(dateIso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
