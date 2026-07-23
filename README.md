# Goals Tracker

React + Vite + Tailwind + Supabase app for tracking Daily/Monthly/Yearly goals, with
Web Push reminders and an end-of-goal check-in flow. See
`../.claude/plans` (or ask Claude) for the full architecture writeup.

## 1. Create the Supabase project

1. Go to https://supabase.com/dashboard and create a new project.
2. In **Project Settings → API**, copy the **Project URL** and **anon public key**.
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   VITE_VAPID_PUBLIC_KEY=...   (see step 3 below)
   ```

## 2. Apply the database schema

With the Supabase CLI (`npx supabase login`, then `npx supabase link --project-ref <ref>`
from this `goals-tracker/` directory), push the migrations in `supabase/migrations/`:

```
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

Or paste the contents of `supabase/migrations/0001_init_goals.sql`,
`0002_push_subscriptions.sql`, and `0003_rls_policies.sql` into the dashboard's SQL editor,
in that order.

Then enable **Email** auth (magic link is on by default) and **Email + Password** sign-in
under **Authentication → Providers** in the dashboard.

## 3. Generate VAPID keys for Web Push

```
npx web-push generate-vapid-keys
```

Put the public key in `.env.local` as `VITE_VAPID_PUBLIC_KEY`. Both keys are also needed as
Edge Function secrets (step 5).

## 4. Run the app locally

```
npm install
npm run dev
```

## 5. Deploy the reminder-sending Edge Function

```
npx supabase functions deploy send-reminders
npx supabase secrets set \
  SUPABASE_URL=https://<ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service_role key from dashboard> \
  VAPID_PUBLIC_KEY=<public key from step 3> \
  VAPID_PRIVATE_KEY=<private key from step 3> \
  VAPID_SUBJECT=mailto:you@example.com
```

Then schedule it to run every ~5 minutes: in the dashboard under
**Edge Functions → send-reminders → Schedules** (or via `pg_cron` + `pg_net` SQL if you
prefer — the exact scheduling UI has changed across Supabase versions, so check current
docs). Without a schedule, the function only runs when invoked manually
(`npx supabase functions invoke send-reminders`), which is fine for testing.

## Platform limitations (Web Push)

- **iOS Safari**: notifications only work once the app is added to the Home Screen
  (Share → Add to Home Screen) and opened from there — iOS 16.4+. Plain Safari tabs
  cannot receive push at all, even with permission granted.
- **Android**: works without installing, but aggressive OEM battery optimization
  (Samsung, MIUI, etc.) can delay or drop delivery for closed apps.
- Reminder timing is bounded by the cron interval (~5 min) plus OS/browser delivery
  latency — treat it as best-effort, not an instant alarm.
- Older iOS/Safari versions don't support Web Push at all; there's no fallback.

## Project structure

- `src/features/*` — one folder per feature (auth, goals, dashboard, history, checkin, push, settings)
- `src/lib/reminderSchedule.ts` — computes `next_fire_at`; mirrored in
  `supabase/functions/send-reminders/index.ts` (Deno can't import browser-side TS directly,
  so keep the two in sync if the reminder shape changes)
- `sw-src/sw.ts` — service worker source (push + notificationclick handlers), built by
  `vite-plugin-pwa` (injectManifest strategy)
- `supabase/migrations/` — schema + RLS policies
- `supabase/functions/send-reminders/` — the cron job that sends reminder and check-in pushes
