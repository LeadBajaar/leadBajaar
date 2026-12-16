/**
 * The one place that decides where the LeadBajaar API lives.
 * Everything else imports from here; do not read the URL env vars or write the host anywhere else.
 *
 * - Production builds always use the live API.
 * - Development uses http://localhost:8000, or NEXT_PUBLIC_API_URL when you set it in .env.local
 *   (for example to point at staging). Leave it unset to stay on your local backend.
 */
const PRODUCTION_ORIGIN = 'https://api.leadbajaar.com'
const DEVELOPMENT_ORIGIN = 'http://localhost:8000'

const withoutTrailingSlash = (value: string) => value.replace(/\/+$/, '')

const override = process.env.NEXT_PUBLIC_API_URL
  ? withoutTrailingSlash(process.env.NEXT_PUBLIC_API_URL).replace(/\/api$/, '')
  : null

const isProduction = process.env.NODE_ENV === 'production'

/** Backend root without "/api": CSRF cookie, websockets, direct links. */
export const BACKEND_ORIGIN: string = isProduction ? PRODUCTION_ORIGIN : (override ?? DEVELOPMENT_ORIGIN)

/** Base for every API call, e.g. `${API_BASE_URL}/leads`. */
export const API_BASE_URL: string = `${BACKEND_ORIGIN}/api`

/**
 * The public address outside services call (Facebook, WhatsApp, your own webhooks).
 * Always production, because a localhost address is useless to them. Shown to users to copy.
 */
export const PUBLIC_API_BASE_URL: string = `${PRODUCTION_ORIGIN}/api`
