'use client'

import * as React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowUpRightIcon, LayoutDashboardIcon, LogOutIcon, MenuIcon, XIcon } from 'lucide-react'
import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const LINKS = [
  { label: 'Our Mission', href: '/#mission' },
  { label: 'Sub-Projects', href: '/#sub-projects' },
  { label: 'Talent Hub', href: '/#talent-hub' },
  { label: 'Community', href: '/#community' },
]

export function SiteNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [scrolled, setScrolled] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [user, setUser] = React.useState<{ email?: string } | null>(null)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  React.useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then((result: { data: { user: { email?: string } | null } }) => setUser(result.data.user ? { email: result.data.user.email } : null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => setUser(session?.user ? { email: session.user.email } : null))
    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await createClient().auth.signOut()
    setOpen(false)
    router.refresh()
  }

  const mainAction = user ? { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboardIcon data-icon="inline-end" /> } : { href: '/signup', label: 'Join the Sib', icon: <ArrowUpRightIcon data-icon="inline-end" /> }
  const navHref = (href: string) => pathname === '/' ? href.replace(/^\//, '') || '/' : href

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled || open ? 'border-b border-border/70 bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/60' : 'border-b border-transparent')}>
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 lg:px-8">
        <a href={pathname === '/' ? '#top' : '/'} className="group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span aria-hidden="true" className="relative flex size-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30 transition-colors duration-300 group-hover:bg-primary/25"><span className="size-2 rounded-full bg-primary shadow-[0_0_14px_2px] shadow-primary/60" /></span>
          <span className="font-display text-base font-semibold tracking-tight">Itsib <span className="text-primary">Africa</span></span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">{LINKS.map((link) => <li key={link.href}><a href={navHref(link.href)} className="relative rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{link.label}</a></li>)}</ul>
        <div className="flex items-center gap-2">
          {user && <Button variant="ghost" size="sm" onClick={signOut} className="hidden text-muted-foreground sm:inline-flex"><LogOutIcon data-icon="inline-start" />Sign out</Button>}
          <Button size="lg" nativeButton={false} render={<a href={mainAction.href} />} className="group/button hidden shadow-[0_0_0_0] transition-all duration-300 hover:shadow-[0_0_24px_-2px] hover:shadow-primary/50 md:inline-flex">{mainAction.label}{mainAction.icon}</Button>
          <Button variant="ghost" size="icon-lg" className="md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((value) => !value)}>{open ? <XIcon /> : <MenuIcon />}</Button>
        </div>
      </nav>
      {open && <div id="mobile-nav" className="border-t border-border/70 bg-background/95 backdrop-blur-xl md:hidden"><ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">{LINKS.map((link) => <li key={link.href}><a href={navHref(link.href)} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{link.label}</a></li>)}<li className="mt-2"><Button size="lg" nativeButton={false} render={<a href={mainAction.href} />} onClick={() => setOpen(false)} className="w-full">{mainAction.label}{mainAction.icon}</Button></li>{user && <li><Button variant="ghost" size="lg" onClick={signOut} className="w-full">Sign out</Button></li>}</ul></div>}
    </header>
  )
}
