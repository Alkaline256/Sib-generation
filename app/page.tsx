import { SiteNav } from '@/components/site-nav'
import { Hero } from '@/components/hero'
import { Vision } from '@/components/vision'
import { SubProjects } from '@/components/sub-projects'
import { ImpactGrid } from '@/components/impact-grid'
import { DualCta } from '@/components/dual-cta'
import { SiteFooter } from '@/components/site-footer'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main>
        <Hero />
        <Vision />
        <SubProjects />
        <ImpactGrid />
        <DualCta />
      </main>
      <SiteFooter />
    </div>
  )
}
