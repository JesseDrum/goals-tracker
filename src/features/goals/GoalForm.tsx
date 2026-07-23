import { useState, type FormEvent } from 'react'
import type { Bullet, Goal, GoalCategory, NewGoalInput, ReminderSettings } from '../../types/goal'
import { toDatetimeLocalValue } from '../../lib/dateUtils'
import { inputClass, primaryButtonClass, secondaryButtonClass } from '../../lib/ui'
import { BulletListEditor } from './BulletListEditor'
import { ReminderPicker } from './ReminderPicker'

interface Props {
  initial?: Goal
  defaultCategory?: GoalCategory
  onSubmit: (input: NewGoalInput) => Promise<void>
  onCancel: () => void
}

const CATEGORIES: GoalCategory[] = ['daily', 'monthly', 'yearly']

const CATEGORY_ACTIVE_CLASS: Record<GoalCategory, string> = {
  daily: 'bg-accent-600 text-white shadow-sm',
  monthly: 'bg-amber-600 text-white shadow-sm',
  yearly: 'bg-violet-600 text-white shadow-sm',
}

function defaultDueDate(category: GoalCategory): string {
  const now = new Date()
  if (category === 'daily') now.setDate(now.getDate() + 1)
  else if (category === 'monthly') now.setMonth(now.getMonth() + 1)
  else now.setFullYear(now.getFullYear() + 1)
  return now.toISOString()
}

export function GoalForm({ initial, defaultCategory = 'daily', onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [category, setCategory] = useState<GoalCategory>(initial?.category ?? defaultCategory)
  const [dueDate, setDueDate] = useState(initial?.due_date ?? defaultDueDate(defaultCategory))
  const [bullets, setBullets] = useState<Bullet[]>(initial?.bullets ?? [])
  const [reminder, setReminder] = useState<ReminderSettings | null>(initial?.reminder_settings ?? null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        category,
        due_date: dueDate,
        bullets: bullets.filter((b) => b.text.trim().length > 0),
        reminder_settings: reminder,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-ink-700 dark:text-ink-300">Title</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What do you want to achieve?"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-ink-700 dark:text-ink-300">Category</label>
        <div className="flex gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold capitalize transition ${
                category === c
                  ? CATEGORY_ACTIVE_CLASS[c]
                  : 'bg-ink-100 text-ink-500 hover:text-ink-700 dark:bg-ink-800 dark:text-ink-400 dark:hover:text-ink-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-ink-700 dark:text-ink-300">Due date</label>
        <input
          type="datetime-local"
          required
          value={toDatetimeLocalValue(dueDate)}
          onChange={(e) => setDueDate(new Date(e.target.value).toISOString())}
          className={inputClass}
        />
      </div>

      <BulletListEditor bullets={bullets} onChange={setBullets} />

      <ReminderPicker value={reminder} onChange={setReminder} />

      {error && <p className="text-sm font-medium text-coral-600 dark:text-coral-400">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-ink-100 pt-4 dark:border-ink-800">
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>
          Cancel
        </button>
        <button type="submit" disabled={submitting} className={primaryButtonClass}>
          {initial ? 'Save changes' : 'Create goal'}
        </button>
      </div>
    </form>
  )
}
