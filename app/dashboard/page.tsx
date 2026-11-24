import { redirect } from 'next/navigation'
import { DashboardContent } from '@/components/dashboard-content'
import { SiteNav } from '@/components/site-nav'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=%2Fdashboard')

  const [profileResult, applicationResult, membershipResult] = await Promise.all([
    supabase.from('profiles').select('full_name,country,role,skills,github_url,bio').eq('id', user.id).maybeSingle(),
    supabase.from('cohort_applications').select('id,track,experience_level,status,created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('project_members').select('project_id,role').eq('user_id', user.id),
  ])
  const memberships = membershipResult.data ?? []
  const projectIds = memberships.map((membership) => membership.project_id)
  const projectResult = projectIds.length
    ? await supabase.from('sub_projects').select('id,title,slug,summary,status,category,repo_url').in('id', projectIds)
    : { data: [] }
  const roles = new Map(memberships.map((membership) => [membership.project_id, membership.role]))
  const projects = (projectResult.data ?? []).map((project) => ({ ...project, role: roles.get(project.id) ?? 'contributor' }))
  const loadError = Boolean(profileResult.error || applicationResult.error || membershipResult.error || ('error' in projectResult && projectResult.error))

  return <><SiteNav /><DashboardContent userId={user.id} email={user.email ?? ''} profile={profileResult.data} applications={applicationResult.data ?? []} projects={projects} loadError={loadError} profileLoadError={Boolean(profileResult.error)} /></>
}
