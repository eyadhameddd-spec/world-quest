create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null default 'Explorer' check (char_length(username) between 2 and 20),
  avatar text not null default '🧭' check (char_length(avatar) <= 8),
  -- Player-owned save data. Never used for rankings.
  progress jsonb not null default '{}'::jsonb check (pg_column_size(progress) < 200000),
  updated_at timestamptz not null default now()
);

-- Written only by the server (service role) after it re-scores the answers.
create table public.game_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  seed bigint not null,
  mode text not null check (mode in ('flags','capitals','shapes','trivia','rush')),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  continent text not null default '',
  correct int not null check (correct >= 0),
  total int not null check (total >= correct),
  xp int not null check (xp between 0 and 20000),
  countries text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, seed, mode, difficulty, continent)
);
create index game_sessions_period on public.game_sessions (created_at, user_id);

alter table public.profiles enable row level security;
alter table public.game_sessions enable row level security;

create policy "read own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = user_id);
create policy "update own profile" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read own sessions" on public.game_sessions for select using (auth.uid() = user_id);

grant select, insert, update on public.profiles to authenticated;
grant select on public.game_sessions to authenticated;

-- Exposes only public columns, aggregated from validated sessions.
create function public.leaderboard(period text default 'all')
returns table (user_id uuid, username text, avatar text, xp bigint, countries bigint)
language sql stable security definer set search_path = public as $$
  with s as (
    select * from game_sessions
    where case period
      when 'week' then created_at >= date_trunc('week', now() at time zone 'utc') at time zone 'utc'
      when 'month' then created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc'
      else true end
  ),
  totals as (select s.user_id, sum(s.xp) as xp from s group by s.user_id),
  found as (select s.user_id, count(distinct c) as countries from s cross join unnest(s.countries) as c group by s.user_id)
  select t.user_id, p.username, p.avatar, t.xp, coalesce(f.countries, 0)
  from totals t join profiles p on p.user_id = t.user_id left join found f on f.user_id = t.user_id
  order by t.xp desc, p.username
  limit 100
$$;
revoke all on function public.leaderboard(text) from public;
grant execute on function public.leaderboard(text) to anon, authenticated;
