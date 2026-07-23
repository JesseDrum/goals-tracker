import { fromZonedTime } from 'date-fns-tz'
import type { ReminderSettings } from '../types/goal'

const MAX_LOOKAHEAD_DAYS = 14

/**
 * Computes the next UTC instant a reminder should fire, or null if there's nothing
 * upcoming (no reminder configured, one-off already fired, or recurring rule exhausted).
 * Mirrored by the `send-reminders` Edge Function after each send so the two stay in sync.
 */
export function computeNextFireAt(
  reminder: ReminderSettings | null,
  lastSentAt: string | null,
  now: Date = new Date(),
): string | null {
  if (!reminder) return null

  if (reminder.type === 'one_off') {
    const fireAt = new Date(reminder.fire_at)
    return fireAt.getTime() > now.getTime() ? fireAt.toISOString() : null
  }

  const after = lastSentAt && new Date(lastSentAt) > now ? new Date(lastSentAt) : now
  const until = reminder.until ? new Date(reminder.until) : null
  const [hh, mm] = reminder.time.split(':').map(Number)

  for (let dayOffset = 0; dayOffset <= MAX_LOOKAHEAD_DAYS; dayOffset++) {
    const candidateLocalDate = new Date(after.getTime() + dayOffset * 24 * 60 * 60 * 1000)
    const y = candidateLocalDate.getFullYear()
    const mo = candidateLocalDate.getMonth()
    const d = candidateLocalDate.getDate()

    // Build the wall-clock string in the goal's timezone, then convert to a UTC instant.
    const candidateUtc = fromZonedTime(
      new Date(y, mo, d, hh, mm, 0, 0),
      reminder.timezone,
    )

    // Day-of-week must be derived from the zoned wall-clock date (not the UTC instant),
    // since they can differ near midnight in non-UTC timezones.
    const zonedDayOfWeek = new Date(y, mo, d).getDay()

    if (!reminder.days_of_week.includes(zonedDayOfWeek)) continue
    if (candidateUtc.getTime() <= after.getTime()) continue
    if (until && candidateUtc.getTime() > until.getTime()) continue

    return candidateUtc.toISOString()
  }

  return null
}
