begin;

drop policy if exists avatars_owner_select on storage.objects;
drop policy if exists avatars_owner_insert on storage.objects;
drop policy if exists avatars_owner_update on storage.objects;

create policy avatars_owner_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'Avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy avatars_owner_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'Avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy avatars_owner_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'Avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'Avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
