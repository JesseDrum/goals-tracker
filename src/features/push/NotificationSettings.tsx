import { usePushSubscription } from './usePushSubscription'
import { isIos, isStandalone } from '../../lib/platform'
import { primaryButtonClass } from '../../lib/ui'

export function NotificationSettings() {
  const { permission, subscribed, error, subscribe, unsubscribe } = usePushSubscription()
  const needsHomeScreenInstall = isIos() && !isStandalone()

  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink-900 dark:text-ink-50">Reminders</h3>
        {permission === 'granted' && subscribed && (
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Active
          </span>
        )}
      </div>

      {needsHomeScreenInstall && (
        <p className="mt-3 rounded-lg bg-amber-100 p-2.5 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          On iPhone, notifications only work after you add this app to your Home Screen
          (Share → Add to Home Screen) and open it from there.
        </p>
      )}

      {permission === 'unsupported' ? (
        <p className="mt-3 text-sm text-ink-500 dark:text-ink-400">
          Notifications aren't supported in this browser.
        </p>
      ) : permission === 'denied' ? (
        <p className="mt-3 text-sm text-ink-500 dark:text-ink-400">
          Notifications are blocked. Enable them in your browser/site settings to receive reminders.
        </p>
      ) : (
        <div className="mt-3">
          {subscribed ? (
            <button
              type="button"
              onClick={unsubscribe}
              className="rounded-xl bg-ink-100 px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
            >
              Turn off reminders
            </button>
          ) : (
            <button type="button" onClick={subscribe} className={primaryButtonClass}>
              Enable reminders on this device
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-coral-100 px-3 py-2 text-sm font-medium text-coral-700 dark:bg-coral-950 dark:text-coral-300">
          {error}
        </p>
      )}

      <p className="mt-3 text-xs text-ink-400 dark:text-ink-500">
        Reminder timing is best-effort — expect up to a few minutes of delay, and Android
        devices with aggressive battery optimization may delay delivery further.
      </p>
    </div>
  )
}
