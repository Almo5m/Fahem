-- For a project that already ran schema.sql before the curriculum track existed.
-- Safe to run once. After it, run the new schema.sql parts too (leaderboard and the words policy are replaced below).

alter table public.units add column if not exists track text not null default 'curriculum';
alter table public.units add column if not exists grade smallint;
alter table public.units add column if not exists term smallint;
alter table public.units alter column level drop not null;

-- Units that already exist were the old A1-B1 word lists: they become the remedial track.
update public.units set track = 'remedial' where grade is null and level is not null;

alter table public.units drop constraint if exists units_track_check;
alter table public.units add constraint units_track_check check (track in ('curriculum', 'remedial'));
alter table public.units drop constraint if exists units_grade_check;
alter table public.units add constraint units_grade_check check (grade in (1, 2, 3));
alter table public.units drop constraint if exists units_term_check;
alter table public.units add constraint units_term_check check (term in (1, 2));
alter table public.units drop constraint if exists units_shape_check;
alter table public.units add constraint units_shape_check
  check ((track = 'curriculum' and grade is not null and term is not null) or (track = 'remedial' and level is not null));

create table if not exists public.lessons (
  id text primary key,
  unit_id text not null references public.units (id) on delete cascade,
  title_ar text not null,
  title_en text not null default '',
  sort integer not null default 0
);
create index if not exists lessons_unit_idx on public.lessons (unit_id);
alter table public.lessons enable row level security;

alter table public.words add column if not exists lesson_id text references public.lessons (id) on delete set null;
alter table public.words add column if not exists sort integer not null default 0;

alter table public.profiles add column if not exists grade smallint check (grade in (1, 2, 3));
alter table public.profiles add column if not exists current_unit text;
alter table public.profiles drop constraint if exists profiles_current_unit_fkey;
alter table public.profiles add constraint profiles_current_unit_fkey foreign key (current_unit) references public.units (id) on delete set null;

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

grant select on public.lessons to authenticated;
grant all on public.lessons to service_role;

-- Leaderboard: each student sees only their own grade.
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

