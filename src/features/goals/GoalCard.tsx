import type { Goal } from '../../types/goal'
import { formatCountdown, formatDate, isOverdue } from '../../lib/dateUtils'
import { ProgressRing } from '../../components/ProgressRing'

interface Props {
  goal: Goal
  onClick: () => void
}

const CATEGORY_BADGE: Record<Goal['category'], string> = {
  daily: 'bg-accent-100 text-accent-700 dark:bg-accent-950 dark:text-accent-300',
  monthly: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  yearly: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
}

const STATUS_BADGE: Record<Exclude<Goal['status'], 'active'>, string> = {
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  missed: 'bg-coral-100 text-coral-700 dark:bg-coral-950 dark:text-coral-300',
}

function hoursUntil(dueDateIso: string, now: Date): number {
  return (new Date(dueDateIso).getTime() - now.getTime()) / (60 * 60 * 1000)
}

function countdownTone(goal: Goal, now: Date): string {
  const hours = hoursUntil(goal.due_date, now)
  if (hours <= 0) return 'bg-coral-100 text-coral-700 dark:bg-coral-950 dark:text-coral-300'
  if (hours <= 24) return 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
  return 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
}

export function GoalCard({ goal, onClick }: Props) {
  const now = new Date()
  const doneCount = goal.bullets.filter((b) => b.done).length
  const overdue = goal.status === 'active' && isOverdue(goal.due_date, now)

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-ink-200 bg-white p-4 text-left shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-accent-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-accent-700"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${CATEGORY_BADGE[goal.category]}`}>
          {goal.category}
        </span>
        {goal.status !== 'active' && (
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_BADGE[goal.status]}`}>
            {goal.status}
          </span>
        )}
      </div>

      <h3 className="mt-2.5 font-display text-[15px] font-semibold leading-snug text-ink-900 transition-colors group-hover:text-accent-700 dark:text-ink-50 dark:group-hover:text-accent-300">
        {goal.title}
      </h3>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {goal.bullets.length > 0 && (
            <>
              <ProgressRing value={doneCount} total={goal.bullets.length} />
              <span className="text-xs font-medium tabular-nums text-ink-500 dark:text-ink-400">
                {doneCount}/{goal.bullets.length} done
              </span>
            </>
          )}
        </div>

        {goal.status === 'active' ? (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${countdownTone(goal, now)}`}>
            {formatCountdown(goal.due_date, now)}
          </span>
        ) : null}
      </div>

      <p className="mt-3 border-t border-ink-100 pt-2.5 text-xs text-ink-400 dark:border-ink-800 dark:text-ink-500">
        Due {formatDate(goal.due_date)}
      </p>

      {overdue && (
        <p className="mt-1 text-xs font-medium text-coral-600 dark:text-coral-400">Awaiting check-in</p>
      )}
    </button>
  )
}
