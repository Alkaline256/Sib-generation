'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowUpRightIcon, LayoutDashboardIcon, LogOutIcon, MenuIcon, XIcon } from 'lucide-react'
import { MemberAvatar, type AvatarType } from '@/components/member-avatar'
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const LINKS = [
  { label: 'Our Mission', href: '/#mission' },
  { label: 'Sub-Projects', href: '/#projects' },
  { label: 'Talent Hub', href: '/#talent-hub' },
  { label: 'Community', href: '/#community' },
  { label: 'Members', href: '/members' },
  { label: 'Giants', href: '/giants' },
]

type NavUser = { id: string; email: string; name: string; avatarType: AvatarType; avatarValue: string; isGiant: boolean }

function toNavUser(user: User | null): NavUser | null {
  if (!user) return null
  const metadata = user.user_metadata as Record<string, unknown>
  const email = user.email ?? ''
  const name = [metadata.full_name, metadata.name, metadata.display_name].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  )?.trim() ?? email.split('@')[0] ?? 'Member'
  const metadataAvatar = metadata.avatar_url ?? metadata.picture
  let avatarValue = 'lion'
  let avatarType: AvatarType = 'preset'
  if (typeof metadataAvatar === 'string') {
    try {
      const parsed = new URL(metadataAvatar)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        avatarValue = parsed.href
        avatarType = 'upload'
      }
    } catch {
      avatarValue = 'lion'
    }
  }
  return { id: user.id, email, name, avatarType, avatarValue, isGiant: false }
}

export function SiteNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [scrolled, setScrolled] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [user, setUser] = React.useState<NavUser | null>(null)
  const [signOutError, setSignOutError] = React.useState('')

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => {
    const supabase = createClient()
    let receivedAuthEvent = false
    let disposed = false
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      receivedAuthEvent = true
      setUser(toNavUser(session?.user ?? null))
    })
    void (async () => {
      try {
        const { data } = await supabase.auth.getUser() as { data: { user: User | null } }
        if (!disposed && !receivedAuthEvent) setUser(toNavUser(data.user))
      } catch {
        if (!disposed && !receivedAuthEvent) setUser(null)
      }
    })()
    return () => {
      disposed = true
      subscription.unsubscribe()
    }
  }, [])

  React.useEffect(() => {
    const onProfileUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ fullName: string; avatarType: AvatarType; avatarValue: string; isGiant: boolean }>).detail
      if (!detail) return
      setUser((current) => current ? { ...current, name: detail.fullName, avatarType: detail.avatarType, avatarValue: detail.avatarValue, isGiant: detail.isGiant } : current)
    }
    window.addEventListener('itsib:member-profile-updated', onProfileUpdated)
    return () => window.removeEventListener('itsib:member-profile-updated', onProfileUpdated)
  }, [])

  React.useEffect(() => {
    if (!user?.id) return
    let active = true
    void (async () => {
      try {
        const client = createClient()
        let { data } = await client.from('profiles').select('full_name,avatar_type,avatar_value,is_giant').eq('user_id', user.id).maybeSingle()
        if (!data) {
          const fallback = await client.from('profiles').select('full_name,avatar_type,avatar_value,is_giant').eq('id', user.id).maybeSingle()
          data = fallback.data
        }
        if (!active || !data) return
        const name = String(data.full_name).trim()
        setUser((current) => current?.id === user.id ? { ...current, name, avatarType: data.avatar_type, avatarValue: data.avatar_value, isGiant: data.is_giant } : current)
      } catch {
        return
      }
    })()
    return () => { active = false }
  }, [user?.id])

  async function signOut() {
    setSignOutError('')
    try {
      const { error } = await createClient().auth.signOut()
      if (error) {
        setSignOutError('Could not sign out. Please try again.')
        return
      }
      setUser(null)
      setOpen(false)
      router.replace('/')
      router.refresh()
    } catch {
      setSignOutError('Could not sign out. Please try again.')
    }
  }

  const navHref = (href: string) => pathname === '/' ? href.replace(/^\//, '') || '/' : href
  const homeActionClass = 'group/button shadow-[0_0_0_0] transition-all duration-300 hover:shadow-[0_0_24px_-2px] hover:shadow-primary/50'

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled || open ? 'border-b border-border/70 bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/60' : 'border-b border-transparent')}>
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-3 sm:gap-6 sm:px-5 lg:px-8">
        <Link href={pathname === '/' ? '#top' : '/'} className="group flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span aria-hidden="true" className="relative flex size-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30 transition-colors duration-300 group-hover:bg-primary/25"><span className="size-2 rounded-full bg-primary shadow-[0_0_14px_2px] shadow-primary/60" /></span>
          <span className="font-display text-sm font-semibold tracking-tight sm:text-base">Itsib <span className="text-primary">Africa</span></span>
        </Link>
        <ul className="hidden items-center gap-1 md:flex">{LINKS.map((link) => <li key={link.href}><a href={navHref(link.href)} className="relative rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{link.label}</a></li>)}</ul>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? (
            <>
              <Link href="/profile" aria-label={`Profile for ${user.name}`} className="flex max-w-[132px] items-center gap-2 rounded-md px-1.5 py-1 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-none sm:px-2">
                <MemberAvatar avatarType={user.avatarType} avatarValue={user.avatarValue} fullName={user.name} isGiant={user.isGiant} size="sm" />
                <span className="max-w-[72px] truncate text-xs font-medium sm:max-w-[120px] sm:text-sm">{user.name}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut} className="hidden text-muted-foreground md:inline-flex"><LogOutIcon data-icon="inline-start" />Sign out</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/login" />} className="px-2 text-xs sm:text-sm">Log in</Button>
              <Button size="sm" nativeButton={false} render={<Link href="/signup" />} className={cn('text-xs sm:hidden', homeActionClass)}>Join the Sib<ArrowUpRightIcon data-icon="inline-end" /></Button>
              <Button size="lg" nativeButton={false} render={<Link href="/signup" />} className={cn('hidden md:inline-flex', homeActionClass)}>Join the Sib<ArrowUpRightIcon data-icon="inline-end" /></Button>
            </>
          )}
          <Button variant="ghost" size="icon-lg" className="md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((value) => !value)}>{open ? <XIcon /> : <MenuIcon />}</Button>
        </div>
      </nav>
      {open && <div id="mobile-nav" className="border-t border-border/70 bg-background/95 backdrop-blur-xl md:hidden"><ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">{LINKS.map((link) => <li key={link.href}><a href={navHref(link.href)} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{link.label}</a></li>)}<li className="mt-2">{user ? <div className="grid grid-cols-2 gap-2"><Button variant="outline" size="lg" nativeButton={false} render={<Link href="/dashboard" />} onClick={() => setOpen(false)}><LayoutDashboardIcon data-icon="inline-start" />Dashboard</Button><Button size="lg" nativeButton={false} render={<Link href="/profile" />} onClick={() => setOpen(false)}><MemberAvatar avatarType={user.avatarType} avatarValue={user.avatarValue} fullName={user.name} isGiant={user.isGiant} size="sm" />Profile</Button></div> : <div className="grid grid-cols-2 gap-2"><Button variant="outline" size="lg" nativeButton={false} render={<Link href="/login" />} onClick={() => setOpen(false)}>Log in</Button><Button size="lg" nativeButton={false} render={<Link href="/signup" />} onClick={() => setOpen(false)}>Join the Sib<ArrowUpRightIcon data-icon="inline-end" /></Button></div>}</li>{user && <li><Button variant="ghost" size="lg" onClick={signOut} className="w-full"><LogOutIcon data-icon="inline-start" />Sign out</Button></li>}{signOutError && <li><p role="alert" className="px-3 py-2 text-sm text-destructive">{signOutError}</p></li>}</ul></div>}
    </header>
  )
}
