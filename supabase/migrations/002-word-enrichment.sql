-- For a project that already ran schema.sql before these columns existed.
alter table public.words add column if not exists memory_hook text;
alter table public.words add column if not exists synonyms text[] not null default '{}';
alter table public.words add column if not exists extra_examples jsonb not null default '[]';
