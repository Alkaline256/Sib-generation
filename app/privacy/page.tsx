import type { Metadata } from 'next'
import { InfoPage } from '@/components/info-page'

export const metadata: Metadata = {
  title: 'Privacy | Itsib Africa',
  description: 'A plain-language overview of the information Itsib Africa uses on this site.',
}

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Your information"
      title="Privacy overview"
      description="Here is a plain-language summary of the information used by the current Itsib Africa site."
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Information you submit</h2>
        <p>Cohort and mentor applications include your name, account email, country, selected track or mentorship area, experience level where relevant, and your written response. Project proposals include the project details you enter. Newsletter subscriptions store the email address you provide.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">How access is limited</h2>
        <p>Applications are associated with the signed-in member account and database policies limit application access to its owner. Newsletter signups can be submitted publicly, but the subscriber list is not publicly readable through the site. Public project listings are visible to visitors.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">Questions</h2>
        <p>For program-related questions, use the cohort, mentor or project pathways on the Contact page. A dedicated public privacy-request inbox is not configured on this site yet.</p>
      </section>
    </InfoPage>
  )
}
