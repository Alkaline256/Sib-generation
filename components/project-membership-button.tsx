'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircleIcon, UserRoundPlusIcon, UsersRoundIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function ProjectMembershipButton({ projectId, initialMember, initialCount }: { projectId: string; initialMember: boolean; initialCount: number }) {
  const router = useRouter()
  const [member, setMember] = React.useState(initialMember)
  const [count, setCount] = React.useState(initialCount)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    setMember(initialMember)
    setCount(initialCount)
  }, [initialMember, initialCount])

  async function toggleMembership() {
    if (pending) return
    setPending(true)
    setError('')
    try {
      const client = createClient()
      const { data: { user }, error: authError } = await client.auth.getUser()
      if (!user) {
        router.push('/login?next=%2F%23projects')
        return
      }
      if (authError) throw authError

      const { data: joined, error: membershipError } = await client.rpc('set_project_membership', {
        p_project_id: projectId,
        p_join: !member,
      })
      if (membershipError) throw membershipError
      setMember(Boolean(joined))

      const { data: project, error: projectError } = await client.from('sub_projects').select('contributor_count').eq('id', projectId).single()
      if (projectError) {
        setError('Your membership was updated, but the contributor total could not be refreshed.')
        router.refresh()
        return
      }
      setCount(project.contributor_count)
      router.refresh()
    } catch {
      setError('Could not update project membership. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return <div className="flex flex-wrap items-center gap-3">
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite" aria-atomic="true"><UsersRoundIcon className="size-3.5" aria-hidden="true" />{count} contributors</span>
    <Button type="button" size="sm" variant={member ? 'outline' : 'secondary'} disabled={pending} onClick={toggleMembership} aria-label={member ? 'Leave project squad' : 'Join project squad'}>
      {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : member ? null : <UserRoundPlusIcon data-icon="inline-start" />}
      {pending ? 'Updating…' : member ? 'Joined' : 'Join Squad'}
    </Button>
    {error && <p role="alert" className="w-full text-xs text-destructive">{error}</p>}
  </div>
}
