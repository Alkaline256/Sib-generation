'use client'

import * as React from 'react'
import { ArrowUpRightIcon, UsersRoundIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SectionHeading } from '@/components/section-heading'
import { cn } from '@/lib/utils'

type Status = 'Active' | 'In Incubation' | 'Brainstorming'

type Project = {
  name: string
  track: string
  status: Status
  summary: string
  stack: string[]
  contributors: number
  countries: string
}

const PROJECTS: Project[] = [
  {
    name: 'Baobab Infra',
    track: 'infrastructure',
    status: 'Active',
    summary:
      'A shared open-source deployment layer so African startups stop rebuilding the same CI, auth and observability plumbing.',
    stack: ['Terraform', 'Go', 'Postgres'],
    contributors: 84,
    countries: 'NG · KE · GH',
  },
  {
    name: 'Shamba Signal',
    track: 'ai',
    status: 'Active',
    summary:
      'AI for agriculture — SMS-first crop advisory trained on smallholder yield data from four regional cooperatives.',
    stack: ['Python', 'PyTorch', 'Twilio'],
    contributors: 46,
    countries: 'KE · TZ · RW',
  },
  {
    name: 'Hub Mesh',
    track: 'community',
    status: 'In Incubation',
    summary:
      'A playbook and toolkit for launching local tech hubs — equipment lists, curricula and a shared booking system.',
    stack: ['Next.js', 'Supabase'],
    contributors: 31,
    countries: 'ZM · SN',
  },
  {
    name: 'Lingua Sahel',
    track: 'ai',
    status: 'In Incubation',
    summary:
      'Community-built speech datasets and models for under-served African languages, licensed for the communities that record them.',
    stack: ['Whisper', 'HuggingFace'],
    contributors: 58,
    countries: 'SN · ML · NG',
  },
  {
    name: 'Grid Ledger',
    track: 'infrastructure',
    status: 'Brainstorming',
    summary:
      'Open metering and billing rails for community mini-grids, designed for intermittent connectivity.',
    stack: ['Rust', 'SQLite'],
    contributors: 12,
    countries: 'GH · ZM',
  },
  {
    name: 'Siblings Board',
    track: 'community',
    status: 'Brainstorming',
    summary:
      'A verified opportunity board where cohort graduates surface roles, grants and apprenticeships to the collective.',
    stack: ['Remix', 'Postgres'],
    contributors: 9,
    countries: 'Pan-African',
  },
]

const TABS = [
  { value: 'all', label: 'All Projects' },
  { value: 'infrastructure', label: 'Open Source Infra' },
  { value: 'ai', label: 'AI & Data' },
  { value: 'community', label: 'Local Tech Hubs' },
]

const STATUS_STYLES: Record<Status, string> = {
  Active: 'border-verdant/40 bg-verdant/10 text-verdant',
  'In Incubation': 'border-primary/40 bg-primary/10 text-primary',
  Brainstorming: 'border-border bg-muted text-muted-foreground',
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="glow-border group flex h-full flex-col justify-between gap-5 bg-card/60 ring-border transition-colors duration-300 hover:bg-card">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <Badge
            variant="outline"
            className={cn(
              'h-6 font-mono text-[0.65rem] tracking-[0.12em] uppercase',
              STATUS_STYLES[project.status]
            )}
          >
            {project.status === 'Active' ? (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-verdant shadow-[0_0_10px_1px] shadow-verdant/60"
              />
            ) : null}
            {project.status}
          </Badge>
          <ArrowUpRightIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
          />
        </div>
        <CardTitle className="font-display text-lg tracking-tight">
          {project.name}
        </CardTitle>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {project.summary}
        </p>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap items-center gap-2 pb-4">
          {project.stack.map((tool) => (
            <span
              key={tool}
              className="rounded-md bg-muted px-2 py-1 font-mono text-[0.7rem] text-muted-foreground"
            >
              {tool}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <UsersRoundIcon className="size-3.5" aria-hidden="true" />
            {project.contributors} contributors
          </span>
          <span className="font-mono tracking-wide">{project.countries}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function SubProjects() {
  return (
    <section
      id="sub-projects"
      className="relative scroll-mt-20 border-y border-border bg-card/25 py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Member-driven work"
            title="Sub-projects, owned by the people building them"
            description="Every sub-project starts as an idea from a member, gets a steward, and stays open. Browse what the collective is shipping right now."
          />
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<a href="#community" />}
            className="group/button shrink-0 transition-colors duration-300 hover:border-primary/40 hover:text-primary"
          >
            Propose a sub-project
            <ArrowUpRightIcon
              data-icon="inline-end"
              className="transition-transform duration-300 group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5"
            />
          </Button>
        </div>

        <Tabs defaultValue="all" className="mt-12 gap-8">
          <TabsList
            variant="line"
            className="h-auto flex-wrap justify-start gap-2 border-b border-border pb-3"
          >
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="h-8 flex-none rounded-full border border-border! px-3.5 text-sm text-muted-foreground transition-colors duration-200 after:hidden! hover:border-primary/30! data-active:border-primary/40! data-active:bg-primary/10! data-active:text-primary!"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {TABS.map((tab) => {
            const visible =
              tab.value === 'all'
                ? PROJECTS
                : PROJECTS.filter((p) => p.track === tab.value)

            return (
              <TabsContent key={tab.value} value={tab.value}>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((project) => (
                    <ProjectCard key={project.name} project={project} />
                  ))}
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
    </section>
  )
}
