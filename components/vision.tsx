import { GraduationCapIcon, RadarIcon, UsersRoundIcon } from 'lucide-react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SectionHeading } from '@/components/section-heading'

const PILLARS = [
  {
    icon: GraduationCapIcon,
    title: 'Skill Accelerators',
    description:
      'For youths who want to learn and hone real IT abilities — guided tracks, peer review and mentors who have shipped.',
    points: ['Engineering & data tracks', 'Weekly build reviews', 'Open curriculum'],
  },
  {
    icon: UsersRoundIcon,
    title: 'Collective Projects',
    description:
      'For skilled youths ready to collaborate on pan-African tech solutions that solve problems where they live.',
    points: ['Cross-border squads', 'Open-source by default', 'Shipped, not shelved'],
  },
  {
    icon: RadarIcon,
    title: 'Talent Identification',
    description:
      'Connecting rising stars with global ecosystems — verified portfolios, referrals and a signal employers trust.',
    points: ['Proof-of-work profiles', 'Partner referrals', 'Interview readiness'],
  },
]

export function Vision() {
  return (
    <section
      id="mission"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20 lg:px-8 lg:py-28"
    >
      <SectionHeading
        eyebrow="The Sib vision"
        title="Three pillars hold the whole thing up"
        description="Itsib is short for “sibling”. Everything we build assumes the person next to you is family — and that talent, once found, should never go to waste."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <Card
            key={pillar.title}
            className="glow-border group relative gap-5 bg-card/60 p-2 ring-border transition-colors duration-300 hover:bg-card"
          >
            <CardHeader className="gap-4 pt-2">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-all duration-300 group-hover:bg-primary/20 group-hover:ring-primary/40">
                <pillar.icon className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="font-display text-lg tracking-tight">
                {pillar.title}
              </CardTitle>
              <CardDescription className="leading-relaxed">
                {pillar.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 border-t border-border pt-4">
                {pillar.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-primary/70"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
