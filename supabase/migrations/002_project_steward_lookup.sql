create or replace function public.get_project_steward_name(p_project_id uuid)
returns table (full_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select profiles.full_name
  from public.sub_projects as projects
  join public.profiles as profiles on profiles.id = projects.steward_id
  where projects.id = p_project_id
  limit 1;
$$;

revoke all on function public.get_project_steward_name(uuid) from public, anon, authenticated;
grant execute on function public.get_project_steward_name(uuid) to anon, authenticated;
