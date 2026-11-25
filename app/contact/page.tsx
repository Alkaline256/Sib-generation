import type { Metadata } from 'next'
import Link from 'next/link'
import { InfoPage } from '@/components/info-page'

export const metadata: Metadata = {
  title: 'Contact | Itsib Africa',
  description: 'Find the current ways to get involved with Itsib Africa.',
}

const linkClass = 'font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary'

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Get in touch"
      title="Contact the collective"
      description="There is no public general-purpose inbox configured on this site yet. These are the active ways to reach the Itsib community through its current workflows."
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Join a learning track</h2>
        <p>Apply to a cohort and share your goals with the team. <Link className={linkClass} href="/#community">Explore the community application</Link>.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Offer mentorship</h2>
        <p>Experienced builders can introduce themselves through the mentor application in the homepage community section. <Link className={linkClass} href="/#community">Go to the community section</Link>.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Share a project idea</h2>
        <p>Propose a community-led technology project for members to explore together. <Link className={linkClass} href="/#projects">Browse sub-projects and proposal options</Link>.</p>
      </section>
    </InfoPage>
  )
}
