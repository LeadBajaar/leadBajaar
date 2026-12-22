'use client'

/* The messages every meeting sends to the lead, with no workflow needed. */
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dropdown, Field, Toggle } from '@/components/ds'
import { DataText } from '@/components/messaging/DataText'
import { type MeetingEvent, type MeetingMessage, meetingMessagesApi, type MeetingMessages as Messages } from '@/lib/api/meetingMessages.api'
import { workflowsApi } from '@/lib/api/workflows.api'
import { LEAD_DATA, MEETING_DATA } from '@/lib/placeholders'
import { loadCloudTemplates, loadPayperwaTemplates } from '@/lib/whatsapp-templates'
import { type Options, providerChoices } from '../automations/workflows'

const EVENTS: { key: MeetingEvent; title: string }[] = [
  { key: 'booked', title: 'Booking confirmation' },
  { key: 'reminder', title: 'Reminder before the meeting' },
  { key: 'rescheduled', title: 'Meeting rescheduled' },
  { key: 'cancelled', title: 'Meeting cancelled' },
]

const REMINDER_TIMES = [
  { value: '15', label: '15 minutes before' },
  { value: '30', label: '30 minutes before' },
  { value: '60', label: '1 hour before' },
  { value: '120', label: '2 hours before' },
  { value: '1440', label: '1 day before' },
]

const DATA = [...LEAD_DATA, ...MEETING_DATA]

export function MeetingMessages() {
  const [messages, setMessages] = useState<Messages | null>(null)
  const [channels, setChannels] = useState<Options['channels']>({})
  const [templates, setTemplates] = useState<Options['cloudTemplates']>([])
  const [open, setOpen] = useState<MeetingEvent | null>(null)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const provider = messages?.whatsapp_provider

  useEffect(() => {
    meetingMessagesApi.get().then(setMessages).catch(() => setFailed(true))
    workflowsApi.options().then((o) => setChannels(o.channels)).catch(() => {})
  }, [])

  useEffect(() => {
    if (provider !== 'cloud' && provider !== 'payperwa') return
    setTemplates([])
    const load = provider === 'cloud' ? loadCloudTemplates : loadPayperwaTemplates
    load().then(setTemplates).catch(() => {})
  }, [provider])

  if (failed) return <p className="p-5 text-sm text-destructive">Could not load the meeting messages. Reload the page to try again.</p>
  if (!messages) return <p className="p-5 text-sm text-text-secondary">Loading meeting messages…</p>

  const change = (event: MeetingEvent, patch: Partial<MeetingMessage>) =>
    setMessages({ ...messages, events: { ...messages.events, [event]: { ...messages.events[event], ...patch } } })

  const save = async () => {
    setSaving(true)
    try {
      setMessages(await meetingMessagesApi.save(messages))
      toast.success('Meeting messages saved')
    } catch (error: any) {
      toast.error(error.message || 'Failed to save the meeting messages')
    } finally {
      setSaving(false)
    }
  }

  const usesTemplate = provider !== 'evolution'
  const anyWhatsApp = Object.values(messages.events).some((m) => m?.whatsapp)

  return (
    <section aria-label="Meeting messages to your leads" className="space-y-4 p-5 lg:p-6">
      <div className="space-y-1">
        <p className="font-bold text-foreground">Meeting messages to your leads</p>
        <p className="text-xs leading-relaxed text-text-secondary">Sent automatically for every meeting. The reminder is off until you switch it on; add other reminders and follow-ups in Automations.</p>
      </div>

      {anyWhatsApp && (
        <Field label="Send WhatsApp through">
          {({ id }) => <Dropdown id={id} placeholder="Channel" value={messages.whatsapp_provider} options={providerChoices(channels)}
            onChange={(whatsapp_provider) => setMessages({ ...messages, whatsapp_provider })} />}
        </Field>
      )}

      <ul className="divide-y divide-border rounded-lg border border-border">
        {/* A server that predates the reminder does not send it: the row is left out rather than failing. */}
        {EVENTS.filter(({ key }) => messages.events[key]).map(({ key, title }) => {
          const message = messages.events[key]
          const template = provider === 'cloud' ? message.template_id : message.template_name

          return (
            <li key={key} className="space-y-3 p-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="w-full text-sm font-semibold text-foreground sm:w-auto sm:flex-1">{title}</span>
                {key === 'reminder' && (
                  <Toggle label="On" checked={!!message.enabled} onCheckedChange={(enabled) => change(key, { enabled })} />
                )}
                <Toggle label="Email" checked={message.email} onCheckedChange={(email) => change(key, { email })} />
                <Toggle label="WhatsApp" checked={message.whatsapp} onCheckedChange={(whatsapp) => change(key, { whatsapp })} />
                <Button variant="text" size="sm" aria-expanded={open === key} onClick={() => setOpen(open === key ? null : key)}>
                  {open === key ? 'Close' : 'Edit message'}
                </Button>
              </div>
              {key === 'reminder' && message.enabled && (
                <Field label="Send the reminder">
                  {({ id }) => <Dropdown id={id} placeholder="When" value={String(message.lead_minutes ?? 60)} options={REMINDER_TIMES}
                    onChange={(v) => change(key, { lead_minutes: Number(v) })} />}
                </Field>
              )}
              {key === 'reminder' && !message.enabled && (
                <p className="text-xs text-text-secondary">Off. Leads get no reminder before their meeting until you switch this on.</p>
              )}
              {/* A template channel cannot send without one, so it is asked for at once. */}
              {message.whatsapp && usesTemplate && (
                <Field label={`WhatsApp template for ${title.toLowerCase()}`}>
                  {({ id }) => templates.length === 0
                    ? <p id={id} className="text-sm text-text-secondary">No approved templates yet.</p>
                    : <Dropdown id={id} placeholder="Choose a template" value={template ? String(template) : ''} options={templates}
                      onChange={(v) => change(key, provider === 'cloud' ? { template_id: v } : { template_name: templates.find((t) => t.value === v)!.label })} />}
                </Field>
              )}
              {open === key && (
                <div className="space-y-3">
                  <DataText label="Email subject" maxLength={200} fields={DATA} value={message.subject} onChange={(subject) => change(key, { subject })} />
                  <DataText label="Email message" rows={7} maxLength={5000} fields={DATA} value={message.body} onChange={(body) => change(key, { body })} />
                  {!usesTemplate && (
                    <DataText label="WhatsApp message" rows={3} maxLength={2000} fields={DATA} value={message.text} onChange={(text) => change(key, { text })} />
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Button onClick={save} loading={saving}>Save meeting messages</Button>
    </section>
  )
}
