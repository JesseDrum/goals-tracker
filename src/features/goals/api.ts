import { supabase } from '../../lib/supabaseClient'
import type { Goal, GoalCategory, GoalStatus, NewGoalInput } from '../../types/goal'
import { computeNextFireAt } from '../../lib/reminderSchedule'

export async function listGoals(): Promise<Goal[]> {
  const { data, error } = await supabase.from('goals').select('*').order('due_date', { ascending: true })
  if (error) throw error
  return data as Goal[]
}

export async function createGoal(input: NewGoalInput): Promise<Goal> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw userError
  const user = userData.user
  if (!user) throw new Error('Not signed in')

  const next_fire_at = computeNextFireAt(input.reminder_settings, null)

  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: user.id,
      title: input.title,
      bullets: input.bullets,
      category: input.category,
      due_date: input.due_date,
      reminder_settings: input.reminder_settings,
      next_fire_at,
    })
    .select()
    .single()

  if (error) throw error
  return data as Goal
}

export async function updateGoal(id: string, input: Partial<NewGoalInput>): Promise<Goal> {
  const patch: Record<string, unknown> = { ...input }
  if ('reminder_settings' in input) {
    patch.next_fire_at = computeNextFireAt(input.reminder_settings ?? null, null)
  }

  const { data, error } = await supabase.from('goals').update(patch).eq('id', id).select().single()
  if (error) throw error
  return data as Goal
}

export async function setGoalStatus(id: string, status: GoalStatus, missed_reason?: string): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({ status, missed_reason: missed_reason ?? null })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Goal
}

export function filterByCategory(goals: Goal[], category: GoalCategory | 'all'): Goal[] {
  if (category === 'all') return goals
  return goals.filter((g) => g.category === category)
}
