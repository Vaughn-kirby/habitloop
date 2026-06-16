# Habitloop

A simple daily habit tracker with accounts, built with Next.js + Supabase —
inspired by the streak-and-focus approach of Habit List, but for the web.
Tap a habit to mark it done for the day, watch your streak and 7-day pattern
build.

This is a **separate, standalone project** from Doneslip — its own Supabase
project, its own deploy, nothing shared between them.

## What's inside

- `/` — public landing page
- `/login` — email magic-link sign-in (no passwords)
- `/app` — the habit tracker itself (requires sign-in)
- `supabase-schema.sql` — database tables + security rules to run in Supabase

## How streaks work

A streak is the number of consecutive days (counting back from today) a
habit has been marked done. Today is allowed to be "not done yet" without
breaking yesterday's streak — so your streak number doesn't drop to zero
the moment midnight passes, only if you actually miss a day.

## 1. Set up Supabase (free)

1. Go to [supabase.com](https://supabase.com), sign up, create a new project.
2. Open **SQL Editor** → **New query**, paste the entire contents of
   `supabase-schema.sql`, and click **Run**. This creates the `habits` and
   `habit_logs` tables and locks them down so each user only ever sees
   their own data.
3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key
4. Go to **Authentication → URL Configuration** and set **Site URL** —
   `http://localhost:3000` for local testing, your real domain once deployed.

## 2. Run it locally

```bash
cp .env.local.example .env.local
```

Paste your Project URL and anon key into `.env.local`, then:

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, sign in with your email, and check your
inbox for the magic link.

## 3. Deploy

1. Push this project to a GitHub repo.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Add the same two environment variables from `.env.local`.
4. Deploy — you'll get a live URL immediately.
5. Update Supabase's **Site URL** to your real deployed URL afterward, or
   magic links will try to redirect to localhost.

## Where to take it next

- **Weekly/specific-day scheduling** — right now every habit is "daily."
  To add specific days (e.g. Mon/Wed/Fri only), add a `schedule` column to
  `habits` (e.g. an array of weekday numbers) and check it before counting
  a missed day against the streak.
- **Trend stats** — `habit_logs` already has everything needed for a
  weekly/monthly completion percentage chart; group by week and divide
  completions by days scheduled.
- **Reminders** — would need a notifications service (e.g. web push or
  email digests via a scheduled job), since this is a web app rather than
  a native iOS app with local notifications.
