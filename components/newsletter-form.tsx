'use client'

import * as React from 'react'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function NewsletterForm() {
  const [done, setDone] = React.useState(false)

  if (done) {
    return (
      <p className="flex items-center gap-2 text-sm text-verdant">
        <CheckIcon className="size-4" aria-hidden="true" />
        You&apos;re subscribed. Welcome to the Sib.
      </p>
    )
  }

  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault()
        setDone(true)
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <Input
        id="newsletter-email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        autoComplete="email"
        className="h-10 flex-1"
      />
      <Button
        type="submit"
        size="lg"
        className="group/button h-10 shrink-0 transition-all duration-300 hover:shadow-[0_0_20px_-4px] hover:shadow-primary/50"
      >
        Subscribe
        <ArrowRightIcon
          data-icon="inline-end"
          className="transition-transform duration-300 group-hover/button:translate-x-0.5"
        />
      </Button>
    </form>
  )
}
