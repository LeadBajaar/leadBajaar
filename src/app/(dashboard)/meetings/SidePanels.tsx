'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, Video } from 'lucide-react'
import { Button, dsButton, Panel, Skeleton } from '@/components/ds'
import { useUser } from '@/contexts/UserContext'
import { eventTypeService } from '@/services/event-types'
import { cn } from '@/lib/utils'
import type { EventType } from '@/types/events'
import { bookingUrl } from './bookingUrl'
import { ContactButtons } from './ContactButtons'
import { formatDateHeader, groupMeetingsByDate, placeOf, type Meeting } from './meetings'

export function NextMeeting({ meetings, onSelect, className }: { meetings: Meeting[]; onSelect: (m: Meeting) => void; className?: string }) {
  const [day] = Object.entries(groupMeetingsByDate(meetings.filter((m) => m.status !== 'cancelled')))
  if (!day) return null
  const [date, [meeting]] = day
  const place = placeOf(meeting)

  return (
    <Panel title="Next meeting" className={className}>
      <div className="space-y-3 p-4">
        <div className="rounded-xl bg-info-bg px-3 py-2">
          <p className="text-xl font-semibold tabular-nums text-info">{meeting.time}</p>
          <p className="text-xs text-text-secondary">{formatDateHeader(date)}</p>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{meeting.title}</p>
          <p className="flex items-center gap-1 text-xs text-text-secondary">
            <place.icon className="h-3.5 w-3.5" aria-hidden="true" />{place.label} · {meeting.duration}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {meeting.meetingLink && (
            <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className={cn(dsButton({ variant: 'outline', size: 'sm' }), 'rounded-full')}>
              <Video aria-hidden="true" />Join
            </a>
          )}
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => onSelect(meeting)}>Details</Button>
          <ContactButtons name={meeting.lead.name} phone={meeting.lead.phone} />
        </div>
      </div>
    </Panel>
  )
}

/** The links you send people to book you, ready to copy. */
export function BookingLinks({ onManage }: { onManage: () => void }) {
  const { user } = useUser()
  const [links, setLinks] = useState<EventType[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState<string | number | null>(null)

  useEffect(() => {
    eventTypeService.getAll()
      .then((data) => setLinks((data || []).filter((et: EventType) => et.active !== false)))
      .catch(() => { setFailed(true); setLinks([]) })
  }, [])

  const copy = (eventType: EventType) => {
    navigator.clipboard.writeText(bookingUrl(eventType, user?.name))
    setCopied(eventType.id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <Panel title="Booking links" note={links?.length ? `${links.length} active` : undefined}>
      {links === null ? (
        <div className="space-y-2 p-4"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>
      ) : links.length === 0 ? (
        <p className="px-4 py-4 text-sm text-text-secondary">
          {failed ? 'Could not load your booking links.' : 'No active links yet. Create one so people can book you.'}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {links.slice(0, 5).map((et) => (
            <li key={et.id} className="flex items-center justify-between gap-2 px-4 py-2">
              {/* The link's own colour, chosen by the user. */}
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-info" style={et.color ? { backgroundColor: et.color } : undefined} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{et.title}</p>
                <p className="text-xs text-text-secondary">{et.duration} min</p>
              </div>
              <Button variant="outline" size="icon" className="shrink-0 rounded-full" aria-label={`Copy link for ${et.title}`} onClick={() => copy(et)}>
                {copied === et.id ? <Check aria-hidden="true" className="text-success" /> : <Copy aria-hidden="true" />}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-border p-2">
        <Button variant="text" size="sm" className="w-full" onClick={onManage}>Manage booking links</Button>
      </div>
    </Panel>
  )
}
