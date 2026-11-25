'use client'

import * as React from 'react'
import { ArrowRightIcon, CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

type SignupState = 'idle' | 'pending' | 'success' | 'duplicate' | 'invalid' | 'error'

export function NewsletterForm() {
  const [state, setState] = React.useState<SignupState>('idle')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('invalid')
      return
    }

    setState('pending')
    try {
      const { error } = await createClient().from('newsletter_subscribers').insert({ email })
      if (error?.code === '23505') {
        setState('duplicate')
        return
      }
      if (error) {
        setState('error')
        return
      }
      formElement.reset()
      setState('success')
    } catch {
      setState('error')
    }
  }

  if (state === 'success') return <p role="status" className="flex items-center gap-2 text-sm text-verdant"><CheckIcon className="size-4" aria-hidden="true" />You&apos;re subscribed. Welcome to the Sib.</p>
  if (state === 'duplicate') return <p role="status" className="text-sm text-muted-foreground">You&apos;re already on the list. Thanks for staying connected.</p>

  return <form className="flex flex-col gap-2" onSubmit={submit}>
    <label htmlFor="newsletter-email" className="sr-only">Email address</label>
    <Input id="newsletter-email" name="email" type="email" required maxLength={254} placeholder="you@example.com" autoComplete="email" className="h-10 flex-1" disabled={state === 'pending'} aria-invalid={state === 'invalid'} aria-describedby={state === 'invalid' ? 'newsletter-email-error' : undefined} onChange={() => state === 'invalid' && setState('idle')} />
    {state === 'invalid' && <p id="newsletter-email-error" role="alert" className="text-xs text-destructive">Enter a valid email address to subscribe.</p>}
    {state === 'error' && <p role="alert" className="text-xs text-destructive">We couldn&apos;t add you just now. Please try again.</p>}
    <Button type="submit" size="lg" disabled={state === 'pending'} className="group/button h-10 w-full transition-all duration-300 hover:shadow-[0_0_20px_-4px] hover:shadow-primary/50">
      {state === 'pending' ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : null}{state === 'pending' ? 'Subscribing…' : 'Subscribe'}{state !== 'pending' && <ArrowRightIcon data-icon="inline-end" className="transition-transform duration-300 group-hover/button:translate-x-0.5" />}
    </Button>
  </form>
}
