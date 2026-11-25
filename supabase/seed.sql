insert into public.sub_projects (title, slug, summary, status, category, tech_stack, countries, repo_url)
values
  (
    'Baobab Infra',
    'baobab-infra',
    'Build open, dependable digital infrastructure that African communities can maintain and grow together.',
    'Active',
    'Open Source Infra',
    array['Linux', 'Docker', 'Kubernetes'],
    array['Ghana', 'Kenya', 'Nigeria'],
    null
  ),
  (
    'Shamba Signal',
    'shamba-signal',
    'Explore practical data tools that help smallholder farmers make informed decisions and strengthen local food systems.',
    'In Incubation',
    'AI & Data',
    array['Python', 'PostgreSQL', 'Geospatial data'],
    array['Kenya', 'Uganda', 'Tanzania'],
    null
  ),
  (
    'Hub Mesh',
    'hub-mesh',
    'Connect community technology hubs to share learning, equipment, opportunities, and locally led projects.',
    'Active',
    'Local Tech Hubs',
    array['Next.js', 'TypeScript', 'PostgreSQL'],
    array['Ghana', 'Nigeria', 'Senegal'],
    null
  ),
  (
    'Lingua Sahel',
    'lingua-sahel',
    'Create community-centered language datasets and digital tools that help underrepresented Sahelian languages thrive online.',
    'In Incubation',
    'Language & Data',
    array['Python', 'Open Data', 'NLP'],
    array['Senegal', 'Mali', 'Niger'],
    null
  ),
  (
    'Grid Ledger',
    'grid-ledger',
    'Prototype transparent, community-owned data systems for tracking access to reliable and renewable energy.',
    'Brainstorming',
    'Civic & Energy',
    array['TypeScript', 'PostgreSQL', 'Data visualization'],
    array['Kenya', 'Rwanda', 'South Africa'],
    null
  ),
  (
    'Siblings Board',
    'siblings-board',
    'Give members a shared space to coordinate community priorities, find collaborators, and keep collective work moving.',
    'Brainstorming',
    'Local Tech Hubs',
    array['Next.js', 'TypeScript', 'Supabase'],
    array['Ghana', 'Kenya', 'Nigeria'],
    null
  )
on conflict (slug) do nothing;
