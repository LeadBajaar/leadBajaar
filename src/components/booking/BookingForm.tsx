'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Button, Dropdown, Field, FilterChip, InlineError, Skeleton, TextInput } from '@/components/ds'
import { api } from '@/lib/api'
import { validateQuestionResponse } from '@/lib/validations/questions'
import { eventTypeService } from '@/services/event-types'
import type { EventType, Question } from '@/types/events'
import { QuestionInput, type Answer } from './QuestionInput'

/** What the user already told the Copilot. */
export interface BookingPrefill {
  meeting_type?: string
  name?: string
  email?: string
  phone?: string
  date?: string
  time?: string
}

export interface BookedMeeting { attendee_name: string; start_time: string }

const timeLabel = (slot: string) => format(new Date(slot), 'h:mm a')

/** Puts the name, email and phone already given into the matching questions. */
function prefillAnswers(questions: Question[], prefill: BookingPrefill) {
  const answers: Record<string, Answer> = {}
  for (const q of questions) {
    const label = q.question.toLowerCase()
    const value =
      q.type === 'email' || label.includes('email') ? prefill.email
        : q.type === 'phone' || label.includes('phone') || label.includes('mobile') ? prefill.phone
          : label === 'name' || label === 'full name' ? prefill.name
            : undefined
    if (value) answers[q.id] = value
  }
  return answers
}

/**
 * The booking link's questions inside the chat. It reads free times and saves through
 * the same endpoints as the public booking page, so the same rules apply.
 */
export function BookingForm({ prefill, onBooked }: { prefill: BookingPrefill; onBooked: (meeting: BookedMeeting) => void }) {
  const [links, setLinks] = useState<EventType[] | null>(null)
  const [linkId, setLinkId] = useState('')
  const [date, setDate] = useState(prefill.date ?? '')
  const [slots, setSlots] = useState<string[] | null>(null)
  const [slot, setSlot] = useState('')
  const [slotNote, setSlotNote] = useState('')
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState('')
  const [saving, setSaving] = useState(false)
  const [reload, setReload] = useState(0)

  const link = links?.find((l) => String(l.id) === linkId)
  const questions = (link?.questions ?? []).filter((q) => q.active !== false) as Question[]
  const timezone = link?.scheduling?.timezone || 'UTC'

  useEffect(() => {
    eventTypeService.getAll()
      .then((data) => {
        const active = (data || []).filter((l) => l.active !== false)
        setLinks(active)
        const wanted = prefill.meeting_type?.toLowerCase()
        const match = active.find((l) => wanted && l.title.toLowerCase().includes(wanted))
        const first = match ?? (active.length === 1 ? active[0] : undefined)
        if (first) setLinkId(String(first.id))
      })
      .catch(() => { setLinks([]); setFailure('Could not load your booking links.') })
  }, [])

  useEffect(() => {
    if (link) setAnswers((current) => ({ ...prefillAnswers(questions, prefill), ...current }))
  }, [linkId, links])

  useEffect(() => {
    setSlot('')
    setSlotNote('')
    if (!linkId || !date) { setSlots(null); return }
    let stale = false
    setSlots(null)
    api.get(`/event-types/${linkId}/availability`, { params: { date } })
      .then((response: any) => {
        if (stale) return
        const free: string[] = (response.data.slots || []).map((s: any) => s.startTime)
        setSlots(free)
        const asked = free.find((s) => s.slice(11, 16) === prefill.time)
        if (asked) setSlot(asked)
        else if (prefill.time && date === prefill.date && free.length) setSlotNote(`${prefill.time} is not free that day. Pick another time.`)
      })
      .catch(() => { if (!stale) { setSlots([]); setFailure('Could not load free times.') } })
    return () => { stale = true }
  }, [linkId, date, reload])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!link) return

    const found: Record<string, string> = {}
    for (const q of questions) {
      const value = answers[q.id]
      const empty = !value || value.length === 0
      if (empty) {
        if (q.required) found[q.id] = 'Please answer this question'
      } else if (!Array.isArray(value)) {
        const check = validateQuestionResponse(q.type, value, q.question)
        if (!check.isValid) found[q.id] = check.error || 'Invalid answer'
      }
    }
    if (!slot) found.slot = 'Pick a date and a time'
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    setFailure('')
    try {
      await api.post('/bookings', {
        eventTypeId: link.id,
        date,
        time: slot.slice(11, 19),
        duration: link.duration,
        timezone,
        answers,
      })
      const name = questions.find((q) => ['name', 'full name'].includes(q.question.toLowerCase()))
      onBooked({
        attendee_name: String((name && answers[name.id]) || prefill.name || link.title),
        start_time: format(new Date(slot), 'd MMM yyyy, h:mm a'),
      })
    } catch (err: any) {
      setFailure(err.message || 'Could not book the meeting. Please try again.')
      setReload((n) => n + 1)
    } finally {
      setSaving(false)
    }
  }

  if (links === null) return <div className="mt-2.5 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-9 w-full" /></div>

  return (
    <form onSubmit={submit} noValidate className="mt-2.5 space-y-3 whitespace-normal">
      {links.length > 1 && (
        <Field label="Meeting type">
          {({ id }) => <Dropdown id={id} value={linkId} onChange={(v) => { setLinkId(v); setAnswers({}); setErrors({}) }} placeholder="Choose a meeting type" options={links.map((l) => ({ value: String(l.id), label: `${l.title} (${l.duration} min)` }))} />}
        </Field>
      )}

      {link && (
        <>
          <Field label="Date" error={errors.slot && !date ? errors.slot : undefined}>
            {(ids) => <TextInput {...ids} type="date" min={format(new Date(), 'yyyy-MM-dd')} value={date} onChange={(e) => setDate(e.target.value)} />}
          </Field>

          {date && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-text-secondary">Time ({timezone})</p>
              {slots === null ? <Skeleton className="h-8 w-full" /> : slots.length === 0 ? (
                <p className="text-sm text-text-secondary">No free times on this day. Try another date.</p>
              ) : (
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                  {slots.map((s) => <FilterChip key={s} selected={s === slot} onSelect={() => { setSlot(s); setSlotNote('') }}>{timeLabel(s)}</FilterChip>)}
                </div>
              )}
              {slotNote && <p className="text-xs text-warning">{slotNote}</p>}
              {errors.slot && !slot && <p className="text-xs text-destructive">{errors.slot}</p>}
            </div>
          )}

          {questions.map((q) => (
            <QuestionInput key={q.id} question={q} value={answers[q.id]} error={errors[q.id]} onChange={(value) => setAnswers((current) => ({ ...current, [q.id]: value }))} />
          ))}
        </>
      )}

      {failure && <InlineError>{failure}</InlineError>}

      <Button type="submit" className="w-full" disabled={!link} loading={saving}>Book meeting</Button>
    </form>
  )
}
