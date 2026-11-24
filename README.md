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

## Database schema and migrations

- `supabase/migrations/001_schema_hardening.sql` is the canonical baseline for the five public tables, constraints, indexes, RLS policies, signup/profile trigger, role guard, membership RPC, and count synchronization trigger. It can initialize a fresh Supabase database and is written to safely reconcile the current schema.
- `supabase/seed.sql` is intentionally empty: profiles belong to Auth identities, and there are no reference/lookup rows to seed. Keep real user/project data out of fixture files.
- The hardening migration enforces trimmed text bounds: names 1–120 characters, bio 1–2,000, title 1–160, summary 1–2,000, motivation 1–4,000. `github_url` and `repo_url` must be valid-looking HTTPS URLs no longer than 2,048 characters. Cohort applications are unique by `(user_id, track)`.
- Profile self-inserts are limited to the `learner` role; a `BEFORE UPDATE` trigger prevents a user from changing their own role. Cohort applications are read/insert-only for the owner. Public newsletter submissions remain insert-only.

The connected database had five historical migrations (including two with the same name) but no corresponding SQL files in this repository. The checked-in baseline consolidates the current schema; it does not recreate that historical migration ledger. Validate it on a fresh Supabase environment before using it as the sole source for future migration history.

The app has no Next.js Server Actions; its writes use the browser Supabase client and RPCs, so validate unauthenticated behavior through those calls and RLS. Read-only database inspection confirmed the existing owner-scoped policies, and the existing membership RPC rejects a missing `auth.uid()`. The `project_members` table has a unique primary key on `(project_id, user_id)` plus a redundant unique index, which the baseline drops. The baseline also removes the duplicate counter trigger and recomputes counts from membership rows.

- **Unauthenticated writes:** sign out, then try to join/leave a project, submit a cohort application, propose a project, and update a profile. Each action should require authentication or be rejected by Supabase policies/RPC checks; no rows should be created or changed. Newsletter inserts are intentionally public and should be tested separately.
- **Duplicate project joins:** join the same project repeatedly or send concurrent join requests. Membership should remain a single `(project_id, user_id)` row and the contributor count should match `COUNT(*)`. Leaving should remove only the current user’s membership.
- **Profile role tampering:** attempt to insert a profile with `role = 'steward'` and to update your own role. The insert policy must reject the first; the trigger must preserve the old role on update.
- **Duplicate cohort applications:** submit twice for the same track; the unique `(user_id, track)` constraint must reject the duplicate.
- **Invalid text and URLs:** overlong/blank text and malformed, `http:`, or `javascript:` repository/profile URLs should be rejected by constraints; valid `https://` URLs should persist.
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
