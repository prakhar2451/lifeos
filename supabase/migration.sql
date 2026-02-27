-- Recurse SaaS — Database Migration
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- ============================================
-- PROFILES (extends auth.users)
-- ============================================
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  avatar_url text,
  identity_statement text,
  future_identity text,
  principles text[] default '{}',
  current_mode text default 'sustain',
  current_phase text default 'deep_work',
  role text default 'builder',
  tier text default 'free',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- USER CONFIG
-- ============================================
create table if not exists public.user_config (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  start_date date default current_date,
  total_days int default 90,
  weekly_target numeric default 40,
  daily_schedule jsonb default '[]',
  daily_checklist jsonb default '[]',
  weekly_dsa_topics jsonb default '[]',
  dsa_topic_options text[] default '{}',
  projects jsonb default '[]',
  monthly_checklists jsonb default '{}',
  cs_focus jsonb default '{}',
  reading jsonb default '{}',
  updated_at timestamptz default now()
);

-- ============================================
-- DAILY LOGS
-- ============================================
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  checklist jsonb default '{}',
  notes jsonb default '{}',
  learned text[] default '{}',
  struggled text,
  tomorrow text,
  energy int default 3,
  mock_interviews int default 0,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- ============================================
-- DSA PROBLEMS
-- ============================================
create table if not exists public.dsa_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date,
  name text,
  difficulty text,
  topic text,
  time_minutes int,
  solved boolean default false,
  pattern text,
  review_date date,
  mastery_pct int default 0,
  mistake_notes text,
  created_at timestamptz default now()
);

-- ============================================
-- TIME ENTRIES
-- ============================================
create table if not exists public.time_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date,
  category text,
  hours numeric,
  notes text,
  created_at timestamptz default now()
);

-- ============================================
-- BODY METRICS
-- ============================================
create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  weight numeric,
  body_fat numeric,
  steps int,
  sleep_hours numeric,
  sleep_quality int,
  water_ml int,
  calories int,
  protein_g int,
  soreness int,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- ============================================
-- HABITS
-- ============================================
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  frequency text default 'daily',
  weight int default 1,
  category text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references public.habits(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  completed boolean default false,
  skip_reason text,
  unique(habit_id, date)
);

-- ============================================
-- FOCUS SESSIONS
-- ============================================
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date,
  duration_min int,
  tag text,
  distractions int default 0,
  flow_state boolean default false,
  focus_score int default 0,
  start_hour int,
  created_at timestamptz default now()
);

-- ============================================
-- DOPAMINE LOGS
-- ============================================
create table if not exists public.dopamine_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  type text,
  amount numeric,
  urge_intensity int,
  notes text,
  created_at timestamptz default now()
);

-- ============================================
-- GAMIFICATION
-- ============================================
create table if not exists public.user_xp (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  total_xp int default 0,
  level int default 1,
  current_streak int default 0,
  longest_streak int default 0,
  badges jsonb default '[]'
);

-- ============================================
-- WEEKLY REVIEWS
-- ============================================
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  week int,
  wins text,
  struggles text,
  next_week text,
  rating int default 3,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
alter table public.profiles enable row level security;
alter table public.user_config enable row level security;
alter table public.daily_logs enable row level security;
alter table public.dsa_problems enable row level security;
alter table public.time_entries enable row level security;
alter table public.body_metrics enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.dopamine_logs enable row level security;
alter table public.user_xp enable row level security;
alter table public.weekly_reviews enable row level security;

-- Profiles: users can read/update only their own
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Generic policies for all other tables
do $$
declare
  t text;
begin
  for t in select unnest(array[
    'user_config', 'daily_logs', 'dsa_problems', 'time_entries',
    'body_metrics', 'habits', 'habit_completions', 'focus_sessions',
    'dopamine_logs', 'user_xp', 'weekly_reviews'
  ]) loop
    execute format('create policy "Users can select own %1$s" on public.%1$s for select using (auth.uid() = user_id)', t);
    execute format('create policy "Users can insert own %1$s" on public.%1$s for insert with check (auth.uid() = user_id)', t);
    execute format('create policy "Users can update own %1$s" on public.%1$s for update using (auth.uid() = user_id)', t);
    execute format('create policy "Users can delete own %1$s" on public.%1$s for delete using (auth.uid() = user_id)', t);
  end loop;
end;
$$;

-- ============================================
-- INDEXES
-- ============================================
create index if not exists idx_daily_logs_user_date on public.daily_logs(user_id, date);
create index if not exists idx_dsa_problems_user_date on public.dsa_problems(user_id, date);
create index if not exists idx_body_metrics_user_date on public.body_metrics(user_id, date);
create index if not exists idx_focus_sessions_user_date on public.focus_sessions(user_id, date);
create index if not exists idx_dopamine_logs_user_date on public.dopamine_logs(user_id, date);
create index if not exists idx_habits_user on public.habits(user_id);
create index if not exists idx_habit_completions_user_date on public.habit_completions(user_id, date);
