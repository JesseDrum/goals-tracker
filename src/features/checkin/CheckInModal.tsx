import { useState } from 'react'
import type { Goal } from '../../types/goal'
import { inputClass, secondaryButtonClass } from '../../lib/ui'

interface Props {
  goal: Goal
  onAchieved: () => Promise<void>
  onMissed: (reason: string) => Promise<void>
}

export function CheckInModal({ goal, onAchieved, onMissed }: Props) {
  const [showReasonField, setShowReasonField] = useState(false)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleYes() {
    setSubmitting(true)
    try {
      await onAchieved()
    } finally {
      setSubmitting(false)
    }
  }

  async function handleNoConfirm() {
    setSubmitting(true)
    try {
      await onMissed(reason.trim())
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 px-4 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-2xl border border-ink-200 bg-white p-5 shadow-xl dark:border-ink-800 dark:bg-ink-900">
        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          Check-in
        </span>
        <h2 className="mt-2.5 font-display text-lg font-bold text-ink-900 dark:text-ink-50">
          Did you achieve this goal?
        </h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{goal.title}</p>

        {!showReasonField ? (
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={handleYes}
              className="flex-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Yes, done
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setShowReasonField(true)}
              className="flex-1 rounded-xl bg-ink-100 px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-ink-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700"
            >
              Not yet
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <label className="block text-sm font-semibold text-ink-700 dark:text-ink-300">
              What got in the way? <span className="font-normal text-ink-400 dark:text-ink-500">(optional)</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="e.g. ran out of time, priorities shifted…"
              className={inputClass}
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowReasonField(false)} className={secondaryButtonClass}>
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleNoConfirm}
                className="flex-1 rounded-xl bg-coral-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Mark as missed
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
