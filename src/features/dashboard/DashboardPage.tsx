import { useEffect, useState } from 'react'
import type { Goal, GoalCategory, NewGoalInput } from '../../types/goal'
import { createGoal, listGoals, setGoalStatus, updateGoal } from '../goals/api'
import { GoalCard } from '../goals/GoalCard'
import { GoalForm } from '../goals/GoalForm'
import { CategoryFilterTabs } from '../goals/CategoryFilterTabs'
import { Modal } from '../../components/Modal'
import { CheckInModal } from '../checkin/CheckInModal'
import { useDueGoalsCheck } from './useDueGoalsCheck'

export function DashboardPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<GoalCategory | 'all'>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>(undefined)

  const dueGoals = useDueGoalsCheck(goals)
  const activeCheckIn = dueGoals[0]

  useEffect(() => {
    refresh()
  }, [])

  async function refresh() {
    setLoading(true)
    try {
      setGoals(await listGoals())
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(input: NewGoalInput) {
    await createGoal(input)
    setFormOpen(false)
    await refresh()
  }

  async function handleUpdate(input: NewGoalInput) {
    if (!editingGoal) return
    await updateGoal(editingGoal.id, input)
    setEditingGoal(undefined)
    await refresh()
  }

  async function handleAchieved() {
    if (!activeCheckIn) return
    await setGoalStatus(activeCheckIn.id, 'completed')
    await refresh()
  }

  async function handleMissed(reason: string) {
    if (!activeCheckIn) return
    await setGoalStatus(activeCheckIn.id, 'missed', reason)
    await refresh()
  }

  const activeGoals = goals.filter((g) => g.status === 'active')
  const visibleGoals = filter === 'all' ? activeGoals : activeGoals.filter((g) => g.category === filter)

  const groups: { category: GoalCategory; label: string; dot: string }[] = [
    { category: 'daily', label: 'Daily', dot: 'bg-accent-500' },
    { category: 'monthly', label: 'Monthly', dot: 'bg-amber-600' },
    { category: 'yearly', label: 'Yearly', dot: 'bg-violet-600' },
  ]

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50">Goals</h1>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="rounded-xl bg-accent-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-700 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-ink-950"
        >
          + New goal
        </button>
      </div>

      <div className="mb-7">
        <CategoryFilterTabs value={filter} onChange={setFilter} />
      </div>

      {loading ? (
        <p className="text-sm text-ink-500 dark:text-ink-400">Loading…</p>
      ) : filter === 'all' ? (
        <div className="space-y-7">
          {groups.map(({ category, label, dot }) => {
            const items = activeGoals.filter((g) => g.category === category)
            if (items.length === 0) return null
            return (
              <section key={category}>
                <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-400 dark:text-ink-500">
                  <span className={`size-1.5 rounded-full ${dot}`} />
                  {label}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((goal) => (
                    <GoalCard key={goal.id} goal={goal} onClick={() => setEditingGoal(goal)} />
                  ))}
                </div>
              </section>
            )
          })}
          {activeGoals.length === 0 && (
            <p className="rounded-2xl border border-dashed border-ink-200 py-10 text-center text-sm text-ink-500 dark:border-ink-800 dark:text-ink-400">
              No active goals yet — create one to get started.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onClick={() => setEditingGoal(goal)} />
          ))}
          {visibleGoals.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-ink-200 py-10 text-center text-sm text-ink-500 dark:border-ink-800 dark:text-ink-400">
              No active {filter} goals.
            </p>
          )}
        </div>
      )}

      {formOpen && (
        <Modal title="New goal" onClose={() => setFormOpen(false)}>
          <GoalForm defaultCategory={filter === 'all' ? 'daily' : filter} onSubmit={handleCreate} onCancel={() => setFormOpen(false)} />
        </Modal>
      )}

      {editingGoal && (
        <Modal title="Edit goal" onClose={() => setEditingGoal(undefined)}>
          <GoalForm initial={editingGoal} onSubmit={handleUpdate} onCancel={() => setEditingGoal(undefined)} />
        </Modal>
      )}

      {activeCheckIn && (
        <CheckInModal goal={activeCheckIn} onAchieved={handleAchieved} onMissed={handleMissed} />
      )}
    </div>
  )
}
