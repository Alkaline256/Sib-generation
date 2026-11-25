import { ClockIcon, CodeIcon, GlobeIcon, UsersRoundIcon } from 'lucide-react'

import { SectionHeading } from '@/components/section-heading'
import { ACTIVE_CHAPTERS } from '@/lib/site'

type Metric = {
  icon: typeof GlobeIcon
  value: string | null
  label: string
  detail: string
}

const METRICS: Metric[] = [
  {
    icon: GlobeIcon,
    value: String(ACTIVE_CHAPTERS.length),
    label: 'Active chapters',
    detail: 'From Lagos to Lusaka, one collective backlog.',
  },
  {
    icon: UsersRoundIcon,
    value: '5,000+',
    label: 'Tech siblings',
    detail: 'Learners, builders and stewards in the network.',
  },
  {
    icon: ClockIcon,
    value: '24/7',
    label: 'Collective building',
    detail: 'Someone in the Sib is always shipping.',
  },
  {
    icon: CodeIcon,
    value: null,
    label: 'Live sub-projects',
    detail: 'Member-led projects in the live catalog.'
  },
]

export function ImpactGrid({ projectCount }: { projectCount: number }) {
  return (
    <section
      id="talent-hub"
      className="relative isolate scroll-mt-20 py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000,transparent)]"
      />

      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Youth impact"
          title="Measured in people, not press releases"
          description="Talent identification only means something when it travels. Here is where the collective currently reaches."
        />

        <div className="mt-14 overflow-hidden rounded-3xl border border-border bg-card/40 backdrop-blur">
          <dl className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
            {METRICS.map((metric) => (
              <div
                key={metric.label}
                className="group relative flex flex-col gap-3 p-7 transition-colors duration-300 hover:bg-card/80"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20 transition-all duration-300 group-hover:bg-primary/20">
                  <metric.icon className="size-4" aria-hidden="true" />
                </span>
                <dt className="font-display text-4xl font-semibold tracking-tighter text-foreground">
                  {metric.value ?? projectCount}
                </dt>
                <dd className="flex flex-col gap-1.5">
                  <span className="font-mono text-[0.68rem] tracking-[0.14em] text-primary uppercase">
                    {metric.label}
                  </span>
                  <span className="text-sm leading-relaxed text-muted-foreground">
                    {metric.detail}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-4 border-t border-border bg-background/40 p-7 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase">
              Active chapters
            </span>
            <ul className="flex flex-wrap gap-2">
              {ACTIVE_CHAPTERS.map((country) => (
                <li
                  key={country}
                  className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors duration-200 hover:border-primary/40 hover:text-primary"
                >
                  {country}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
