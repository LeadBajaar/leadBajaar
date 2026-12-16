import type { EventType } from '@/types/events'

/** Public booking page address: /{owner-name}/{slug-or-id}. '#' when the owner has no name. */
export function bookingUrl(eventType: EventType, userName?: string) {
  // @ts-ignore - owner may not be strongly typed here
  const owner: string | undefined = eventType.owner?.name || userName
  const username = owner?.toLowerCase().replace(/\s+/g, '-')
  if (!username || typeof window === 'undefined') return '#'
  return `${window.location.origin}/${username}/${eventType.slug || eventType.id}`
}
