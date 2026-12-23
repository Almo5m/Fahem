-- فاهم: database schema.
-- Run once in the Supabase SQL editor. Safe to re-run: every statement is idempotent.
--
-- Security model:
--   * Row Level Security is on for every table.
--   * Signed-in students can only READ their own rows (and published words).
--   * Every WRITE goes through the Next.js server using the service role key, after the server
--     has verified who the user is. Students cannot write to any table directly from the browser.

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  role text not null default 'student' check (role in ('student', 'admin')),
  weekly_target integer not null default 100 check (weekly_target between 10 and 700),
  rank_key text check (rank_key in ('beginner', 'striver', 'fahem', 'skilled', 'expert')),
  grade smallint check (grade in (1, 2, 3)),
  current_unit text,
  onboarded boolean not null default false,
  hidden_from_ranking boolean not null default false,
  show_bo boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 60)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------- content
create table if not exists public.units (
  id text primary key,
  track text not null default 'curriculum' check (track in ('curriculum', 'remedial')),
  grade smallint check (grade in (1, 2, 3)),
  term smallint check (term in (1, 2)),
  level text check (level in ('A1', 'A2', 'B1')),
  title_ar text not null,
  title_en text not null,
  sort integer not null default 0,
  -- A curriculum unit belongs to a grade and a term. A remedial unit belongs to a level.
  check ((track = 'curriculum' and grade is not null and term is not null) or (track = 'remedial' and level is not null))
);

alter table public.profiles drop constraint if exists profiles_current_unit_fkey;
alter table public.profiles add constraint profiles_current_unit_fkey foreign key (current_unit) references public.units (id) on delete set null;

create table if not exists public.lessons (
  id text primary key,
  unit_id text not null references public.units (id) on delete cascade,
  title_ar text not null,
  title_en text not null default '',
  sort integer not null default 0
);
create index if not exists lessons_unit_idx on public.lessons (unit_id);

create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  unit_id text not null references public.units (id) on delete cascade,
  lesson_id text references public.lessons (id) on delete set null,
  sort integer not null default 0,
  term text not null check (char_length(term) between 1 and 80),
  pos text not null default 'noun',
  meaning_ar text not null check (char_length(meaning_ar) between 1 and 200),
  example_en text,
  example_ar text,
  situation_en text,
  situation_ar text,
  memory_hook text,
  synonyms text[] not null default '{}',
  extra_examples jsonb not null default '[]',
  status text not null default 'draft' check (status in ('draft', 'review', 'published')),
  created_at timestamptz not null default now(),
  unique (unit_id, term)
);
create index if not exists words_status_idx on public.words (status);
create index if not exists words_unit_idx on public.words (unit_id);

-- ---------------------------------------------------------------- student progress
create table if not exists public.user_words (
  user_id uuid not null references auth.users (id) on delete cascade,
  word_id uuid not null references public.words (id) on delete cascade,
  box integer not null default 1 check (box between 0 and 5),
  streak integer not null default 0,
  due_at timestamptz not null,
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  mastered boolean not null default false,
  learned_on date not null,
  last_reviewed_at timestamptz,
  primary key (user_id, word_id)
);
create index if not exists user_words_due_idx on public.user_words (user_id, due_at);

create table if not exists public.study_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  new_words integer not null default 0,
  reviews integer not null default 0,
  primary key (user_id, day)
);

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  word_id uuid not null references public.words (id) on delete cascade,
  kind text not null check (kind in ('ar2en', 'en2ar', 'mcq', 'listening', 'pronunciation')),
  correct boolean not null,
  day date not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_day_idx on public.attempts (user_id, day);

create table if not exists public.point_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  points integer not null check (points >= 0),
  reason text not null,
  ref text not null,
  day date not null,
  created_at timestamptz not null default now()
);
-- One award per student, per word and exercise, per day: repeating an exercise never earns twice.
create unique index if not exists point_events_once_idx on public.point_events (user_id, ref, day);
create index if not exists point_events_day_idx on public.point_events (day, user_id);

create table if not exists public.placement_results (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  score integer not null,
  total integer not null,
  percent integer not null,
  rank_key text not null,
  created_at timestamptz not null default now()
);

-- Parent phone numbers: only the admin can read them. Students never see this table.
create table if not exists public.parent_contacts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  consent_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- row level security
alter table public.profiles enable row level security;
alter table public.units enable row level security;
alter table public.words enable row level security;
alter table public.lessons enable row level security;
alter table public.user_words enable row level security;
alter table public.study_days enable row level security;
alter table public.attempts enable row level security;
alter table public.point_events enable row level security;
alter table public.placement_results enable row level security;
alter table public.parent_contacts enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create or replace function public.my_grade()
returns smallint
language sql
stable
security definer
set search_path = public
as $$
  select grade from public.profiles where id = auth.uid();
$$;

drop policy if exists lessons_read on public.lessons;
create policy lessons_read on public.lessons for select to authenticated using (true);

drop policy if exists units_read on public.units;
create policy units_read on public.units for select to authenticated using (true);

drop policy if exists words_read on public.words;
create policy words_read on public.words for select to authenticated
  using (
    public.is_admin()
    or (
      status = 'published'
      and exists (
        select 1 from public.units u
        where u.id = words.unit_id and u.track = 'curriculum' and u.grade = public.my_grade()
      )
    )
  );

drop policy if exists user_words_read on public.user_words;
create policy user_words_read on public.user_words for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists study_days_read on public.study_days;
create policy study_days_read on public.study_days for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists point_events_read on public.point_events;
create policy point_events_read on public.point_events for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists placement_results_read on public.placement_results;
create policy placement_results_read on public.placement_results for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists parent_contacts_read on public.parent_contacts;
create policy parent_contacts_read on public.parent_contacts for select to authenticated
  using (public.is_admin());

-- Reads only: remove every write privilege from the browser-facing roles.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;

-- The server (service role key) does all writes. Granted explicitly so it never depends on project defaults.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- ---------------------------------------------------------------- leaderboard
-- Each student only sees the ranking of their own grade.
-- period: 'week' (Saturday to Friday, Cairo time) or 'all'.
create or replace function public.leaderboard(p_period text default 'week')
returns table (place bigint, display_name text, points bigint, mastered bigint, is_me boolean)
language sql
stable
security definer
set search_path = public
as $$
  with bounds as (
    select case
      when p_period = 'week'
        then (now() at time zone 'Africa/Cairo')::date
             - ((extract(dow from (now() at time zone 'Africa/Cairo')::date)::int + 1) % 7)
      else date '1970-01-01'
    end as since
  ),
  totals as (
    select pe.user_id, sum(pe.points)::bigint as points
    from public.point_events pe, bounds b
    where pe.day >= b.since
    group by pe.user_id
  ),
  ranked as (
    select
      p.id,
      p.display_name,
      t.points,
      (select count(*) from public.user_words uw where uw.user_id = p.id and uw.mastered)::bigint as mastered,
      row_number() over (order by t.points desc, p.created_at asc) as place
    from totals t
    join public.profiles p on p.id = t.user_id
    where p.role = 'student' and not p.hidden_from_ranking and t.points > 0
      and p.grade is not null and p.grade = (select grade from public.profiles where id = auth.uid())
  )
  select r.place, r.display_name, r.points, r.mastered, (r.id = auth.uid()) as is_me
  from ranked r
  where r.place <= 50 or r.id = auth.uid()
  order by r.place;
$$;

revoke all on function public.leaderboard(text) from public, anon;
grant execute on function public.leaderboard(text) to authenticated;

-- ---------------------------------------------------------------- first admin
-- After you sign up once, run this with your own email to become the admin:
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'YOUR_EMAIL');
