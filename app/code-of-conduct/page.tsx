import type { Metadata } from 'next'
import { InfoPage } from '@/components/info-page'

export const metadata: Metadata = {
  title: 'Code of Conduct | Itsib Africa',
  description: 'The community principles for participating in Itsib Africa.',
}

export default function CodeOfConductPage() {
  return (
    <InfoPage
      eyebrow="Community principles"
      title="Code of Conduct"
      description="Itsib is short for sibling. We want every learner, builder, mentor and steward to feel safe enough to contribute and grow."
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Treat people with respect</h2>
        <p>Be thoughtful across differences in background, identity, experience and location. Harassment, discrimination, threats, bullying and unwelcome personal attention have no place in the community.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Build together responsibly</h2>
        <p>Give constructive feedback, credit other people&apos;s work, respect licenses and handle community data with care. Do not use Itsib spaces or projects to enable harm.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Help keep the space welcoming</h2>
        <p>Pause, listen and address conflict in good faith. If something makes participation unsafe, use the Contact page to see the community&apos;s currently available ways to reach Itsib.</p>
      </section>
    </InfoPage>
  )
}
