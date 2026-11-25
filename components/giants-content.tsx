import { Badge } from '@/components/ui/badge'
import { MemberAvatar, type AvatarType } from '@/components/member-avatar'

type Giant = { id: string; full_name: string; role_title: string | null; bio: string | null; avatar_type: AvatarType; avatar_value: string; is_giant: boolean; is_locked: boolean; giant_title: string | null; giant_cohort: string | null; giant_inducted_at: string | null; giant_tribute: string | null; giant_pillars: string[] | null; giant_rank: number | null }

const PILLARS = [
  { number: '01', title: "Builders' Impact", detail: 'Shipped Work', description: 'Turning ideas into useful tools, products, and systems that move African communities forward.' },
  { number: '02', title: 'Lifting Others', detail: 'Mentorship & Unblocking', description: 'Making space for others to grow through generous mentorship, practical guidance, and shared momentum.' },
  { number: '03', title: 'Cross-Border & Community Spirit', detail: 'One Siblinghood', description: 'Building bridges across borders, disciplines, and communities with a spirit of belonging.' },
  { number: '04', title: 'Reliability & Stewardship', detail: 'Care You Can Count On', description: 'Showing up consistently and stewarding shared resources, trust, and responsibility with care.' },
  { number: '05', title: 'Doors Opened', detail: 'Ecosystem & Opportunity', description: 'Creating pathways, partnerships, and opportunities that widen the circle for others.' },
]

function dateLabel(value: string | null) {
  if (!value) return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('en', { year: 'numeric', month: 'long' })
}

function GiantCard({ giant, index }: { giant: Giant; index: number }) {
  return <article className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-[radial-gradient(ellipse_at_100%_0%,rgba(245,158,11,.12),transparent_42%),linear-gradient(140deg,rgba(255,255,255,.045),rgba(255,255,255,.01))] p-5 shadow-[0_18px_70px_-50px_rgba(245,158,11,.55)] sm:p-7">
    <span aria-hidden="true" className="absolute right-5 top-4 font-display text-5xl font-bold text-amber-100/[.04]">{String(index + 1).padStart(2, '0')}</span>
    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start"><MemberAvatar avatarType={giant.avatar_type} avatarValue={giant.avatar_value} fullName={giant.full_name} isGiant size="lg" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-amber-300/35 bg-amber-300/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[.16em] text-amber-200">Hall of Giants</span>{giant.giant_cohort && <Badge variant="outline" className="border-border/80 text-muted-foreground">{giant.giant_cohort}</Badge>}</div><h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{giant.full_name}</h2><p className="mt-1 text-sm font-medium text-primary">{giant.giant_title || giant.role_title || 'Itsib Africa Giant'}</p>{dateLabel(giant.giant_inducted_at) && <p className="mt-2 text-xs text-muted-foreground">Inducted {dateLabel(giant.giant_inducted_at)}</p>}
      {giant.giant_tribute && <blockquote className="mt-5 border-l-2 border-amber-400/60 pl-4 text-sm italic leading-6 text-foreground/85">&ldquo;{giant.giant_tribute}&rdquo;</blockquote>}
      {giant.giant_pillars?.length ? <div className="mt-5 flex flex-wrap gap-2" aria-label="Recognized assessment pillars">{giant.giant_pillars.map((pillar) => <Badge key={pillar} variant="secondary" className="border border-amber-300/15 bg-amber-300/5 text-amber-100">{pillar}</Badge>)}</div> : null}
      <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.13em] text-amber-200"><span className="size-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_2px_rgba(245,158,11,.5)]" />Verified &amp; Locked by Founder</p>
    </div></div>
  </article>
}

export function GiantsContent({ giants }: { giants: Giant[] }) {
  return <main className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8">
    <header className="relative overflow-hidden rounded-3xl border border-amber-300/15 bg-[radial-gradient(ellipse_at_82%_0%,rgba(245,158,11,.16),transparent_42%),linear-gradient(130deg,rgba(255,255,255,.04),transparent_65%)] p-6 sm:p-10"><div className="absolute -right-10 -top-24 size-64 rounded-full border border-amber-300/10" aria-hidden="true" /><p className="relative font-mono text-[10px] uppercase tracking-[.2em] text-amber-300">A legacy of lifting as we rise</p><h1 className="relative mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">Hall of <span className="text-amber-300">Giants</span></h1><p className="relative mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">We celebrate the builders, mentors, and stewards whose impact creates room for the whole Siblinghood to grow.</p></header>
    <section className="mt-9" aria-labelledby="giants-heading"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-primary">People who move us forward</p><h2 id="giants-heading" className="mt-1 font-display text-2xl font-semibold">The honoured few</h2></div><span className="text-sm text-muted-foreground">{giants.length} {giants.length === 1 ? 'Giant' : 'Giants'}</span></div>{giants.length ? <div className="mt-5 grid gap-4">{giants.map((giant, index) => <GiantCard key={giant.id} giant={giant} index={index} />)}</div> : <div className="mt-5 rounded-2xl border border-dashed border-border px-5 py-10 text-center"><p className="font-display text-lg font-semibold">The hall is being prepared</p><p className="mt-2 text-sm text-muted-foreground">Our first Giant tributes will appear here soon.</p></div>}</section>
    <section className="mt-14" aria-labelledby="pillars-heading"><div className="max-w-2xl"><p className="font-mono text-[10px] uppercase tracking-[.18em] text-primary">Recognizing what makes us stronger</p><h2 id="pillars-heading" className="mt-2 font-display text-3xl font-semibold tracking-tight">The 5 Pillars of Giant Assessment</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Giant status is earned through sustained contribution, generous leadership, and the doors opened for others.</p></div><ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{PILLARS.map((pillar) => <li key={pillar.number} className="rounded-2xl border border-border bg-card/55 p-5"><span className="font-mono text-xs text-amber-300">{pillar.number}</span><h3 className="mt-3 font-display text-lg font-semibold">{pillar.title}</h3><p className="mt-1 text-xs font-medium text-primary">{pillar.detail}</p><p className="mt-3 text-sm leading-6 text-muted-foreground">{pillar.description}</p></li>)}</ol></section>
  </main>
}
