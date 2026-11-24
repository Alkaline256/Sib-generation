import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAuthRedirect } from '@/lib/auth-redirect'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const destination = getAuthRedirect({
    next: url.searchParams.get('next') ?? undefined,
    redirectTo: url.searchParams.get('redirectTo') ?? undefined,
  })

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL(destination, url.origin))
  }

  return NextResponse.redirect(new URL('/login?error=auth', url.origin))
}
