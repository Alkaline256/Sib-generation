-- 006_profiles_and_membership_hardening.sql
-- Makes profiles match what the Members UI expects
-- and ensures Join Squad works even for brand-new users.

-- 1. Extend profiles to match the Members / Giants UI
alter table public.profiles
  add column if not exists role_title text,
  add column if not exists avatar_type text not null default 'initials',
  add column if not exists avatar_value text not null default '',
  add column if not exists is_giant boolean not null default false,
  add column if not exists is_locked boolean not null default false,
  add column if not exists giant_title text,
  add column if not exists giant_rank integer;

-- Keep avatar_type constrained
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_avatar_type_check'
  ) then
    alter table public.profiles
      add constraint profiles_avatar_type_check
      check (avatar_type = any (array['initials', 'url', 'emoji']::text[]));
  end if;
end $$;

-- 2. Public read of profiles (needed for /members)
drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read on public.profiles
  for select to anon, authenticated
  using (true);

-- Users can still update only their own profile (role is already guarded)
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- 3. Harden set_project_membership so missing profile doesn't break Join Squad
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

  -- Ensure the actor has a profile row (covers edge cases where trigger didn't fire)
  insert into public.profiles (id, full_name)
  values (
    actor_id,
    coalesce(
      nullif(btrim((select raw_user_meta_data ->> 'full_name' from auth.users where id = actor_id)), ''),
      nullif(btrim((select raw_user_meta_data ->> 'name' from auth.users where id = actor_id)), ''),
      'New member'
    )
  )
  on conflict (id) do nothing;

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
