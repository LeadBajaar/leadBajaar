'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { FileText, Loader2, Mail, Phone, User, Video } from 'lucide-react'
import { ActionMenu, Badge, Dropdown, type MenuItem } from '@/components/ds'
import { toTelHref } from '@/lib/phone'
import { cn } from '@/lib/utils'
import { ContactButtons } from './ContactButtons'
import { formatDateHeader, groupMeetingsByDate, placeOf, statusOf, type Meeting, type TeamMember } from './meetings'

const durationText = (meeting: Meeting) => (meeting.duration || '30 min').replace(/minutes?/, 'min')

function HostPicker({ meeting, team, onUpdate }: { meeting: Meeting; team: TeamMember[]; onUpdate: (m: Meeting) => Promise<void> }) {
  const [saving, setSaving] = useState(false)
  const options = team.filter((m) => !m.status || m.status.toLowerCase() !== 'invited')

  const change = async (email: string) => {
    const host = team.find((t) => t.email === email)
    if (!host || host.id === meeting.agent?.id) return
    setSaving(true)
    try {
      await onUpdate({ ...meeting, notes: undefined, outcome: undefined, assignedTo: host, agent: { id: host.id, name: host.name } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden text-xs text-text-secondary 2xl:inline">Host</span>
      <div className="w-36 2xl:w-40">
        <Dropdown
          value={team.find((t) => t.id === meeting.agent?.id)?.email ?? ''}
          onChange={change}
          disabled={saving}
          placeholder={meeting.agent?.name || 'Unassigned'}
          className="rounded-full border-transparent bg-purple-bg font-medium text-purple"
          options={options.map((m) => ({ value: m.email, label: m.name || m.email }))}
        />
      </div>
      {saving && <Loader2 className="h-4 w-4 animate-spin text-text-secondary motion-reduce:animate-none" aria-label="Saving host" />}
    </div>
  )
}

// The stripe repeats the status badge's colour, so the list can be scanned.
const stripes = { success: 'before:bg-success', warning: 'before:bg-warning', danger: 'before:bg-destructive', neutral: 'before:bg-info' }

function MeetingRow({ meeting, team, onSelect, onUpdate }: {
  meeting: Meeting; team: TeamMember[]; onSelect: (m: Meeting) => void; onUpdate?: (m: Meeting) => Promise<void>
}) {
  const place = placeOf(meeting)
  const status = statusOf(meeting.status)
  const { name, email, phone } = meeting.lead

  const items: MenuItem[] = [
    { label: 'View details', icon: FileText, onSelect: () => onSelect(meeting) },
    ...(meeting.meetingLink ? [{ label: 'Join meeting', icon: Video, onSelect: () => { window.open(meeting.meetingLink, '_blank') } }] : []),
    ...(phone ? [{ label: 'Call lead', icon: Phone, onSelect: () => { window.open(toTelHref(phone)) } }] : []),
    ...(email ? [{ label: 'Send email', icon: Mail, onSelect: () => { window.open(`mailto:${email}`) } }] : []),
  ]

  return (
    <li className={cn('relative flex flex-col gap-3 px-4 py-3 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-full hover:bg-muted lg:flex-row lg:items-center', stripes[status.tone])}>
      <button type="button" onClick={() => onSelect(meeting)} className="flex min-w-0 flex-1 items-start gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="w-16 shrink-0">
          <span className="block text-sm font-semibold tabular-nums text-info">{meeting.time}</span>
          <span className="block text-xs text-text-secondary">{durationText(meeting)}</span>
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex flex-wrap items-center gap-2">
            {meeting.eventType && <span aria-hidden="true" title={meeting.eventType.title} className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: meeting.eventType.color || '#4f46e5' }} />}
            <span className="truncate text-sm font-semibold text-foreground">{meeting.title}</span>
            {meeting.eventType?.title && meeting.eventType.title !== meeting.title && <Badge tone="info">{meeting.eventType.title}</Badge>}
            <span className="lg:hidden"><Badge tone={status.tone}>{status.label}</Badge></span>
          </span>
          {(phone || email) && <span className="block truncate text-xs text-text-secondary">{[phone, email].filter(Boolean).join(' · ')}</span>}
          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <place.icon className="h-3.5 w-3.5" aria-hidden="true" />{place.label}
          </span>
        </span>
      </button>

      <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
        {onUpdate ? (
          <HostPicker meeting={meeting} team={team} onUpdate={onUpdate} />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-bg px-2.5 py-1 text-xs font-medium text-purple">
            <User className="h-3.5 w-3.5" aria-hidden="true" />Host: {meeting.agent?.name || 'Unassigned'}
          </span>
        )}
        <span className="hidden w-24 justify-center lg:flex"><Badge tone={status.tone}>{status.label}</Badge></span>
        <span className="ml-auto flex items-center gap-1 lg:ml-0">
          <ContactButtons name={name} phone={phone} />
          <ActionMenu label={`More actions for ${meeting.title}`} items={items} className="rounded-full" />
        </span>
      </div>
    </li>
  )
}

/** Calls onLoadMore when the returned ref scrolls into view. */
function useInfiniteScroll(onLoadMore: () => void, hasMore: boolean) {
  const observer = useRef<IntersectionObserver | null>(null)
  const onLoadMoreRef = useRef(onLoadMore)

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  return useCallback((node: HTMLDivElement | null) => {
    observer.current?.disconnect()
    if (node && hasMore) {
      observer.current = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) onLoadMoreRef.current() },
        { threshold: 0.1, rootMargin: '100px' }
      )
      observer.current.observe(node)
    }
  }, [hasMore])
}

/** Meetings grouped by day, loading the next page as the end scrolls into view. */
export function MeetingList({ meetings, descending, team, hasMore, onLoadMore, onSelect, onUpdate }: {
  meetings: Meeting[]
  descending?: boolean
  team: TeamMember[]
  hasMore: boolean
  onLoadMore: () => void
  onSelect: (m: Meeting) => void
  onUpdate?: (m: Meeting) => Promise<void>
}) {
  const sentinel = useInfiniteScroll(onLoadMore, hasMore)

  return (
    <>
      {Object.entries(groupMeetingsByDate(meetings, descending)).map(([date, day]) => {
        const heading = formatDateHeader(date)
        return (
        <section key={date}>
          <h3 className={cn('sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-border px-4 py-2 text-xs font-semibold', heading.startsWith('Today') ? 'bg-info-bg text-info' : 'bg-muted text-foreground')}>
            {heading}
            <span className="font-normal text-text-secondary">{day.length} {day.length === 1 ? 'meeting' : 'meetings'}</span>
          </h3>
          <ul className="divide-y divide-border border-b border-border">
            {day.map((m) => <MeetingRow key={m.id} meeting={m} team={team} onSelect={onSelect} onUpdate={onUpdate} />)}
          </ul>
        </section>
        )
      })}
      <div ref={sentinel} role="status" className="flex items-center justify-center gap-2 px-4 py-4 text-xs text-text-secondary">
        {hasMore
          ? <><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />Loading more meetings</>
          : 'That is the end of the list.'}
      </div>
    </>
  )
}
