import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ProfileStudio } from '@/components/profile-studio'
import { SiteNav } from '@/components/site-nav'
import { createClient } from '@/lib/supabase/server'
import type { AvatarType } from '@/components/member-avatar'

const PROFILE_COLUMNS = 'id,user_id,full_name,role_title,bio,avatar_type,avatar_value,is_giant,is_locked'

type ProfileRow = { id: string; user_id: string | null; full_name: string; role_title: string | null; bio: string | null; avatar_type: AvatarType; avatar_value: string; is_giant: boolean; is_locked: boolean }

export const metadata: Metadata = {
  title: 'Profile Studio | Itsib Africa',
  robots: { index: false, follow: false },
}

function displayName(user: { email?: string; user_metadata?: Record<string, unknown> }) {
  const metadata = user.user_metadata ?? {}
  const candidate = [metadata.full_name, metadata.name, metadata.display_name].find((value): value is string => typeof value === 'string' && value.trim().length > 0)
  return (candidate?.trim() || user.email?.split('@')[0] || 'Itsib Member').slice(0, 120)
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=%2Fprofile')

  let { data } = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('user_id', user.id).maybeSingle()
  if (!data) {
    const fallback = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', user.id).maybeSingle()
    data = fallback.data
  }

  let profile = data as ProfileRow | null
  if (!profile) {
    const { data: inserted } = await supabase.from('profiles').insert({
      id: user.id,
      user_id: user.id,
      full_name: displayName(user),
      role: 'learner',
      avatar_type: 'preset',
      avatar_value: 'lion',
      is_giant: false,
      is_locked: false,
    }).select(PROFILE_COLUMNS).single()
    profile = inserted as ProfileRow | null
  }

  if (!profile) {
    profile = {
      id: user.id,
      user_id: user.id,
      full_name: displayName(user),
      role_title: null,
      bio: null,
      avatar_type: 'preset',
      avatar_value: 'lion',
      is_giant: false,
      is_locked: false,
    }
  }

  return <><SiteNav /><ProfileStudio userId={user.id} initialProfile={profile} /></>
}
