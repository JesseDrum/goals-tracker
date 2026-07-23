import { useEffect, useState } from 'react'
import type { Goal } from '../../types/goal'
import { listGoals } from '../goals/api'
import { formatDate } from '../../lib/dateUtils'

const STRIPE: Record<'completed' | 'missed', string> = {
  completed: 'border-l-emerald-500',
  missed: 'border-l-coral-500',
}

const BADGE: Record<'completed' | 'missed', string> = {
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  missed: 'bg-coral-100 text-coral-700 dark:bg-coral-950 dark:text-coral-300',
}

export function HistoryPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listGoals()
      .then(setGoals)
      .finally(() => setLoading(false))
  }, [])

  const history = goals
    .filter((g): g is Goal & { status: 'completed' | 'missed' } => g.status !== 'active')
    .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime())

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <h1 className="mb-6 font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">History</h1>

      {loading ? (
        <p className="text-sm text-ink-500 dark:text-ink-400">Loading…</p>
      ) : history.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink-200 py-10 text-center text-sm text-ink-500 dark:border-ink-800 dark:text-ink-400">
          No completed or missed goals yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {history.map((goal) => (
            <div
              key={goal.id}
              className={`rounded-2xl border border-l-4 border-ink-200 bg-white p-4 shadow-sm dark:border-ink-800 ${STRIPE[goal.status]} dark:bg-ink-900`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-[15px] font-semibold text-ink-900 dark:text-ink-50">{goal.title}</h3>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${BADGE[goal.status]}`}>
                  {goal.status}
                </span>
              </div>
              <p className="mt-1 text-xs capitalize text-ink-400 dark:text-ink-500">
                {goal.category} · due {formatDate(goal.due_date)}
              </p>
              {goal.missed_reason && (
                <p className="mt-2.5 rounded-lg bg-ink-50 px-3 py-2 text-sm italic text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                  "{goal.missed_reason}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
