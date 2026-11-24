'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircleIcon, UserRoundPlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function ProjectMembershipButton({ projectId, initialMember }: { projectId: string; initialMember: boolean }) {
  const router = useRouter()
  const [member, setMember] = React.useState(initialMember)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')

  async function toggleMembership() {
    setPending(true)
    setError('')
    try {
      const client = createClient()
      const { data: { user } } = await client.auth.getUser()
      if (!user) {
        window.location.href = '/login?next=%2Fdashboard'
        return
      }
      const { data, error: membershipError } = await client.rpc('set_project_membership', {
        p_project_id: projectId,
        p_join: !member,
      })
      if (membershipError) {
        setError('Could not update project membership. Please try again.')
        return
      }
      setMember(data)
      router.refresh()
    } catch {
      setError('Could not update project membership. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return <div className="flex flex-col items-end gap-1.5">
    <Button type="button" size="sm" variant={member ? 'outline' : 'secondary'} disabled={pending} onClick={toggleMembership} aria-label={member ? 'Leave project' : 'Join project'}>
      {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : member ? null : <UserRoundPlusIcon data-icon="inline-start" />}
      {pending ? 'Updating…' : member ? 'Leave project' : 'Join project'}
    </Button>
    {error && <p role="alert" className="max-w-40 text-right text-xs text-destructive">{error}</p>}
  </div>
}
