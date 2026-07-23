export type GoalCategory = 'daily' | 'monthly' | 'yearly'
export type GoalStatus = 'active' | 'completed' | 'missed'

export interface Bullet {
  text: string
  done?: boolean
}

export interface OneOffReminder {
  type: 'one_off'
  fire_at: string // ISO timestamp, UTC
}

export interface RecurringReminder {
  type: 'recurring'
  time: string // "HH:mm", interpreted in `timezone`
  timezone: string // IANA timezone, e.g. "America/Chicago"
  days_of_week: number[] // 0=Sun..6=Sat
  until: string | null // ISO timestamp; null = no end
}

export type ReminderSettings = OneOffReminder | RecurringReminder

export interface Goal {
  id: string
  user_id: string
  title: string
  bullets: Bullet[]
  category: GoalCategory
  due_date: string
  reminder_settings: ReminderSettings | null
  status: GoalStatus
  missed_reason: string | null
  next_fire_at: string | null
  last_sent_at: string | null
  checkin_notified_at: string | null
  created_at: string
  updated_at: string
}

export type NewGoalInput = {
  title: string
  bullets: Bullet[]
  category: GoalCategory
  due_date: string
  reminder_settings: ReminderSettings | null
}
