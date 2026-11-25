import Image from 'next/image'
import { ArrowRightIcon, SparklesIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { JoinDialog } from '@/components/join-dialog'
import { ACTIVE_CHAPTERS } from '@/lib/site'

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24"
    >
      {/* Ambient charcoal grid + warm horizon glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000,transparent)]" />
        <div className="absolute -top-40 left-1/2 h-[32rem] w-[62rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8">
        <div className="animate-rise flex flex-col items-start gap-7">
          <Badge
            variant="outline"
            className="h-7 gap-2 border-border bg-card/60 px-3 font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground uppercase backdrop-blur"
          >
            <SparklesIcon className="text-primary" aria-hidden="true" />
            Pan-African youth tech collective
          </Badge>

          <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            <span className="text-gradient-ember">We alter the future</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Itsib Africa unites a generation of African youth around collective
            IT goals — spotting raw talent, sharpening real skills, and shipping
            community-owned sub-projects that lift the technology standard of
            every country we touch.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button
              size="lg"
              nativeButton={false}
              render={<a href="#projects" />}
              className="group/button h-11 px-5 text-[0.95rem] transition-all duration-300 hover:shadow-[0_0_28px_-4px] hover:shadow-primary/60"
            >
              Explore Sub-Projects
              <ArrowRightIcon
                data-icon="inline-end"
                className="transition-transform duration-300 group-hover/button:translate-x-1"
              />
            </Button>

            <JoinDialog track="learn">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-5 text-[0.95rem] transition-colors duration-300 hover:border-primary/40 hover:text-primary"
              >
                Apply as Talent
              </Button>
            </JoinDialog>
          </div>

          <p className="border-t border-border pt-6 font-mono text-xs tracking-[0.14em] text-muted-foreground/80 uppercase">
            {ACTIVE_CHAPTERS.join(' · ')}
          </p>
        </div>

        <div className="animate-rise relative [animation-delay:150ms]">
          <div className="relative overflow-hidden rounded-3xl ring-1 ring-border">
            <Image
              src="/images/hero-afrofuturist.png"
              alt="A young African software engineer lit by warm savanna-orange light"
              width={1024}
              height={1280}
              priority
              className="h-[26rem] w-full object-cover object-center sm:h-[32rem] lg:h-[36rem]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent"
            />

            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/60 p-4 backdrop-blur-xl">
              <div className="flex flex-col">
                <span className="font-mono text-[0.65rem] tracking-[0.18em] text-primary uppercase">
                  Collective status
                </span>
                <span className="font-display text-sm font-medium">
                  Building, together, right now
                </span>
              </div>
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full bg-verdant shadow-[0_0_14px_2px] shadow-verdant/50"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
