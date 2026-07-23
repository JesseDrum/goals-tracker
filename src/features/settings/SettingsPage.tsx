import { supabase } from '../../lib/supabaseClient'
import { NotificationSettings } from '../push/NotificationSettings'

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-8">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">Settings</h1>
      <NotificationSettings />
      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="rounded-xl bg-ink-100 px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
      >
        Sign out
      </button>
    </div>
  )
}
