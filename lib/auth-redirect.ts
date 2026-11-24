const DEFAULT_AUTH_REDIRECT = '/dashboard'
const INTERNAL_ORIGIN = 'https://itsib-internal.invalid'

export function sanitizeInternalRedirect(candidate: string | string[] | null | undefined): string {
  const value = Array.isArray(candidate) ? candidate[0] : candidate
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return DEFAULT_AUTH_REDIRECT
  }

  try {
    const url = new URL(value, INTERNAL_ORIGIN)
    if (url.origin !== INTERNAL_ORIGIN) return DEFAULT_AUTH_REDIRECT
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return DEFAULT_AUTH_REDIRECT
  }
}

export function getAuthRedirect(params: {
  next?: string | string[]
  redirectTo?: string | string[]
}): string {
  return sanitizeInternalRedirect(params.next ?? params.redirectTo)
}
