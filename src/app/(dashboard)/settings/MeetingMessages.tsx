'use client'

/* The messages every meeting sends to the lead, with no workflow needed. */
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dropdown, Field, TextArea, TextInput, Toggle } from '@/components/ds'
import { type MeetingEvent, type MeetingMessage, meetingMessagesApi, type MeetingMessages as Messages } from '@/lib/api/meetingMessages.api'
import { workflowsApi } from '@/lib/api/workflows.api'
import { loadCloudTemplates, loadPayperwaTemplates } from '@/lib/whatsapp-templates'
import { type Options, providerChoices } from '../automations/workflows'

const EVENTS: { key: MeetingEvent; title: string }[] = [
  { key: 'booked', title: 'Booking confirmation' },
  { key: 'rescheduled', title: 'Meeting rescheduled' },
  { key: 'cancelled', title: 'Meeting cancelled' },
]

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
  const anyWhatsApp = Object.values(messages.events).some((m) => m.whatsapp)

  return (
    <section aria-label="Meeting messages to your leads" className="space-y-4 p-5 lg:p-6">
      <div className="space-y-1">
        <p className="font-bold text-foreground">Meeting messages to your leads</p>
        <p className="text-xs leading-relaxed text-text-secondary">Sent automatically for every meeting. Add reminders and follow-ups in Automations.</p>
      </div>

      {anyWhatsApp && (
        <Field label="Send WhatsApp through">
          {({ id }) => <Dropdown id={id} placeholder="Channel" value={messages.whatsapp_provider} options={providerChoices(channels)}
            onChange={(whatsapp_provider) => setMessages({ ...messages, whatsapp_provider })} />}
        </Field>
      )}

      <ul className="divide-y divide-border rounded-lg border border-border">
        {EVENTS.map(({ key, title }) => {
          const message = messages.events[key]
          const template = provider === 'cloud' ? message.template_id : message.template_name

          return (
            <li key={key} className="space-y-3 p-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="w-full text-sm font-semibold text-foreground sm:w-auto sm:flex-1">{title}</span>
                <Toggle label="Email" checked={message.email} onCheckedChange={(email) => change(key, { email })} />
                <Toggle label="WhatsApp" checked={message.whatsapp} onCheckedChange={(whatsapp) => change(key, { whatsapp })} />
                <Button variant="text" size="sm" aria-expanded={open === key} onClick={() => setOpen(open === key ? null : key)}>
                  {open === key ? 'Close' : 'Edit message'}
                </Button>
              </div>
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
                  <Field label="Email subject">
                    {(ids) => <TextInput {...ids} maxLength={200} value={message.subject} onChange={(e) => change(key, { subject: e.target.value })} />}
                  </Field>
                  <Field label="Email message">
                    {(ids) => <TextArea {...ids} rows={7} maxLength={5000} value={message.body} onChange={(e) => change(key, { body: e.target.value })} />}
                  </Field>
                  {!usesTemplate && (
                    <Field label="WhatsApp message">
                      {(ids) => <TextArea {...ids} rows={3} maxLength={2000} value={message.text} onChange={(e) => change(key, { text: e.target.value })} />}
                    </Field>
                  )}
                  <p className="text-xs text-text-secondary">You can use {'{{name}}, {{first_name}}, {{meeting_title}}, {{meeting_time}}, {{meeting_location}}'}.</p>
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
