'use client'

import * as React from 'react'
import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarDays, Clock, Edit, Loader2, Mail, Phone, Video, X } from 'lucide-react'
import { Avatar, Badge, Button, dsButton, Dropdown } from '@/components/ds'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { Attendance } from './Attendance'
import { placeOf, startsAt, statusOf, type Meeting, type QuestionnaireItem, type TeamMember } from './meetings'

const TIME_SLOTS = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4)
  const m = (i % 4) * 15
  const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  const h12 = h % 12 === 0 ? 12 : h % 12
  return { value, label: `${h12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
})

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-2 border-b border-border p-4 last:border-0">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

const EditButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <Button variant="text" size="icon" aria-label={label} title={label} onClick={onClick}><Edit aria-hidden="true" /></Button>
)

function Answers({ items }: { items?: QuestionnaireItem[] }) {
  if (!items?.length) return null
  return (
    <dl className="space-y-2 rounded-md bg-muted p-3">
      {items.map((qa, i) => (
        <div key={i}>
          <dt className="text-xs text-text-secondary">{qa.question}</dt>
          <dd className="break-words text-sm text-foreground">{qa.answer}</dd>
        </div>
      ))}
    </dl>
  )
}

function Person({ name, sub, email, phone }: { name: string; sub?: string; email?: string; phone?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar name={name} />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{name}</p>
        {sub && <p className="text-xs text-text-secondary">{sub}</p>}
        <p className="flex flex-wrap gap-x-3 text-xs text-text-secondary">
          {email && <a href={`mailto:${email}`} className="flex min-h-6 items-center gap-1 break-all hover:text-foreground hover:underline"><Mail className="h-3.5 w-3.5" aria-hidden="true" />{email}</a>}
          {phone && <span className="flex min-h-6 items-center gap-1"><Phone className="h-3.5 w-3.5" aria-hidden="true" />{phone}</span>}
        </p>
      </div>
    </div>
  )
}

export function MeetingDetailDialog({
  meeting, open, onOpenChange, onUpdate, onDelete, onRemove, onReschedule, onMark, team = []
}: {
  meeting: Meeting | null
  open: boolean
  onOpenChange: (v: boolean) => void
  onUpdate?: (m: Meeting) => void | Promise<void>
  onDelete?: (id: number) => void | Promise<void>
  /** Deletes a meeting that is already cancelled. */
  onRemove?: (id: number) => void | Promise<void>
  onReschedule?: (id: number, date: string, time: string) => Promise<boolean>
  onMark: (id: number, status: 'completed' | 'no_show' | 'confirmed') => Promise<void>
  team: TeamMember[]
}) {
  // ── Per-field edit state ──
  type EditableField = 'host' | 'notes' | 'outcome'
  const [editingField, setEditingField] = useState<EditableField | null>(null)
  const [confirmingField, setConfirmingField] = useState<EditableField | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // ── Committed values (shown in view mode) ──
  const [notes, setNotes] = useState(meeting?.notes ?? '')
  const [outcome, setOutcome] = useState(meeting?.outcome ?? '')
  const [assignedTo, setAssignedTo] = useState<TeamMember | null>(meeting?.assignedTo || null)

  // ── Draft values (while editing) ──
  const [draftNotes, setDraftNotes] = useState(meeting?.notes ?? '')
  const [draftOutcome, setDraftOutcome] = useState(meeting?.outcome ?? '')
  const [draftAssignedTo, setDraftAssignedTo] = useState<TeamMember | null>(meeting?.assignedTo || null)

  // ── Reschedule / Delete state ──
  const [isRescheduling, setIsRescheduling] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [newDate, setNewDate] = useState<Date | undefined>(undefined)
  const [newTime, setNewTime] = useState('')
  const [popoverOpen, setPopoverOpen] = useState(false)

  // A meeting whose end time has already passed can't be rescheduled or cancelled.
  const isMeetingPast = React.useMemo(() => {
    if (!meeting?.start_time) return false
    const endTime = startsAt(meeting).getTime() + (meeting.duration_minutes ?? 0) * 60000
    return endTime < Date.now()
  }, [meeting?.start_time, meeting?.timezone, meeting?.duration_minutes])

  const resetReschedule = () => {
    if (meeting?.start_time) {
      // Read the date and clock time as written, without shifting to this browser's zone.
      const [year, month, day] = meeting.start_time.slice(0, 10).split('-').map(Number)
      const [hour, minute] = meeting.start_time.slice(11, 16).split(':').map(Number)
      setNewDate(new Date(year, month - 1, day))
      const total = Math.round((hour * 60 + minute) / 15) * 15
      const snapped = total >= 24 * 60 ? 0 : total
      const hours = String(Math.floor(snapped / 60)).padStart(2, '0')
      const minutes = String(snapped % 60).padStart(2, '0')
      setNewTime(`${hours}:${minutes}`)
    }
  }

  React.useEffect(() => {
    if (meeting) {
      setNotes(meeting.notes ?? '')
      setOutcome(meeting.outcome ?? '')
      setAssignedTo(meeting.assignedTo)
      setDraftNotes(meeting.notes ?? '')
      setDraftOutcome(meeting.outcome ?? '')
      setDraftAssignedTo(meeting.assignedTo)
      setEditingField(null)
      setConfirmingField(null)
      setIsRescheduling(false)
      setPopoverOpen(false)
      setIsDeleting(false)
      resetReschedule()
    }
  }, [meeting])

  if (!meeting) return null

  const place = placeOf(meeting)
  const status = statusOf(meeting.status)
  const attendees = meeting.attendees ?? []
  // Group events and meetings that have ended cannot be moved or cancelled.
  const locked = isMeetingPast || attendees.length > 0
  // A cancelled meeting is over: it can only be deleted, which takes it off the list.
  const cancelled = meeting.status === 'cancelled'
  const hasHost = !!assignedTo && assignedTo.id !== 0
  const started = !!meeting.start_time && startsAt(meeting).getTime() <= Date.now()
  // Each booking of a group event is marked for its own attendee.
  const attendance = (b: { id: number; status: string; canMarkOutcome?: boolean }) =>
    started && b.canMarkOutcome && b.status !== 'cancelled'
      ? <Attendance status={b.status} onMark={(next) => onMark(b.id, next)} />
      : null

  // ── Per-field helpers ──
  const startEdit = (field: EditableField) => {
    setDraftNotes(notes)
    setDraftOutcome(outcome)
    setDraftAssignedTo(assignedTo)
    setEditingField(field)
    setConfirmingField(null)
  }
  const cancelEdit = () => { setEditingField(null); setConfirmingField(null) }

  const handleFieldSave = async (field: EditableField) => {
    if (!meeting) return
    setIsSubmitting(true)
    try {
      const updated = {
        ...meeting,
        // Send only the field being edited: undefined is left out of the request, so a
        // value this screen never received cannot be overwritten with a blank.
        notes: field === 'notes' ? draftNotes : undefined,
        outcome: field === 'outcome' ? draftOutcome : undefined,
        assignedTo: (field === 'host' ? draftAssignedTo : assignedTo) as TeamMember,
      }
      await onUpdate?.(updated)
      if (field === 'notes') setNotes(draftNotes)
      if (field === 'outcome') setOutcome(draftOutcome)
      if (field === 'host') setAssignedTo(draftAssignedTo)
      setEditingField(null)
      setConfirmingField(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClick = () => {
    setIsDeleting(true)
  }

  const handleConfirmDelete = async () => {
    if (!meeting) return
    setIsSubmitting(true)
    try {
      await (cancelled ? onRemove : onDelete)?.(meeting.id)
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRescheduleSubmit = async () => {
    if (!meeting || !newDate || !newTime) return
    setIsSubmitting(true)
    try {
      const dateStr = format(newDate, 'yyyy-MM-dd')
      // Keep the form open when the server refuses the time, so another can be picked.
      if (await onReschedule?.(meeting.id, dateStr, newTime) !== false) setIsRescheduling(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Cancel / Save, then a second step that asks to confirm before anything is sent.
  const editActions = (field: EditableField, question: string) => (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {confirmingField === field ? (
        <>
          <p className="mr-auto text-xs font-medium text-warning">{question}</p>
          <Button variant="outline" size="sm" onClick={cancelEdit} disabled={isSubmitting}>Cancel</Button>
          <Button size="sm" onClick={() => handleFieldSave(field)} loading={isSubmitting}>Confirm</Button>
        </>
      ) : (
        <>
          <Button variant="text" size="sm" onClick={cancelEdit}>Discard</Button>
          <Button variant="outline" size="sm" onClick={() => setConfirmingField(field)}>Save</Button>
        </>
      )}
    </div>
  )

  const textSection = (field: 'notes' | 'outcome', title: string, value: string, draft: string, setDraft: (v: string) => void, empty: string) => (
    <Section title={title} action={editingField !== field && <EditButton label={`Edit ${field}`} onClick={() => startEdit(field)} />}>
      {editingField === field ? (
        <>
          <Textarea aria-label={title} value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Add meeting ${field}...`} className="min-h-24 text-base sm:text-sm" />
          {editActions(field, `Save this ${field === 'notes' ? 'note' : 'outcome'}?`)}
        </>
      ) : (
        <p className="whitespace-pre-wrap break-words text-sm text-foreground">
          {value || <span className="text-text-secondary">{empty}</span>}
        </p>
      )}
    </Section>
  )

  const facts = [
    ['Date', meeting.date],
    ['Time', meeting.time],
    ['Duration', meeting.duration],
    ...(meeting.eventType ? [['Format', meeting.eventType.type === 'group' ? 'Group event' : 'One-on-one']] : []),
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideCloseButton className="flex h-[100dvh] w-screen max-w-none flex-col gap-0 overflow-hidden bg-card p-0 sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-4xl">
        <header className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="text-base font-semibold text-foreground">{meeting.title}</DialogTitle>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <DialogDescription className="flex flex-wrap items-center gap-x-3 text-xs text-text-secondary">
              <span className="flex items-center gap-1"><place.icon className="h-3.5 w-3.5" aria-hidden="true" />{place.label}</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{meeting.time} · {meeting.duration}</span>
            </DialogDescription>
          </div>
          <DialogClose className={dsButton({ variant: 'text', size: 'icon' })}>
            <X aria-hidden="true" /><span className="sr-only">Close</span>
          </DialogClose>
        </header>

        <div className="custom-scrollbar grid min-h-0 flex-1 content-start overflow-y-auto lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <Section title={attendees.length ? `Attendees (${attendees.length})` : 'Participant'}>
              {attendees.length ? (
                <ul className="space-y-4">
                  {attendees.map((a, i) => (
                    <li key={i} className="space-y-2">
                      <Person name={a.lead.name} email={a.lead.email} phone={a.lead.phone} />
                      <Answers items={a.questionnaire} />
                      {attendance(a)}
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <Person name={meeting.lead.name} sub={[meeting.lead.profession, meeting.lead.company].filter(Boolean).join(' · ')} email={meeting.lead.email} phone={meeting.lead.phone} />
                  <Answers items={meeting.questionnaire} />
                </>
              )}
            </Section>
            {!attendees.length && attendance(meeting) && <Section title="Attendance">{attendance(meeting)}</Section>}
            {textSection('notes', 'Meeting notes', notes, draftNotes, setDraftNotes, 'No notes yet.')}
            {textSection('outcome', 'Outcome', outcome, draftOutcome, setDraftOutcome, 'No outcome recorded yet.')}
          </div>

          <div className="border-t border-border lg:border-l lg:border-t-0">
            <Section title="Host" action={editingField !== 'host' && <EditButton label="Change host" onClick={() => startEdit('host')} />}>
              {editingField === 'host' ? (
                <>
                  <Dropdown
                    value={draftAssignedTo?.email || ''}
                    onChange={(v) => {
                      const m = team.find(t => t.email === v)
                      if (m) setDraftAssignedTo(m)
                    }}
                    placeholder="Select host"
                    options={team.filter(m => !m.status || m.status.toLowerCase() !== 'invited').map(m => ({ value: m.email, label: m.name || m.email }))}
                  />
                  {editActions('host', `Change host to ${draftAssignedTo?.name ?? 'Unassigned'}?`)}
                </>
              ) : (
                <Person name={hasHost ? assignedTo!.name : 'Unassigned'} sub={hasHost ? assignedTo!.role : 'Waiting for host'} />
              )}
            </Section>

            <Section title="Schedule">
              <dl className="space-y-1 text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-text-secondary">{label}</dt>
                    <dd className="text-right font-medium text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <div className="space-y-2 p-4">
              {isRescheduling ? (
                <>
                  <h3 className="text-sm font-semibold text-foreground">Reschedule meeting</h3>
                  <Popover modal={true} open={popoverOpen} onOpenChange={setPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarDays aria-hidden="true" />{newDate ? format(newDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="z-[110] w-auto p-0" align="center">
                      <Calendar
                        mode="single"
                        selected={newDate}
                        onSelect={(date) => { setNewDate(date); setPopoverOpen(false) }}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <Dropdown value={newTime} onChange={setNewTime} placeholder="Select time" options={TIME_SLOTS} />
                  <p className="text-xs text-text-secondary">Time zone: {meeting.timezone}</p>
                  <div className="flex justify-end gap-2">
                    <Button variant="text" onClick={() => { resetReschedule(); setIsRescheduling(false) }} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleRescheduleSubmit} disabled={!newDate || !newTime} loading={isSubmitting}>Confirm</Button>
                  </div>
                </>
              ) : isDeleting ? (
                <div role="alert" className="space-y-2 rounded-xl border border-destructive-border bg-destructive-bg p-3">
                  <p className="text-sm font-semibold text-destructive">{cancelled ? 'Delete this meeting?' : 'Cancel this meeting?'}</p>
                  <p className="text-xs text-destructive">{cancelled ? 'It will be removed from your list.' : 'This cannot be undone.'}</p>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsDeleting(false)} disabled={isSubmitting}>Keep it</Button>
                    <Button variant="dangerSolid" size="sm" onClick={handleConfirmDelete} loading={isSubmitting}>{cancelled ? 'Yes, delete' : 'Yes, cancel'}</Button>
                  </div>
                </div>
              ) : (
                <>
                  {meeting.meetingLink && !isMeetingPast && (
                    <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className={dsButton({ variant: 'outline' }) + ' w-full'}>
                      <Video aria-hidden="true" />Join meeting
                    </a>
                  )}
                  {cancelled ? (
                    <>
                      <p className="text-xs text-text-secondary">This meeting was cancelled.</p>
                      {attendees.length === 0 && <Button variant="danger" className="w-full" onClick={handleDeleteClick}>Delete meeting</Button>}
                    </>
                  ) : (<>
                  {locked && (
                    <p className="text-xs text-text-secondary">
                      {isMeetingPast ? 'This meeting has already happened and can no longer be changed.' : 'Group events cannot be rescheduled or cancelled here.'}
                    </p>
                  )}
                  <Button variant="outline" className="w-full" onClick={() => setIsRescheduling(true)} disabled={locked}>Reschedule meeting</Button>
                  <Button variant="danger" className="w-full" onClick={handleDeleteClick} disabled={locked}>Cancel meeting</Button>
                  </>)}
                </>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
