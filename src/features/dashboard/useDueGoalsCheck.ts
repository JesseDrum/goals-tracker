import { useMemo } from 'react'
import type { Goal } from '../../types/goal'
import { isOverdue } from '../../lib/dateUtils'

/**
 * Returns active goals whose due date has passed and that still need a check-in
 * ("did you achieve this?"). This is the client-side source of truth for the
 * check-in flow — a push notification may also prompt the user to reopen the app,
 * but it never mutates status itself.
 */
export function useDueGoalsCheck(goals: Goal[]): Goal[] {
  return useMemo(
    () => goals.filter((g) => g.status === 'active' && isOverdue(g.due_date)),
    [goals],
  )
}
