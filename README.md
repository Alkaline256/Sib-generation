# Itsib Africa

Itsib Africa is a Next.js app backed by Supabase Auth and Postgres. Members can manage profiles, apply to cohorts, join or propose projects, and subscribe to the newsletter.

## Setup

### Environment variables

Set these in your deployment environment and local development environment:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key. If unavailable, the app supports `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` — optional redirect override for preview/development auth flows. If unset, auth redirects to the current origin at `/auth/callback`.

Never expose the Supabase service-role key to the browser or use it for client requests.

### Supabase Auth URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

- Set **Site URL** to `https://itsib.vercel.app`.
- Add `https://itsib.vercel.app/**` to **Redirect URLs** so confirmation and OAuth callbacks can reach `/auth/callback`.
- Add the local and preview callback URLs used by your environments (for local development, `http://localhost:3000/**`). Keep the allowlist limited to trusted origins.
- For Google or GitHub OAuth, enable the provider in Supabase and set its provider-side callback URL to the callback URL shown in the Supabase provider settings.

## Important behavior and edge cases to test

- **Unauthenticated writes:** sign out, then try to join/leave a project, submit a cohort application, propose a project, and update a profile. Each action should require authentication or be rejected by Supabase policies/RPC checks; no rows should be created or changed.
- **Duplicate project joins:** join the same project repeatedly or send concurrent join requests. Membership should remain a single `(project_id, user_id)` row and the contributor count should not increment twice. Leaving should remove only the current user’s membership.
- **Invalid repository URLs:** project repository links should render only for valid `https://` URLs; reject or hide `http:`, `javascript:`, malformed, and other non-HTTPS values.
- **Newsletter duplicates:** submitting an already-subscribed email should show the duplicate state, not create another row.
- **Post-migration verification:** run the read-only queries below after applying schema/policy migrations. Membership duplicates should return no rows; expected policies, triggers, and the RPC should be present.

```sql
-- Duplicate memberships: expect zero rows.
select project_id, user_id, count(*)
from public.project_members
group by project_id, user_id
having count(*) > 1;

-- Confirm key RLS policies.
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'project_members', 'cohort_applications', 'sub_projects', 'newsletter_subscribers')
order by tablename, policyname;

-- Confirm auth profile triggers.
select t.tgname, p.proname
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid = c.relnamespace
join pg_proc p on p.oid = t.tgfoid
where not t.tgisinternal
  and n.nspname = 'auth'
  and c.relname = 'users';

-- Confirm the membership RPC exists and is security-definer.
select p.proname, p.prosecdef
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'set_project_membership';
```
