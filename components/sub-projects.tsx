'use client'

import * as React from 'react'
import { ArrowUpRightIcon, UsersRoundIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SectionHeading } from '@/components/section-heading'
import { JoinDialog } from '@/components/join-dialog'
import { ProjectMembershipButton } from '@/components/project-membership-button'
import { cn } from '@/lib/utils'

type Project = { id: string; title: string; slug: string; summary: string; status: string; category: string; tech_stack: string[]; countries: string[]; repo_url: string | null; contributor_count: number }
const STATUS_STYLES: Record<string, string> = { Active: 'border-verdant/40 bg-verdant/10 text-verdant', 'In Incubation': 'border-primary/40 bg-primary/10 text-primary', Brainstorming: 'border-border bg-muted text-muted-foreground' }

function safeRepository(value: string | null) {
  if (!value) return null
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null } catch { return null }
}

function ProjectCard({ project, initialMember }: { project: Project; initialMember: boolean }) {
  const repo = safeRepository(project.repo_url)
  return <Card className="glow-border group flex h-full flex-col justify-between gap-5 bg-card/60 ring-border transition-colors duration-300 hover:bg-card">
    <CardHeader className="gap-3"><div className="flex items-center justify-between gap-3"><Badge variant="outline" className={cn('h-6 font-mono text-[0.65rem] tracking-[0.12em] uppercase', STATUS_STYLES[project.status] ?? STATUS_STYLES.Brainstorming)}>{project.status}</Badge>{repo && <a href={repo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} repository in a new tab`} className="rounded-sm text-muted-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"><ArrowUpRightIcon aria-hidden="true" className="size-4" /></a>}</div><CardTitle className="font-display text-lg tracking-tight">{project.title}</CardTitle><p className="text-sm leading-relaxed text-muted-foreground">{project.summary}</p></CardHeader>
    <CardContent><div className="flex flex-wrap gap-2 pb-4">{project.tech_stack.map((tool) => <span key={tool} className="rounded-md bg-muted px-2 py-1 font-mono text-[0.7rem] text-muted-foreground">{tool}</span>)}</div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><UsersRoundIcon className="size-3.5" aria-hidden="true" />{project.contributor_count} contributors</span><span className="font-mono text-xs tracking-wide text-muted-foreground">{project.countries.join(' · ')}</span><ProjectMembershipButton projectId={project.id} initialMember={initialMember} /></div></CardContent>
  </Card>
}

export function SubProjects({ projects, memberProjectIds = [] }: { projects: Project[]; memberProjectIds?: string[] }) {
  const [status, setStatus] = React.useState('all')
  const [category, setCategory] = React.useState('all')
  const categories = Array.from(new Set(projects.map((project) => project.category))).sort()
  const statuses = Array.from(new Set(projects.map((project) => project.status))).sort()
  const visible = projects.filter((project) => (status === 'all' || project.status === status) && (category === 'all' || project.category === category))
  return <section id="sub-projects" className="relative scroll-mt-20 border-y border-border bg-card/25 py-20 lg:py-28"><div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"><SectionHeading eyebrow="Member-driven work" title="Sub-projects, owned by the people building them" description="Every sub-project starts as a community idea. Browse open work, find your people, and build across borders." /><JoinDialog track="lead"><Button variant="outline" size="lg" className="shrink-0">Propose a sub-project<ArrowUpRightIcon data-icon="inline-end" /></Button></JoinDialog></div>
    <div className="mt-9 flex flex-wrap gap-3"><label className="flex flex-col gap-1.5 text-xs text-muted-foreground">Status<select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 min-w-44 rounded-lg border border-input bg-background px-3 text-sm text-foreground"><option value="all">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted-foreground">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 min-w-48 rounded-lg border border-input bg-background px-3 text-sm text-foreground"><option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}</select></label></div>
    {visible.length ? <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((project) => <ProjectCard key={project.id} project={project} initialMember={memberProjectIds.includes(project.id)} />)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No projects match these filters yet.</div>}
  </div></section>
}
