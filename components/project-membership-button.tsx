'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircleIcon, LogInIcon, UserRoundPlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function ProjectMembershipButton({ projectId, initialMember }: { projectId: string; initialMember: boolean }) {
  const router = useRouter()
  const [member, setMember] = React.useState(initialMember)
  const [pending, setPending] = React.useState(false)
  async function toggleMembership() {
    setPending(true)
    const client = createClient()
    const { data: { user } } = await client.auth.getUser()
    if (!user) { window.location.href = '/login?next=%2Fdashboard'; return }
    const existing = await client.from('project_members').select('project_id').eq('project_id', projectId).eq('user_id', user.id).maybeSingle()
    if (existing.error) { setPending(false); return }
    const result = existing.data
      ? await client.from('project_members').delete().eq('project_id', projectId).eq('user_id', user.id)
      : await client.from('project_members').insert({ project_id: projectId, user_id: user.id })
    setPending(false)
    if (!result.error) { setMember(!existing.data); router.refresh() }
  }
  return <Button type="button" size="sm" variant={member ? 'outline' : 'secondary'} disabled={pending} onClick={toggleMembership} aria-label={member ? 'Leave project' : 'Join project'}>
    {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : member ? null : <UserRoundPlusIcon data-icon="inline-start" />}
    {pending ? 'Updating…' : member ? 'Leave project' : 'Join project'}
  </Button>
}
