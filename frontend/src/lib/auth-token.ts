const baseURL = import.meta.env.VITE_API_BASE_URL

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL must be set in the environment')
}

let accessToken: string | null = null
let lastRefreshTime = 0
const REFRESH_COOLDOWN_MS = 5000

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken(): string | null {
  return accessToken
}

function extractToken(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null

  const data = body as Record<string, unknown>
  const rawSession =
    data.session ??
    (data.data && typeof data.data === 'object'
      ? (data.data as Record<string, unknown>).session
      : undefined) ??
    (data.user && typeof data.user === 'object'
      ? (data.user as Record<string, unknown>).session
      : undefined) ??
    data

  if (!rawSession || typeof rawSession !== 'object') return null

  const s = rawSession as Record<string, unknown>
  return (
    (s.accessToken as string | undefined) ??
    (s.token as string | undefined) ??
    null
  )
}

/**
 * Re-fetch the JWT from better-auth's /api/auth/token endpoint (the httpOnly
 * session cookie is sent automatically) and rotate the in-memory access token.
 *
 * A cooldown prevents rapid token rotation. Returns null when there is no
 * active session. Pass `force = true` to bypass the cooldown (used on 401).
 */
export async function refreshAccessToken(force = false): Promise<string | null> {
  const now = Date.now()
  if (!force && accessToken && now - lastRefreshTime < REFRESH_COOLDOWN_MS) {
    return accessToken
  }

  try {
    const res = await fetch(`${baseURL}/api/auth/token`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    })

    if (!res.ok) {
      setAccessToken(null)
      lastRefreshTime = now
      return null
    }

    const body = await res.json()
    const token = extractToken(body)
    if (token) {
      setAccessToken(token)
      lastRefreshTime = now
    }
    return token
  } catch {
    setAccessToken(null)
    lastRefreshTime = now
    return null
  }
}
