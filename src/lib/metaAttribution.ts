/**
 * What a landing page can tell Meta about a visitor: the ad click (fbclid / _fbc), the browser (_fbp), the page, and an
 * id for this lead that the Meta pixel can share so the lead is counted once.
 */
export interface Attribution {
  fbclid?: string
  fbc?: string
  fbp?: string
  url?: string
  event_id: string
}

const cookie = (name: string): string | undefined => {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return m ? decodeURIComponent(m[1]) : undefined
}

const newId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto) ? crypto.randomUUID() : `lb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

/**
 * `embedded` pages sit in a frame on someone else's site, where this page cannot read that site's cookies or address.
 * The embed code copies them into this page's own address (fbclid, fbc, fbp, u), and they are read from there.
 */
export function collectAttribution(embedded: boolean): Attribution {
  if (typeof window === 'undefined') return { event_id: newId() }

  const q = new URLSearchParams(window.location.search)
  const key = 'lb_fbclid'

  // Some browsers refuse storage inside a frame; the address alone is then enough.
  let kept: string | null = null
  try { kept = sessionStorage.getItem(key) } catch { /* no storage */ }
  const fbclid = q.get('fbclid') || kept || undefined
  if (fbclid) { try { sessionStorage.setItem(key, fbclid) } catch { /* no storage */ } }

  return {
    fbclid,
    fbc: (embedded ? q.get('fbc') : cookie('_fbc')) || undefined,
    fbp: (embedded ? q.get('fbp') : cookie('_fbp')) || undefined,
    url: embedded ? (q.get('u') || document.referrer || undefined) : window.location.href.split(/[?#]/)[0],
    event_id: newId(),
  }
}
