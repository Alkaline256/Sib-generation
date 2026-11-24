import Link from 'next/link'
import { AuthForm } from '@/components/auth-form'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAuthRedirect } from '@/lib/auth-redirect'

type LoginSearchParams = { next?: string | string[]; redirectTo?: string | string[]; error?: string | string[] }

export default async function LoginPage({ searchParams }: { searchParams: Promise<LoginSearchParams> }) {
  const params = await searchParams
  const next = getAuthRedirect(params)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect(next)

  return <main className="grid min-h-screen place-items-center px-5 py-24"><section className="w-full max-w-md rounded-3xl border border-border bg-card/70 p-7 shadow-2xl sm:p-9" aria-labelledby="auth-title">
    <Link href="/" className="font-display text-sm font-semibold tracking-tight">Itsib <span className="text-primary">Africa</span></Link>
    <p className="mt-8 font-mono text-xs uppercase tracking-[0.16em] text-primary">Welcome back</p>
    <h1 id="auth-title" className="mt-2 font-display text-3xl font-semibold tracking-tight">Sign in to your Sib</h1>
    <p className="mt-2 mb-7 text-sm leading-relaxed text-muted-foreground">Pick up where your community left off.</p>
    <AuthForm mode="login" next={next} authError={Array.isArray(params.error) ? params.error[0] === 'auth' : params.error === 'auth'} />
  </section></main>
}
