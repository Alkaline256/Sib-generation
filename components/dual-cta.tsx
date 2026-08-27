import { ArrowRightIcon, LightbulbIcon, SproutIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { JoinDialog, type JoinTrack } from '@/components/join-dialog'

const PATHS: {
  track: JoinTrack
  icon: typeof LightbulbIcon
  eyebrow: string
  title: string
  description: string
  cta: string
  bullets: string[]
}[] = [
  {
    track: 'lead',
    icon: LightbulbIcon,
    eyebrow: 'Have a skill or an idea?',
    title: 'Share it and lead a sub-project',
    description:
      'Bring the problem you cannot stop thinking about. We give you a steward, contributors and the infrastructure to ship it in the open.',
    cta: 'Lead a sub-project',
    bullets: [
      'Squad matched to your idea',
      'Fortnightly proposal reviews',
      'Repo, CI and hosting covered',
    ],
  },
  {
    track: 'learn',
    icon: SproutIcon,
    eyebrow: 'Need a skill?',
    title: 'Join our next cohort',
    description:
      'Start from wherever you are. Structured tracks, real code review and a sibling who has been exactly where you are standing.',
    cta: 'Apply to a cohort',
    bullets: [
      'No fees, no gatekeeping',
      'Mentor for every five learners',
      'Portfolio reviewed by partners',
    ],
  },
]

export function DualCta() {
  return (
    <section
      id="community"
      className="relative scroll-mt-20 px-5 py-20 lg:px-8 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]"
          />

          <div className="relative grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
            {PATHS.map((path) => (
              <div
                key={path.track}
                className="group flex flex-col gap-6 p-8 transition-colors duration-300 hover:bg-card/70 lg:p-12"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-all duration-300 group-hover:bg-primary/20 group-hover:ring-primary/40">
                  <path.icon className="size-5" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[0.68rem] tracking-[0.16em] text-primary uppercase">
                    {path.eyebrow}
                  </span>
                  <h3 className="font-display text-2xl leading-snug font-semibold tracking-tight text-balance">
                    {path.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {path.description}
                  </p>
                </div>

                <ul className="flex flex-col gap-2.5 border-t border-border pt-5">
                  {path.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2.5 text-sm text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-primary/70"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-2">
                  <JoinDialog track={path.track}>
                    <Button
                      size="lg"
                      variant={path.track === 'lead' ? 'default' : 'outline'}
                      className="group/button h-11 w-full px-5 text-[0.95rem] transition-all duration-300 hover:shadow-[0_0_24px_-6px] hover:shadow-primary/50 sm:w-auto"
                    >
                      {path.cta}
                      <ArrowRightIcon
                        data-icon="inline-end"
                        className="transition-transform duration-300 group-hover/button:translate-x-1"
                      />
                    </Button>
                  </JoinDialog>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
