// Cron-invoked Edge Function. Runs with the service role key (bypasses RLS by
// design — this is the only code path that reads/writes across all users).
// Two jobs per run:
//   1. Send a reminder push for any goal whose `next_fire_at` is due, then advance it.
//   2. Send a one-time "did you achieve this?" push for goals newly overdue.
// Never mutates `status` — that stays client-authoritative (see useDueGoalsCheck).

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'
import { fromZonedTime } from 'npm:date-fns-tz@3'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT')!

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

type ReminderSettings =
  | { type: 'one_off'; fire_at: string }
  | { type: 'recurring'; time: string; timezone: string; days_of_week: number[]; until: string | null }

interface PushSubscriptionRow {
  endpoint: string
  p256dh: string
  auth: string
}

// Mirrors src/lib/reminderSchedule.ts — keep the two in sync if the reminder shape changes.
const MAX_LOOKAHEAD_DAYS = 14

function computeNextFireAt(
  reminder: ReminderSettings | null,
  lastSentAt: string | null,
  now: Date,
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

    const candidateUtc = fromZonedTime(new Date(y, mo, d, hh, mm, 0, 0), reminder.timezone)
    const zonedDayOfWeek = new Date(y, mo, d).getDay()

    if (!reminder.days_of_week.includes(zonedDayOfWeek)) continue
    if (candidateUtc.getTime() <= after.getTime()) continue
    if (until && candidateUtc.getTime() > until.getTime()) continue

    return candidateUtc.toISOString()
  }

  return null
}

async function getSubscriptions(userId: string): Promise<PushSubscriptionRow[]> {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', userId)
  if (error) throw error
  return data ?? []
}

async function sendPush(
  subscription: PushSubscriptionRow,
  payload: { title: string; body: string; url: string; tag: string },
): Promise<void> {
  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      },
      JSON.stringify(payload),
    )
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode
    if (statusCode === 404 || statusCode === 410) {
      await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
    } else {
      console.error('push send failed for', subscription.endpoint, err)
    }
  }
}

Deno.serve(async () => {
  const now = new Date()
  let remindersSent = 0
  let checkinsSent = 0

  const { data: dueGoals, error: dueError } = await supabase
    .from('goals')
    .select('id, user_id, title, reminder_settings, next_fire_at')
    .eq('status', 'active')
    .not('next_fire_at', 'is', null)
    .lte('next_fire_at', now.toISOString())
    .limit(500)

  if (dueError) throw dueError

  for (const goal of dueGoals ?? []) {
    const nextFireAt = computeNextFireAt(goal.reminder_settings, now.toISOString(), now)

    // Claim-and-advance atomically: if another run already advanced next_fire_at,
    // this update affects zero rows and we skip sending a duplicate.
    const { data: claimed, error: claimError } = await supabase
      .from('goals')
      .update({ last_sent_at: now.toISOString(), next_fire_at: nextFireAt })
      .eq('id', goal.id)
      .eq('next_fire_at', goal.next_fire_at)
      .select('id')

    if (claimError) throw claimError
    if (!claimed || claimed.length === 0) continue

    const subscriptions = await getSubscriptions(goal.user_id)
    for (const sub of subscriptions) {
      await sendPush(sub, {
        title: 'Goal reminder',
        body: goal.title,
        url: '/',
        tag: `reminder-${goal.id}`,
      })
      remindersSent++
    }
  }

  const { data: overdueGoals, error: overdueError } = await supabase
    .from('goals')
    .select('id, user_id, title')
    .eq('status', 'active')
    .lte('due_date', now.toISOString())
    .is('checkin_notified_at', null)
    .limit(500)

  if (overdueError) throw overdueError

  for (const goal of overdueGoals ?? []) {
    const { data: claimed, error: claimError } = await supabase
      .from('goals')
      .update({ checkin_notified_at: now.toISOString() })
      .eq('id', goal.id)
      .is('checkin_notified_at', null)
      .select('id')

    if (claimError) throw claimError
    if (!claimed || claimed.length === 0) continue

    const subscriptions = await getSubscriptions(goal.user_id)
    for (const sub of subscriptions) {
      await sendPush(sub, {
        title: 'Did you achieve this goal?',
        body: goal.title,
        url: '/',
        tag: `checkin-${goal.id}`,
      })
      checkinsSent++
    }
  }

  return new Response(JSON.stringify({ remindersSent, checkinsSent }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
