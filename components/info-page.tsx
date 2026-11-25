import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteNav } from '@/components/site-nav'

type InfoPageProps = {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function InfoPage({ eyebrow, title, description, children }: InfoPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20 pt-28 lg:px-8 lg:pb-28">
        <article className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-10 space-y-8 text-sm leading-7 text-muted-foreground">{children}</div>
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}
