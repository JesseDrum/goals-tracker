import type { ReminderSettings } from '../../types/goal'
import { toDatetimeLocalValue } from '../../lib/dateUtils'
import { inputClass } from '../../lib/ui'

interface Props {
  value: ReminderSettings | null
  onChange: (value: ReminderSettings | null) => void
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function ReminderPicker({ value, onChange }: Props) {
  const kind = value?.type ?? 'none'

  function setKind(next: 'none' | 'one_off' | 'recurring') {
    if (next === 'none') {
      onChange(null)
    } else if (next === 'one_off') {
      const in1h = new Date(Date.now() + 60 * 60 * 1000)
      onChange({ type: 'one_off', fire_at: in1h.toISOString() })
    } else {
      onChange({
        type: 'recurring',
        time: '09:00',
        timezone: localTimezone,
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        until: null,
      })
    }
  }

  function toggleDay(day: number) {
    if (value?.type !== 'recurring') return
    const days = value.days_of_week.includes(day)
      ? value.days_of_week.filter((d) => d !== day)
      : [...value.days_of_week, day].sort()
    onChange({ ...value, days_of_week: days })
  }

  return (
    <div className="space-y-3 rounded-xl bg-ink-50 p-3.5 dark:bg-ink-800/50">
      <label className="block text-sm font-semibold text-ink-700 dark:text-ink-300">Reminder</label>
      <div className="flex gap-2">
        {(['none', 'one_off', 'recurring'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setKind(option)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              kind === option
                ? 'bg-accent-600 text-white shadow-sm'
                : 'bg-white text-ink-500 hover:text-ink-700 dark:bg-ink-900 dark:text-ink-400 dark:hover:text-ink-200'
            }`}
          >
            {option === 'none' ? 'None' : option === 'one_off' ? 'One-time' : 'Recurring'}
          </button>
        ))}
      </div>

      {value?.type === 'one_off' && (
        <input
          type="datetime-local"
          value={toDatetimeLocalValue(value.fire_at)}
          onChange={(e) =>
            onChange({ type: 'one_off', fire_at: new Date(e.target.value).toISOString() })
          }
          className={inputClass}
        />
      )}

      {value?.type === 'recurring' && (
        <div className="space-y-3">
          <input
            type="time"
            value={value.time}
            onChange={(e) => onChange({ ...value, time: e.target.value })}
            className={inputClass}
          />
          <div className="flex flex-wrap gap-1.5">
            {DAY_LABELS.map((label, day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`size-9 rounded-lg text-xs font-semibold transition ${
                  value.days_of_week.includes(day)
                    ? 'bg-accent-600 text-white shadow-sm'
                    : 'bg-white text-ink-500 hover:text-ink-700 dark:bg-ink-900 dark:text-ink-400 dark:hover:text-ink-200'
                }`}
              >
                {label.slice(0, 2)}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-400 dark:text-ink-500">Timezone: {value.timezone}</p>
        </div>
      )}
    </div>
  )
}
