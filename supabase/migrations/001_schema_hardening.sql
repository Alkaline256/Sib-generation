-- Canonical, replayable schema for Itsib Africa.
-- Safe to apply to the connected schema: tables and constraints are created only when absent,
-- policies/triggers are replaced deterministically, and the only dropped index is redundant.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  country text,
  role text not null default 'learner',
  skills text[],
  github_url text,
  bio text,
  updated_at timestamptz not null default now(),
  constraint profiles_role_check check (role = any (array['learner', 'builder', 'steward', 'mentor']::text[]))
);

create table if not exists public.sub_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null,
  status text not null default 'Brainstorming',
  category text not null,
  tech_stack text[] not null,
  countries text[] not null,
  repo_url text,
  contributor_count integer not null default 0,
  steward_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint sub_projects_status_check check (status = any (array['Active', 'In Incubation', 'Brainstorming']::text[])),
  constraint sub_projects_contributor_count_check check (contributor_count >= 0)
);

create table if not exists public.project_members (
  project_id uuid not null references public.sub_projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'contributor',
  joined_at timestamptz not null default now(),
  constraint project_members_pkey primary key (project_id, user_id)
);

create table if not exists public.cohort_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  email text not null,
  country text not null,
  track text not null,
  experience_level text not null,
  motivation text not null,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  constraint cohort_applications_status_check check (status = any (array['submitted', 'under_review', 'accepted', 'waitlisted']::text[]))
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscribed_at timestamptz not null default now()
);

-- Add hardening constraints to an existing schema while keeping this file replayable on a fresh DB.
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.profiles'::regclass and conname = 'profiles_full_name_length_check') then
    alter table public.profiles add constraint profiles_full_name_length_check
      check (char_length(btrim(full_name)) between 1 and 120);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.profiles'::regclass and conname = 'profiles_bio_length_check') then
    alter table public.profiles add constraint profiles_bio_length_check
      check (bio is null or char_length(btrim(bio)) between 1 and 2000);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.profiles'::regclass and conname = 'profiles_github_url_https_check') then
    alter table public.profiles add constraint profiles_github_url_https_check
      check (github_url is null or (char_length(github_url) <= 2048 and github_url ~* '^https://[^/[:space:]?#]+([/?#][^[:space:]]*)?$'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.sub_projects'::regclass and conname = 'sub_projects_title_length_check') then
    alter table public.sub_projects add constraint sub_projects_title_length_check
      check (char_length(btrim(title)) between 1 and 160);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.sub_projects'::regclass and conname = 'sub_projects_summary_length_check') then
    alter table public.sub_projects add constraint sub_projects_summary_length_check
      check (char_length(btrim(summary)) between 1 and 2000);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.sub_projects'::regclass and conname = 'sub_projects_repo_url_https_check') then
    alter table public.sub_projects add constraint sub_projects_repo_url_https_check
      check (repo_url is null or (char_length(repo_url) <= 2048 and repo_url ~* '^https://[^/[:space:]?#]+([/?#][^[:space:]]*)?$'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.cohort_applications'::regclass and conname = 'cohort_applications_full_name_length_check') then
    alter table public.cohort_applications add constraint cohort_applications_full_name_length_check
      check (char_length(btrim(full_name)) between 1 and 120);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.cohort_applications'::regclass and conname = 'cohort_applications_motivation_length_check') then
    alter table public.cohort_applications add constraint cohort_applications_motivation_length_check
      check (char_length(btrim(motivation)) between 1 and 4000);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.cohort_applications'::regclass and conname = 'cohort_applications_user_track_key') then
    alter table public.cohort_applications add constraint cohort_applications_user_track_key unique (user_id, track);
  end if;
end;
$$;

create unique index if not exists newsletter_subscribers_email_normalized_key
  on public.newsletter_subscribers (lower(email));

-- The composite primary key already enforces this uniqueness; remove its redundant twin.
drop index if exists public.project_members_project_user_key;

alter table public.profiles enable row level security;
alter table public.sub_projects enable row level security;
alter table public.project_members enable row level security;
alter table public.cohort_applications enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Explicit least-privilege grants; service_role remains available only to trusted server-side code.
grant usage on schema public to anon, authenticated, service_role;
revoke all on table public.profiles, public.sub_projects, public.project_members,
  public.cohort_applications, public.newsletter_subscribers from public, anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select on table public.sub_projects to anon, authenticated;
grant insert on table public.sub_projects to authenticated;
grant select on table public.project_members to authenticated;
grant select, insert on table public.cohort_applications to authenticated;
grant insert (email) on table public.newsletter_subscribers to anon, authenticated;
grant all on table public.profiles, public.sub_projects, public.project_members,
  public.cohort_applications, public.newsletter_subscribers to service_role;

-- Recreate policies deterministically. Public newsletter submissions are intentional; reads are not.
drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id and role = 'learner');
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists sub_projects_public_read on public.sub_projects;
drop policy if exists sub_projects_insert_brainstorming on public.sub_projects;
create policy sub_projects_public_read on public.sub_projects
  for select to anon, authenticated using (true);
create policy sub_projects_insert_brainstorming on public.sub_projects
  for insert to authenticated
  with check (status = 'Brainstorming' and steward_id = auth.uid());

drop policy if exists project_members_read_own on public.project_members;
create policy project_members_read_own on public.project_members
  for select to authenticated using (user_id = auth.uid());

drop policy if exists cohort_applications_select_own on public.cohort_applications;
drop policy if exists cohort_applications_insert_own on public.cohort_applications;
drop policy if exists cohort_applications_update_own on public.cohort_applications;
create policy cohort_applications_select_own on public.cohort_applications
  for select to authenticated using (user_id = auth.uid());
create policy cohort_applications_insert_own on public.cohort_applications
  for insert to authenticated with check (user_id = auth.uid());

-- Users may update their own profile, but cannot self-assign or alter their role through the API.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() = old.id then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- Serialize membership mutations per project, so concurrent joins/leaves recalculate from a
-- committed, up-to-date membership set instead of racing on a cached increment/decrement.
create or replace function public.lock_project_membership_parent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform 1 from public.sub_projects where id = new.project_id for update;
    return new;
  elsif tg_op = 'DELETE' then
    perform 1 from public.sub_projects where id = old.project_id for update;
    return old;
  elsif old.project_id is distinct from new.project_id then
    if old.project_id < new.project_id then
      perform 1 from public.sub_projects where id = old.project_id for update;
      perform 1 from public.sub_projects where id = new.project_id for update;
    else
      perform 1 from public.sub_projects where id = new.project_id for update;
      perform 1 from public.sub_projects where id = old.project_id for update;
    end if;
  else
    perform 1 from public.sub_projects where id = new.project_id for update;
  end if;
  return new;
end;
$$;

-- Replace both historical counter triggers with one authoritative COUNT(*) trigger.
create or replace function public.sync_sub_project_contributor_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_project_id uuid;
  new_project_id uuid;
begin
  if tg_op <> 'INSERT' then
    old_project_id := old.project_id;
  end if;
  if tg_op <> 'DELETE' then
    new_project_id := new.project_id;
  end if;

  if old_project_id is not null and old_project_id is distinct from new_project_id then
    update public.sub_projects as projects
    set contributor_count = (
      select count(*)::integer
      from public.project_members as members
      where members.project_id = old_project_id
    )
    where projects.id = old_project_id;
  end if;

  if new_project_id is not null then
    update public.sub_projects as projects
    set contributor_count = (
      select count(*)::integer
      from public.project_members as members
      where members.project_id = new_project_id
    )
    where projects.id = new_project_id;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists project_members_adjust_contributor_count on public.project_members;
drop trigger if exists project_members_sync_contributor_count on public.project_members;
drop trigger if exists project_members_lock_parent on public.project_members;
drop function if exists public.adjust_sub_project_contributor_count();
update public.sub_projects as projects
set contributor_count = (
  select count(*)::integer
  from public.project_members as members
  where members.project_id = projects.id
);
create trigger project_members_lock_parent
  before insert or update or delete on public.project_members
  for each row execute function public.lock_project_membership_parent();
create trigger project_members_sync_contributor_count
  after insert or update or delete on public.project_members
  for each row execute function public.sync_sub_project_contributor_count();

-- Keep the idempotent RPC API. The trigger above is the sole source of truth for counts.
create or replace function public.set_project_membership(p_project_id uuid, p_join boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if not exists (select 1 from public.sub_projects where id = p_project_id) then
    raise exception 'Project not found' using errcode = 'P0002';
  end if;

  if p_join then
    insert into public.project_members (project_id, user_id)
    values (p_project_id, actor_id)
    on conflict (project_id, user_id) do nothing;
    return true;
  end if;

  delete from public.project_members
  where project_id = p_project_id and user_id = actor_id;
  return false;
end;
$$;

revoke all on function public.set_project_membership(uuid, boolean) from public, anon;
grant execute on function public.set_project_membership(uuid, boolean) to authenticated, service_role;
revoke all on function public.sync_sub_project_contributor_count() from public, anon, authenticated, service_role;
revoke all on function public.lock_project_membership_parent() from public, anon, authenticated, service_role;
revoke all on function public.guard_profile_role() from public, anon, authenticated, service_role;

-- Create one profile on signup and avoid letting untrusted metadata block Auth signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_github_url text := nullif(btrim(new.raw_user_meta_data ->> 'github_url'), '');
  requested_name text := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    'New member'
  );
begin
  insert into public.profiles (id, full_name, country, github_url)
  values (
    new.id,
    left(requested_name, 120),
    nullif(left(btrim(new.raw_user_meta_data ->> 'country'), 120), ''),
    case
      when requested_github_url is not null
        and char_length(requested_github_url) <= 2048
        and requested_github_url ~* '^https://[^/[:space:]?#]+([/?#][^[:space:]]*)?$'
      then requested_github_url
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user_profile();
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated, service_role;
