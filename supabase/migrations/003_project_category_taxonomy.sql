update public.sub_projects
set category = case lower(btrim(category))
  when 'open source infra' then 'Open Source Infra'
  when 'open source infrastructure' then 'Open Source Infra'
  when 'open-source infrastructure' then 'Open Source Infra'
  when 'infrastructure' then 'Open Source Infra'
  when 'ai & data' then 'AI & Data'
  when 'ai and data' then 'AI & Data'
  when 'ai for agriculture' then 'AI & Data'
  when 'ai' then 'AI & Data'
  when 'agriculture' then 'AI & Data'
  when 'data' then 'AI & Data'
  when 'local tech hubs' then 'Local Tech Hubs'
  when 'community' then 'Local Tech Hubs'
  when 'language & data' then 'Language & Data'
  when 'language & data sovereignty' then 'Language & Data'
  when 'language and data sovereignty' then 'Language & Data'
  when 'civic & energy' then 'Civic & Energy'
  when 'civic technology' then 'Civic & Energy'
  when 'civic tech' then 'Civic & Energy'
  when 'energy' then 'Civic & Energy'
  else category
end
where category <> case lower(btrim(category))
  when 'open source infra' then 'Open Source Infra'
  when 'open source infrastructure' then 'Open Source Infra'
  when 'open-source infrastructure' then 'Open Source Infra'
  when 'infrastructure' then 'Open Source Infra'
  when 'ai & data' then 'AI & Data'
  when 'ai and data' then 'AI & Data'
  when 'ai for agriculture' then 'AI & Data'
  when 'ai' then 'AI & Data'
  when 'agriculture' then 'AI & Data'
  when 'data' then 'AI & Data'
  when 'local tech hubs' then 'Local Tech Hubs'
  when 'community' then 'Local Tech Hubs'
  when 'language & data' then 'Language & Data'
  when 'language & data sovereignty' then 'Language & Data'
  when 'language and data sovereignty' then 'Language & Data'
  when 'civic & energy' then 'Civic & Energy'
  when 'civic technology' then 'Civic & Energy'
  when 'civic tech' then 'Civic & Energy'
  when 'energy' then 'Civic & Energy'
  else category
end;

do $$
begin
  if exists (
    select 1
    from public.sub_projects
    where category not in ('Open Source Infra', 'AI & Data', 'Local Tech Hubs', 'Language & Data', 'Civic & Energy')
  ) then
    raise exception 'Found sub-project categories outside the supported taxonomy';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.sub_projects'::regclass
      and conname = 'sub_projects_category_check'
  ) then
    alter table public.sub_projects
      add constraint sub_projects_category_check
      check (category = any (array['Open Source Infra', 'AI & Data', 'Local Tech Hubs', 'Language & Data', 'Civic & Energy']::text[]));
  end if;
end;
$$;
