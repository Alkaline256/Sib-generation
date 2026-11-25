'use client'

import * as React from 'react'
import { SearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import { MemberAvatar, type AvatarType } from '@/components/member-avatar'
import { Input } from '@/components/ui/input'

type Member = { id: string; user_id: string | null; full_name: string; role_title: string | null; role: string; country: string | null; bio: string | null; avatar_type: AvatarType; avatar_value: string; is_giant: boolean; is_locked: boolean; giant_title: string | null; giant_rank: number | null }

export function MemberDirectory({ members }: { members: Member[] }) {
  const [search, setSearch] = React.useState('')
  const [filter, setFilter] = React.useState('all')
  const visibleMembers = React.useMemo(() => members.filter((member) => {
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [member.full_name, member.role_title, member.role, member.country, member.bio, member.giant_title].some((value) => value?.toLowerCase().includes(term))
    const matchesFilter = filter === 'all' || (filter === 'giants' ? member.is_giant : member.role.toLowerCase() === filter)
    return matchesSearch && matchesFilter
  }).sort((a, b) => Number(b.is_giant) - Number(a.is_giant) || (a.giant_rank ?? 999) - (b.giant_rank ?? 999) || a.full_name.localeCompare(b.full_name)), [members, search, filter])

  return <>
    <section className="mt-7 rounded-2xl border border-border bg-card/55 p-4 sm:p-5" aria-label="Search and filter members">
      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <label className="relative"><span className="sr-only">Search members</span><SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, role, or country" className="pl-9" /></label>
        <label className="relative"><span className="sr-only">Filter members</span><SlidersHorizontalIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value="all">All members</option><option value="giants">Giants first</option><option value="builder">Builders</option><option value="mentor">Mentors</option><option value="steward">Stewards</option><option value="learner">Learners</option></select></label>
      </div>
      <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">Showing {visibleMembers.length} of {members.length} members</p>
    </section>
    {visibleMembers.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visibleMembers.map((member) => <li key={member.id}><article aria-label={`${member.full_name}${member.is_giant ? ', Giant' : ''}`} className={`group flex h-full items-start gap-4 rounded-2xl border bg-card/55 p-4 transition-all hover:-translate-y-0.5 hover:bg-card ${member.is_giant ? 'border-amber-400/40 shadow-[inset_0_0_24px_-22px_rgba(245,158,11,.8)] hover:border-amber-300/70' : 'border-border hover:border-amber-300/30'}`}><MemberAvatar avatarType={member.avatar_type} avatarValue={member.avatar_value} fullName={member.full_name} isGiant={member.is_giant} size="md" /><span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><span className="truncate font-display font-semibold group-hover:text-amber-200">{member.full_name}</span>{member.is_giant && <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-200">Giant</span>}</span><span className="mt-1 block truncate text-xs text-primary">{member.giant_title || member.role_title || member.role}</span>{member.country && <span className="mt-1 block truncate text-xs text-muted-foreground">{member.country}</span>}{member.bio && <span className="mt-2 line-clamp-2 block text-xs leading-5 text-muted-foreground">{member.bio}</span>}</span></article></li>)}</ul> : <div className="mt-5 rounded-2xl border border-dashed border-border px-5 py-12 text-center"><p className="font-display text-lg font-semibold">No members match that search</p><p className="mt-2 text-sm text-muted-foreground">Try a different name or filter.</p></div>}
  </>
}
