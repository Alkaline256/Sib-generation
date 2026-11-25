'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpRightIcon, CheckIcon, LoaderCircleIcon, LogOutIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'

type Profile = { full_name: string; country: string | null; role: string; skills: string[] | null; github_url: string | null; bio: string | null }
type Application = { id: string; track: string; experience_level: string; status: string; created_at: string }
type Project = { id: string; title: string; slug: string; summary: string; status: string; category: string; repo_url: string | null; role: string }

export function DashboardContent({ userId, email, profile, applications, projects, loadError, profileLoadError }: { userId: string; email: string; profile: Profile | null; applications: Application[]; projects: Project[]; loadError: boolean; profileLoadError: boolean }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [feedback, setFeedback] = React.useState('')

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setFeedback('')
    const form = new FormData(event.currentTarget)
    const full_name = String(form.get('full_name') ?? '').trim()
    const country = String(form.get('country') ?? '').trim() || null
    if (!full_name || full_name.length > 120) {
      setPending(false)
      setFeedback('Enter a name between 1 and 120 characters.')
      return
    }
    const skills = String(form.get('skills') ?? '').split(',').map((item) => item.trim()).filter(Boolean).slice(0, 20)
    const githubInput = String(form.get('github_url') ?? '').trim()
    let github_url: string | null = null
    if (githubInput) {
      try {
        const parsed = new URL(githubInput)
        if (parsed.protocol !== 'https:' || !['github.com', 'www.github.com'].includes(parsed.hostname)) throw new Error()
        github_url = parsed.href
      } catch {
        setPending(false)
        setFeedback('Enter a valid https://github.com profile URL.')
        return
      }
    }
    const bio = String(form.get('bio') ?? '').trim() || null

    try {
      const { error } = await createClient().from('profiles').upsert({
        id: userId,
        full_name,
        country,
        skills,
        github_url,
        bio,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' }).select('id').single()
      if (error) {
        setFeedback('Could not save your profile. Please try again.')
        return
      }
      setFeedback('Profile updated.')
      router.refresh()
    } catch {
      setFeedback('Could not save your profile. Please try again.')
    } finally {
      setPending(false)
    }
  }

  async function signOut() {
    try {
      const { error } = await createClient().auth.signOut()
      if (error) {
        setFeedback('Could not sign out. Please try again.')
        return
      }
      router.replace('/')
      router.refresh()
    } catch {
      setFeedback('Could not sign out. Please try again.')
    }
  }

  return <main className="mx-auto min-h-screen w-full max-w-6xl px-5 pb-20 pt-28 lg:px-8">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-8">
      <div><p className="font-mono text-xs uppercase tracking-[0.16em] text-primary">Member space</p><h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Your dashboard</h1><p className="mt-2 text-sm text-muted-foreground">Your profile, applications, and shared work in one place.</p></div>
      <Button variant="outline" onClick={signOut}><LogOutIcon data-icon="inline-start" />Sign out</Button>
    </div>
    {loadError && <p role="alert" className="mt-6 rounded-lg border border-border bg-card/70 px-4 py-3 text-sm text-muted-foreground">Some dashboard information could not be loaded. Refresh the page to try again.</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-2xl border border-border bg-card/50 p-6" aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="font-display text-xl font-semibold">Profile</h2><p className="mt-1 text-sm text-muted-foreground">Visible to the community where relevant.</p>
        {profileLoadError ? <p role="alert" className="mt-3 text-sm text-muted-foreground">We couldn&apos;t load your profile yet. You can still save your details or refresh to try again.</p> : !profile && <p role="status" className="mt-3 text-sm text-muted-foreground">Your profile is still initializing. Save your details to finish setting it up.</p>}
        <form className="mt-5 flex flex-col gap-4" onSubmit={saveProfile}>
          <label className="flex flex-col gap-2 text-sm font-medium">Full name<Input name="full_name" defaultValue={profile?.full_name ?? ''} maxLength={120} required /></label>
          <label className="flex flex-col gap-2 text-sm font-medium">Email<Input value={email} readOnly aria-readonly="true" /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="flex flex-col gap-2 text-sm font-medium">Country<Input name="country" defaultValue={profile?.country ?? ''} maxLength={100} /></label><div className="flex flex-col gap-2 text-sm font-medium"><span>Member type</span><p className="flex h-10 items-center"><Badge variant="secondary">{profile?.role ?? 'learner'}</Badge></p></div></div>
          <label className="flex flex-col gap-2 text-sm font-medium">Skills <span className="font-normal text-muted-foreground">(comma separated)</span><Input name="skills" defaultValue={profile?.skills?.join(', ') ?? ''} maxLength={500} placeholder="Product design, React, data science" /></label>
          <label className="flex flex-col gap-2 text-sm font-medium">GitHub profile<Input name="github_url" type="url" defaultValue={profile?.github_url ?? ''} placeholder="https://github.com/username" /></label>
          <label className="flex flex-col gap-2 text-sm font-medium">About you<Textarea name="bio" defaultValue={profile?.bio ?? ''} maxLength={600} rows={4} /></label>
          {feedback && <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{feedback}</p>}
          <Button type="submit" disabled={pending}>{pending && <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />}{pending ? 'Saving…' : 'Save profile'}{!pending && <CheckIcon data-icon="inline-end" />}</Button>
        </form>
      </section>
      <div className="flex flex-col gap-6">
        <section className="rounded-2xl border border-border bg-card/50 p-6" aria-labelledby="applications-heading"><div className="flex items-center justify-between gap-3"><h2 id="applications-heading" className="font-display text-xl font-semibold">Applications</h2><Badge variant="outline">{applications.length}</Badge></div>
          {applications.length ? <ul className="mt-4 flex flex-col divide-y divide-border">{applications.map((application) => <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium">{application.track}</p><p className="mt-1 text-xs text-muted-foreground">{application.experience_level} · {new Date(application.created_at).toLocaleDateString()}</p></div><Badge variant="secondary">{application.status}</Badge></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No applications yet. <a href="/#community" className="text-primary underline-offset-4 hover:underline">Explore cohort and mentor applications</a>.</p>}
        </section>
        <section className="rounded-2xl border border-border bg-card/50 p-6" aria-labelledby="projects-heading"><div className="flex items-center justify-between gap-3"><h2 id="projects-heading" className="font-display text-xl font-semibold">Projects you&apos;re building</h2><Badge variant="outline">{projects.length}</Badge></div>
          {projects.length ? <ul className="mt-4 flex flex-col divide-y divide-border">{projects.map((project) => <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><a href={`/projects/${encodeURIComponent(project.slug)}`} className="font-medium hover:text-primary">{project.title}</a><p className="mt-1 text-xs text-muted-foreground">{project.category} · {project.role}</p></div><div className="flex items-center gap-3"><Badge variant="secondary">{project.status}</Badge>{safeRepo(project.repo_url) && <a href={safeRepo(project.repo_url)!} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} repository`} className="text-muted-foreground hover:text-primary"><ArrowUpRightIcon className="size-4" /></a>}</div></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">You haven&apos;t joined a sub-project yet. <a href="/#projects" className="text-primary underline-offset-4 hover:underline">Browse open projects</a>.</p>}
        </section>
      </div>
    </div>
  </main>
}

function safeRepo(value: string | null) { if (!value) return null; try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null } catch { return null } }
