# Itsib Africa

Itsib Africa is a Next.js app backed by Supabase Auth and Postgres. Members can manage profiles, apply to cohorts, join or propose projects, and subscribe to the newsletter.

## Setup

### Environment variables

Set these in your deployment environment and local development environment:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key. If unavailable, the app supports `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` — optional redirect override for preview/development auth flows. If unset, auth redirects to the current origin at `/auth/callback`.

Never expose the Supabase service-role key to the browser or use it for client requests. The current browser, Server Component, and proxy clients use only the publishable/anon key; the server client uses Supabase SSR cookies, and normal access is governed by RLS. No service-role key references were found in app code.

`.env.local` is covered by the `.env*.local` ignore rule in `.gitignore`.

### Supabase Auth URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

- Set **Site URL** to `https://itsib.vercel.app`.
- Add `https://itsib.vercel.app/**` to **Redirect URLs** so confirmation and OAuth callbacks can reach `/auth/callback`.
- Add the local and preview callback URLs used by your environments (for local development, `http://localhost:3000/**`). Keep the allowlist limited to trusted origins.

The connected database inspection does not expose Supabase Auth URL Configuration, so these dashboard allowlist entries still need to be verified directly in **Authentication → URL Configuration**.
- For Google or GitHub OAuth, enable the provider in Supabase and set its provider-side callback URL to the callback URL shown in the Supabase provider settings.

## Important behavior and edge cases to test

The app currently has no Next.js Server Actions and no checked-in SQL migration or seed scripts. Its writes use the browser Supabase client, so validate unauthenticated behavior through those client/RPC calls and Supabase RLS—not by testing nonexistent server actions. The connected database reports five applied migrations; a fresh-database rerun was not performed because this repository has no migration/seed files to replay.

Read-only database inspection confirmed owner-scoped `profiles` and `cohort_applications` policies, a `sub_projects` insert policy requiring the signed-in user as steward, and a `set_project_membership` security-definer RPC that rejects a missing `auth.uid()`, has an empty search path, and uses `ON CONFLICT DO NOTHING`. The `project_members` table has a unique primary key on `(project_id, user_id)`; the catalog also contains a redundant second unique index on the same columns.

- **Unauthenticated writes:** sign out, then try to join/leave a project, submit a cohort application, propose a project, and update a profile. Each action should require authentication or be rejected by Supabase policies/RPC checks; no rows should be created or changed. Newsletter inserts are intentionally public and should be tested separately.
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
