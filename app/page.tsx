import { SiteNav } from '@/components/site-nav'
import { Hero } from '@/components/hero'
import { Vision } from '@/components/vision'
import { SubProjects } from '@/components/sub-projects'
import { ImpactGrid } from '@/components/impact-grid'
import { DualCta } from '@/components/dual-cta'
import { SiteFooter } from '@/components/site-footer'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: projectRows }, { data: { user } }] = await Promise.all([
    supabase.from('sub_projects').select('id,title,slug,summary,status,category,tech_stack,countries,repo_url,contributor_count,created_at').order('created_at', { ascending: false }),
    supabase.auth.getUser(),
  ])
  const statusPriority: Record<string, number> = { Active: 0, 'In Incubation': 1, Brainstorming: 2 }
  const projects = (projectRows ?? []).sort((a, b) =>
    (statusPriority[a.status] ?? 3) - (statusPriority[b.status] ?? 3) ||
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
  let memberProjectIds: string[] = []
  if (user) {
    const { data: memberships } = await supabase.from('project_members').select('project_id').eq('user_id', user.id)
    memberProjectIds = (memberships ?? []).map((membership) => membership.project_id)
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main>
        <Hero />
        <Vision />
        <SubProjects projects={projects ?? []} memberProjectIds={memberProjectIds} />
        <ImpactGrid projectCount={projects.length} />
        <DualCta />
      </main>
      <SiteFooter />
    </div>
  )
}
