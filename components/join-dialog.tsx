'use client'

import * as React from 'react'
import { ArrowRightIcon, CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'

export type JoinTrack = 'lead' | 'learn' | 'mentor'
const PROJECT_CATEGORIES = ['Open Source Infra', 'AI & Data', 'Local Tech Hubs', 'Language & Data', 'Civic & Energy']
const MENTOR_AREAS = ['Engineering & data', 'Product design', 'Cybersecurity', 'Cloud and DevOps', 'Career development']

function makeProjectSlug(title: string, suffix?: string) {
  const base = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'community-project'
  if (!suffix) return base
  return `${base.slice(0, 60 - suffix.length - 1).replace(/-+$/g, '')}-${suffix}`
}

function isValidHttpsUrl(value: string) {
  if (!value) return true
  if (value.length > 2048 || !/^https:\/\//i.test(value)) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}

export function JoinDialog({ track, children }: { track: JoinTrack; children: React.ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')
  const isProposal = track === 'lead'
  const isMentor = track === 'mentor'

  async function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setOpen(false)
      setSubmitted(false)
      setError('')
      return
    }
    try {
      const { data: { user }, error: authError } = await createClient().auth.getUser()
      if (authError || !user) {
        router.push(isProposal ? '/login?next=%2F%23projects' : '/login?next=%2F%23community')
        return
      }
      setOpen(true)
    } catch {
      router.push(isProposal ? '/login?next=%2F%23projects' : '/login?next=%2F%23community')
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const client = createClient()
      const { data: { user }, error: authError } = await client.auth.getUser()
      if (!user) {
        router.push(isProposal ? '/login?next=%2F%23projects' : '/login?next=%2F%23community')
        return
      }
      if (authError) throw authError

      if (isProposal) {
        const title = String(form.get('title') ?? '').trim()
        const category = String(form.get('category') ?? '').trim()
        const summary = String(form.get('summary') ?? '').trim()
        const tech_stack = String(form.get('tech_stack') ?? '').split(',').map((value) => value.trim()).filter(Boolean).slice(0, 12)
        const countries = String(form.get('countries') ?? '').split(',').map((value) => value.trim()).filter(Boolean).slice(0, 12)
        const repoValue = String(form.get('repo_url') ?? '').trim()
        const repo_url = repoValue || null

        if (!PROJECT_CATEGORIES.includes(category)) {
          setError('Choose one of the available project categories.')
          return
        }
        if (!isValidHttpsUrl(repoValue)) {
          setError('Repository links must be a valid HTTPS URL.')
          return
        }

        const baseSlug = makeProjectSlug(title)
        let insertError: { code?: string } | null = null
        let created = false
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const slug = attempt === 0 ? baseSlug : makeProjectSlug(title, crypto.randomUUID().slice(0, 7))
          const result = await client.from('sub_projects').insert({ title, slug, summary, status: 'Brainstorming', category, tech_stack, countries, repo_url, steward_id: user.id })
          if (!result.error) {
            created = true
            break
          }
          insertError = result.error
          if (result.error.code !== '23505') break
        }

        if (!created) {
          setError(insertError?.code === '23505' ? 'A project with a similar URL already exists. Please try a different title.' : 'We could not submit your idea. Please review the details and try again.')
          return
        }
      } else {
        const full_name = String(form.get('full_name') ?? '').trim()
        const country = String(form.get('country') ?? '').trim()
        const mentorArea = String(form.get('mentor_area') ?? '').trim()
        const trackName = isMentor ? `Mentor — ${mentorArea}` : String(form.get('cohort_track') ?? '').trim()
        const experience_level = isMentor ? 'Mentor' : String(form.get('experience_level') ?? '').trim()
        const motivation = String(form.get('motivation') ?? '').trim()
        if (!user.email) {
          setError('Add an email address to your account before applying.')
          return
        }
        const { error: insertError } = await client.from('cohort_applications').insert({ user_id: user.id, full_name, email: user.email, country, track: trackName, experience_level, motivation })
        if (insertError) {
          setError(insertError.code === '23505'
            ? isMentor
              ? 'You already have a mentor application for this area. You can follow its status in your dashboard.'
              : 'You already have an application for this cohort track. You can follow its status in your dashboard.'
            : 'We could not submit your application. Please try again.')
          return
        }
      }

      setSubmitted(true)
      router.refresh()
    } catch {
      setError(isProposal ? 'We could not submit your idea. Please review the details and try again.' : 'We could not submit your application. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return <Dialog open={open} onOpenChange={handleOpenChange}>
    <DialogTrigger render={children as React.ReactElement} />
    <DialogContent className="sm:max-w-lg">
      {submitted ? <div className="flex flex-col items-center gap-3 py-6 text-center"><span className="flex size-11 items-center justify-center rounded-full bg-verdant/15 text-verdant"><CheckIcon className="size-5" aria-hidden="true" /></span><DialogTitle className="font-display text-lg">{isProposal ? 'Idea submitted' : 'Application received'}</DialogTitle><DialogDescription className="max-w-sm">{isProposal ? 'Your project idea is now in Brainstorming. A steward will be in touch as the community reviews it.' : 'Your application is linked to your member profile. You can follow its status in your dashboard.'}</DialogDescription><DialogClose render={<Button variant="outline" size="lg" />}>Done</DialogClose></div> : <>
        <DialogHeader><Badge variant="outline" className="w-fit border-primary/30 font-mono text-[0.65rem] tracking-widest text-primary uppercase">{isProposal ? 'New sub-project' : isMentor ? 'Mentor application' : 'Cohort application'}</Badge><DialogTitle className="font-display text-xl tracking-tight">{isProposal ? 'Put an idea in motion' : isMentor ? 'Become a mentor' : 'Apply to a cohort'}</DialogTitle><DialogDescription>{isProposal ? 'Share an African technology challenge you want to solve with the community.' : isMentor ? 'Share your experience and how you would support the next generation of African tech talent.' : 'Your application is securely connected to your signed-in member account.'}</DialogDescription></DialogHeader>
        <form onSubmit={handleSubmit}><FieldGroup>
          {isProposal ? <>
            <Field><FieldLabel htmlFor="proposal-title">Project title</FieldLabel><Input id="proposal-title" name="title" minLength={3} maxLength={160} required placeholder="e.g. Community Health Data Exchange" /></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field><FieldLabel htmlFor="proposal-category">Category</FieldLabel><select id="proposal-category" name="category" required defaultValue="" className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="" disabled>Select a category</option>{PROJECT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></Field><Field><FieldLabel htmlFor="proposal-countries">Countries</FieldLabel><Input id="proposal-countries" name="countries" required placeholder="Kenya, Ghana" /></Field></div>
            <Field><FieldLabel htmlFor="proposal-stack">Skills or tools needed</FieldLabel><Input id="proposal-stack" name="tech_stack" placeholder="React, product design, research" /><FieldDescription>Separate multiple skills with commas.</FieldDescription></Field>
            <Field><FieldLabel htmlFor="proposal-repo">Repository URL <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel><Input id="proposal-repo" name="repo_url" type="url" maxLength={2048} placeholder="https://github.com/your-team/project" /></Field>
            <Field><FieldLabel htmlFor="proposal-summary">What will this project build?</FieldLabel><Textarea id="proposal-summary" name="summary" rows={4} minLength={20} maxLength={2000} required placeholder="Describe the problem and the change you want to make." /></Field>
          </> : <>
            <Field><FieldLabel htmlFor="application-name">Full name</FieldLabel><Input id="application-name" name="full_name" autoComplete="name" minLength={2} maxLength={120} required /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field><FieldLabel htmlFor="application-country">Country</FieldLabel><Input id="application-country" name="country" autoComplete="country-name" maxLength={100} required /></Field>
              {isMentor ? <Field><FieldLabel htmlFor="mentor-area">Mentorship area</FieldLabel><select id="mentor-area" name="mentor_area" required defaultValue="" className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="" disabled>Select an area</option>{MENTOR_AREAS.map((area) => <option key={area}>{area}</option>)}</select></Field> : <Field><FieldLabel htmlFor="application-track">Track</FieldLabel><select id="application-track" name="cohort_track" className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option>Software engineering</option><option>Data and AI</option><option>Product design</option><option>Cybersecurity</option><option>Cloud and DevOps</option></select></Field>}
            </div>
            {!isMentor && <Field><FieldLabel htmlFor="experience-level">Experience level</FieldLabel><select id="experience-level" name="experience_level" className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Career switcher</option></select></Field>}
            <Field><FieldLabel htmlFor="application-motivation">{isMentor ? 'How would you support learners?' : 'Why do you want to join?'}</FieldLabel><Textarea id="application-motivation" name="motivation" rows={3} minLength={20} maxLength={1500} required placeholder={isMentor ? 'Share the experience, perspective, or guidance you would bring.' : 'Tell us what you hope to learn or build.'} /></Field>
          </>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </FieldGroup><DialogFooter className="mt-4"><DialogClose render={<Button variant="ghost" size="lg" />}>Cancel</DialogClose><Button type="submit" size="lg" disabled={pending}>{pending && <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />}{pending ? 'Submitting…' : isProposal ? 'Submit idea' : 'Submit application'}{!pending && <ArrowRightIcon data-icon="inline-end" />}</Button></DialogFooter></form>
      </>}
    </DialogContent>
  </Dialog>
}
