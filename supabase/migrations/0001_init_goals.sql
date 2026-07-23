-- Goals table: core data model. Goals are never deleted, only status-transitioned
-- (enforced below by simply not granting a delete policy to regular users).

create type goal_category as enum ('daily', 'monthly', 'yearly');
create type goal_status as enum ('active', 'completed', 'missed');

create table public.goals (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users (id) on delete cascade,
  title                text not null check (char_length(title) between 1 and 200),
  bullets              jsonb not null default '[]'::jsonb,
  category             goal_category not null,
  due_date             timestamptz not null,
  reminder_settings    jsonb,
  status               goal_status not null default 'active',
  missed_reason        text,
  next_fire_at         timestamptz,
  last_sent_at         timestamptz,
  checkin_notified_at  timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint missed_reason_only_when_missed
    check (status = 'missed' or missed_reason is null)
);

create index goals_user_id_idx on public.goals (user_id);
create index goals_user_status_idx on public.goals (user_id, status);
create index goals_user_category_idx on public.goals (user_id, category);
create index goals_due_date_active_idx on public.goals (due_date) where status = 'active';
create index goals_next_fire_at_idx on public.goals (next_fire_at) where next_fire_at is not null;

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();
