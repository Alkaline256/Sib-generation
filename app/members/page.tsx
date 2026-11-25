import type { Metadata } from 'next'
import { SiteNav } from '@/components/site-nav'
import { MemberDirectory } from '@/components/member-directory'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Members | Itsib Africa',
  description: 'Discover builders, mentors, and collaborators across the Itsib Africa Siblinghood.',
  openGraph: { title: 'Members | Itsib Africa', description: 'Discover builders, mentors, and collaborators across the Itsib Africa Siblinghood.' },
}

export default async function MembersPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('profiles')
    .select('id,user_id,full_name,role_title,role,country,bio,avatar_type,avatar_value,is_giant,is_locked,giant_title,giant_rank')
    .order('full_name', { ascending: true })

  return <><SiteNav /><main className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8">
    <header className="relative overflow-hidden rounded-3xl border border-border bg-[radial-gradient(ellipse_at_88%_0%,rgba(245,158,11,.12),transparent_40%),linear-gradient(135deg,rgba(255,255,255,.04),transparent_65%)] p-6 sm:p-9"><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">One Siblinghood / many paths</p><h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Meet the <span className="text-amber-300">members</span></h1><p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">Find builders, mentors, and collaborators across the Siblinghood. Giants are pinned first, in recognition of the doors they have opened.</p></header>
    <MemberDirectory members={data ?? []} />
  </main></>
}
