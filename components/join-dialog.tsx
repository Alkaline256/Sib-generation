'use client'

import * as React from 'react'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export type JoinTrack = 'lead' | 'learn'

const TRACK_COPY: Record<
  JoinTrack,
  { badge: string; title: string; description: string; focusLabel: string; focusHint: string }
> = {
  lead: {
    badge: 'Sub-project lead',
    title: 'Share a skill or an idea',
    description:
      'Tell us what you want to build. Our stewards review new sub-project proposals every fortnight and pair you with contributors.',
    focusLabel: 'What do you want to lead?',
    focusHint: 'e.g. an offline-first clinic records system for rural Kaduna.',
  },
  learn: {
    badge: 'Cohort applicant',
    title: 'Join the next cohort',
    description:
      'Learn in the open alongside thousands of tech siblings. No fees, no gatekeeping — just consistent building.',
    focusLabel: 'What do you want to learn?',
    focusHint: 'e.g. backend engineering, data science, or product design.',
  },
}

export function JoinDialog({
  track,
  children,
}: {
  track: JoinTrack
  children: React.ReactNode
}) {
  const [submitted, setSubmitted] = React.useState(false)
  const copy = TRACK_COPY[track]

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setSubmitted(false)
      }}
    >
      <DialogTrigger render={children as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-verdant/15 text-verdant">
              <CheckIcon className="size-5" aria-hidden="true" />
            </span>
            <DialogTitle className="font-display text-lg">
              You&apos;re on the list
            </DialogTitle>
            <DialogDescription className="max-w-sm">
              Welcome to the Sib. Watch your inbox — a steward from your region
              will reach out with next steps.
            </DialogDescription>
            <DialogClose render={<Button variant="outline" size="lg" />}>
              Done
            </DialogClose>
          </div>
        ) : (
          <>
            <DialogHeader>
              <Badge
                variant="outline"
                className="w-fit border-primary/30 font-mono text-[0.65rem] tracking-widest text-primary uppercase"
              >
                {copy.badge}
              </Badge>
              <DialogTitle className="font-display text-xl tracking-tight">
                {copy.title}
              </DialogTitle>
              <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor={`${track}-name`}>Full name</FieldLabel>
                    <Input
                      id={`${track}-name`}
                      name="name"
                      placeholder="Amara Okoye"
                      autoComplete="name"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${track}-country`}>Country</FieldLabel>
                    <Input
                      id={`${track}-country`}
                      name="country"
                      placeholder="Kenya"
                      autoComplete="country-name"
                      required
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor={`${track}-email`}>Email</FieldLabel>
                  <Input
                    id={`${track}-email`}
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor={`${track}-focus`}>
                    {copy.focusLabel}
                  </FieldLabel>
                  <Textarea
                    id={`${track}-focus`}
                    name="focus"
                    rows={3}
                    placeholder={copy.focusHint}
                    required
                  />
                  <FieldDescription>
                    Two or three sentences is plenty.
                  </FieldDescription>
                </Field>
              </FieldGroup>

              <DialogFooter className="mt-4">
                <DialogClose render={<Button variant="ghost" size="lg" />}>
                  Cancel
                </DialogClose>
                <Button type="submit" size="lg">
                  Submit application
                  <ArrowRightIcon
                    data-icon="inline-end"
                    className="transition-transform duration-200 group-hover/button:translate-x-0.5"
                  />
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
