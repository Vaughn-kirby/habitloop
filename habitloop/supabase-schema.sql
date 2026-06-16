-- Run this once in your Supabase project's SQL Editor
-- (Dashboard → SQL Editor → New query → paste this → Run)

create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references habits(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

-- Row Level Security: each user can only ever see/edit their own data.
alter table habits enable row level security;
alter table habit_logs enable row level security;

create policy "Users can view their own habits"
  on habits for select using (auth.uid() = user_id);
create policy "Users can insert their own habits"
  on habits for insert with check (auth.uid() = user_id);
create policy "Users can update their own habits"
  on habits for update using (auth.uid() = user_id);
create policy "Users can delete their own habits"
  on habits for delete using (auth.uid() = user_id);

create policy "Users can view their own habit logs"
  on habit_logs for select using (auth.uid() = user_id);
create policy "Users can insert their own habit logs"
  on habit_logs for insert with check (auth.uid() = user_id);
create policy "Users can update their own habit logs"
  on habit_logs for update using (auth.uid() = user_id);
create policy "Users can delete their own habit logs"
  on habit_logs for delete using (auth.uid() = user_id);

-- Helpful indexes
create index if not exists habits_user_idx on habits (user_id, created_at);
create index if not exists habit_logs_habit_date_idx on habit_logs (habit_id, date);
create index if not exists habit_logs_user_date_idx on habit_logs (user_id, date);
