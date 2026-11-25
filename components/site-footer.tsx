import { NewsletterForm } from '@/components/newsletter-form'
import { JoinDialog } from '@/components/join-dialog'

const LINK_CLASS = 'text-sm text-muted-foreground transition-colors duration-200 hover:text-primary'
const LEGAL_LINK_CLASS = 'text-xs text-muted-foreground transition-colors duration-200 hover:text-primary'

const COLUMNS = [
  {
    title: 'Sub-topics',
    links: [
      { label: 'Open Source Infra', href: '/#projects' },
      { label: 'AI & Data', href: '/#projects' },
      { label: 'Local Tech Hubs', href: '/#projects' },
      { label: 'Language & Data', href: '/#projects' },
      { label: 'Civic & Energy', href: '/#projects' },
    ],
  },
  {
    title: 'Quick links',
    links: [
      { label: 'Our Mission', href: '/#mission' },
      { label: 'Sub-Projects', href: '/#projects' },
      { label: 'Talent Hub', href: '/#talent-hub' },
      { label: 'Community', href: '/#community' },
      { label: 'Become a mentor', track: 'mentor' },
    ],
  },
]

const LEGAL_LINKS = [
  { label: 'Code of Conduct', href: '/code-of-conduct' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Contact', href: '/contact' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/25">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30"
              >
                <span className="size-2 rounded-full bg-primary shadow-[0_0_14px_2px] shadow-primary/60" />
              </span>
              <span className="font-display text-base font-semibold tracking-tight">
                Itsib <span className="text-primary">Africa</span>
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              A youth technology collective identifying talent, building skills
              and launching community-driven IT sub-projects across African
              countries.
            </p>
            <p className="font-display text-sm font-medium text-primary">
              We alter the future.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-mono text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.track === 'mentor' ? (
                      <JoinDialog track="mentor">
                        <button type="button" className={LINK_CLASS}>{link.label}</button>
                      </JoinDialog>
                    ) : (
                      <a href={link.href} className={LINK_CLASS}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="flex flex-col gap-4">
            <h2 className="font-mono text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase">
              The dispatch
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              One monthly email: new sub-projects, cohort openings and talent
              spotlights.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Itsib Africa. Built in the open by the
            collective.
          </p>
          <ul className="flex flex-wrap items-center gap-5">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className={LEGAL_LINK_CLASS}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
