import Link from 'next/link'
import { ArrowLeftIcon, ArrowUpRightIcon, UsersRoundIcon } from 'lucide-react'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ProjectMembershipButton } from '@/components/project-membership-button'
import { SiteFooter } from '@/components/site-footer'
import { SiteNav } from '@/components/site-nav'
import { createClient } from '@/lib/supabase/server'
import { cn } from '@/lib/utils'

type ProjectPageProps = { params: Promise<{ slug: string }> }
const STATUS_STYLES: Record<string, string> = {
  Active: 'border-verdant/40 bg-verdant/10 text-verdant',
  'In Incubation': 'border-primary/40 bg-primary/10 text-primary',
  Brainstorming: 'border-border bg-muted text-muted-foreground',
}

function safeRepository(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const supabase = await createClient()
  const [{ data: project }, { data: { user } }] = await Promise.all([
    supabase.from('sub_projects').select('id,title,slug,summary,status,category,tech_stack,countries,repo_url,contributor_count,steward_id').eq('slug', slug).maybeSingle(),
    supabase.auth.getUser(),
  ])
  if (!project) notFound()

  const [{ data: stewardRows }, membershipResult] = await Promise.all([
    supabase.rpc('get_project_steward_name', { p_project_id: project.id }),
    user ? supabase.from('project_members').select('project_id').eq('user_id', user.id).eq('project_id', project.id).maybeSingle() : Promise.resolve({ data: null, error: null }),
  ])
  const repo = safeRepository(project.repo_url)
  const stewardName = stewardRows?.[0]?.full_name as string | undefined
  const initialMember = Boolean(membershipResult.data)

  return <div className="min-h-screen bg-background"><SiteNav /><main className="mx-auto w-full max-w-5xl px-5 py-12 lg:px-8 lg:py-20">
    <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"><ArrowLeftIcon aria-hidden="true" className="size-4" />All sub-projects</Link>
    <article className="mt-8"><Card className="glow-border overflow-hidden bg-card/70"><CardHeader className="gap-5 border-b border-border p-6 sm:p-9"><div className="flex flex-wrap items-center gap-3"><Badge variant="outline" className={cn('h-6 font-mono text-[0.65rem] tracking-[0.12em] uppercase', STATUS_STYLES[project.status] ?? STATUS_STYLES.Brainstorming)}>{project.status}</Badge><Badge variant="secondary">{project.category}</Badge></div><CardTitle className="max-w-3xl font-display text-3xl leading-tight tracking-tight sm:text-4xl">{project.title}</CardTitle><p className="max-w-3xl text-base leading-relaxed text-muted-foreground">{project.summary}</p><div className="flex flex-wrap items-center gap-4 pt-1"><span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><UsersRoundIcon aria-hidden="true" className="size-4" />{project.contributor_count} contributors</span><ProjectMembershipButton projectId={project.id} initialMember={initialMember} initialCount={project.contributor_count} />{repo && <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">View Repo<ArrowUpRightIcon aria-hidden="true" className="size-4" /><span className="sr-only"> (opens in a new tab)</span></a>}</div></CardHeader>
      <CardContent className="grid gap-8 p-6 sm:grid-cols-2 sm:p-9"><section aria-labelledby="project-stack-heading"><h2 id="project-stack-heading" className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">Tech stack</h2><div className="mt-3 flex flex-wrap gap-2">{project.tech_stack.length ? project.tech_stack.map((tool) => <Badge key={tool} variant="secondary" className="font-mono text-xs">{tool}</Badge>) : <p className="text-sm text-muted-foreground">Not specified yet.</p>}</div></section><section aria-labelledby="project-countries-heading"><h2 id="project-countries-heading" className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">Countries</h2><div className="mt-3 flex flex-wrap gap-2">{project.countries.length ? project.countries.map((country) => <Badge key={country} variant="outline">{country}</Badge>) : <p className="text-sm text-muted-foreground">Not specified yet.</p>}</div></section><section aria-labelledby="project-steward-heading" className="sm:col-span-2"><h2 id="project-steward-heading" className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">Project steward</h2><p className="mt-3 text-sm text-foreground">{stewardName ?? 'A community steward will be assigned.'}</p></section></CardContent>
    </Card></article>
  </main><SiteFooter /></div>
}
