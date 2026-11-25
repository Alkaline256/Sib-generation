begin;

drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own unlocked profile" on public.profiles;

create policy members_insert_own_unlocked_profile on public.profiles
  for insert to authenticated
  with check (
    auth.uid() = coalesce(user_id, id)
    and role = 'learner'
    and is_giant = false
    and is_locked = false
  );

create policy members_update_own_unlocked_profile on public.profiles
  for update to authenticated
  using (
    auth.uid() = coalesce(user_id, id)
    and is_giant = false
    and is_locked = false
  )
  with check (
    auth.uid() = coalesce(user_id, id)
    and is_giant = false
    and is_locked = false
  );

commit;
