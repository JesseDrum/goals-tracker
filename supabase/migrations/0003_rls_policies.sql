alter table public.goals enable row level security;
alter table public.push_subscriptions enable row level security;

-- goals: users can read/insert/update only their own rows.
-- Intentionally NO delete policy — goals are never deleted, only status-transitioned.
create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);

create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);

create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- push_subscriptions: users manage their own device subscriptions.
create policy "push_subscriptions_select_own" on public.push_subscriptions
  for select using (auth.uid() = user_id);

create policy "push_subscriptions_insert_own" on public.push_subscriptions
  for insert with check (auth.uid() = user_id);

create policy "push_subscriptions_update_own" on public.push_subscriptions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "push_subscriptions_delete_own" on public.push_subscriptions
  for delete using (auth.uid() = user_id);

-- Note: the send-reminders Edge Function runs with the service_role key, which
-- bypasses RLS entirely — it is the only code path allowed to read across users.
