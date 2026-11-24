'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRightIcon, LoaderCircleIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { sanitizeInternalRedirect } from '@/lib/auth-redirect'

type AuthMode = 'login' | 'signup'

function safeAuthMessage(error: { message?: string; code?: string; status?: number }, mode: AuthMode) {
  const message = error.message ?? ''
  const code = error.code ?? ''
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'Please confirm your email using the link we sent before signing in.'
  }
  if (code === 'weak_password' || /password should be at least|weak password/i.test(message)) {
    return 'Choose a stronger password with at least 8 characters.'
  }
  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit' || error.status === 429 || /rate limit|too many requests/i.test(message)) {
    return 'Too many attempts. Please wait a little and try again.'
  }
  if (/invalid login credentials|user not found|already registered|email address is already/i.test(message)) {
    return mode === 'login'
      ? 'Invalid email or password. If your account is new, confirm your email before signing in.'
      : 'We could not complete sign-up with those details. Try signing in or use another email address.'
  }
  return 'We could not complete that request. Please try again.'
}

function callbackUrl(next: string) {
  const callback = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
  try {
    const url = new URL(callback, window.location.origin)
    url.searchParams.set('next', next)
    return url.toString()
  } catch {
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`
  }
}

export function AuthForm({ mode, next = '/dashboard', authError = false }: { mode: AuthMode; next?: string; authError?: boolean }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [message, setMessage] = React.useState(authError ? 'Your sign-in link could not be verified. Please try again.' : '')
  const isSignup = mode === 'signup'
  const safeNext = sanitizeInternalRedirect(next)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')

    try {
      const client = createClient()
      if (isSignup) {
        const fullName = String(form.get('fullName') ?? '').trim()
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callbackUrl(safeNext),
            data: { full_name: fullName },
          },
        })
        if (error) {
          setMessage(safeAuthMessage(error, mode))
        } else if (data.session) {
          router.replace(safeNext)
          router.refresh()
        } else {
          setMessage('Check your inbox for a confirmation link. Your account will be ready as soon as you confirm your email.')
        }
        return
      }

      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(safeAuthMessage(error, mode))
        return
      }
      router.replace(safeNext)
      router.refresh()
    } catch {
      setMessage('We could not complete that request. Please try again.')
    } finally {
      setPending(false)
    }
  }

  async function socialSignIn(provider: 'google' | 'github') {
    setPending(true)
    setMessage('')
    try {
      const { data, error } = await createClient().auth.signInWithOAuth({
        provider,
        options: { redirectTo: callbackUrl(safeNext) },
      })
      if (error || !data.url) {
        setMessage('This sign-in option is unavailable right now. Try email and password instead.')
        setPending(false)
        return
      }
      window.location.assign(data.url)
    } catch {
      setPending(false)
      setMessage('This sign-in option is unavailable right now. Try email and password instead.')
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" variant="outline" size="lg" disabled={pending} onClick={() => socialSignIn('google')}>
          <span aria-hidden="true" className="font-semibold">G</span> Continue with Google
        </Button>
        <Button type="button" variant="outline" size="lg" disabled={pending} onClick={() => socialSignIn('github')}>
          <span aria-hidden="true" className="font-mono text-xs font-semibold">GH</span> Continue with GitHub
        </Button>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or use email<span className="h-px flex-1 bg-border" /></div>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        {isSignup && <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="full-name">Full name<Input id="full-name" name="fullName" autoComplete="name" minLength={2} maxLength={100} required /></label>}
        <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="auth-email">Email address<Input id="auth-email" name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="auth-password">Password<Input id="auth-password" name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={isSignup ? 8 : 1} required /></label>
        {message && <p role="status" aria-live="polite" className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground">{message}</p>}
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : null}
          {pending ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          {!pending && <ArrowRightIcon data-icon="inline-end" />}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? 'Already a member?' : 'New to the Sib?'}{' '}
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href={`${isSignup ? '/login' : '/signup'}${safeNext !== '/dashboard' ? `?next=${encodeURIComponent(safeNext)}` : ''}`}>
          {isSignup ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
