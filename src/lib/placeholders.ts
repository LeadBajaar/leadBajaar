/*
 * The data a message can carry, as {{key}}. The server holds the same list
 * (Services/Workflows/Placeholders.php) and refuses anything a workflow will not have.
 */
import type { Trigger, TriggerType } from '@/lib/api/workflows.api'

export interface DataField { value: string; label: string }
/** Data that comes from one place: the lead, or what started the workflow. */
export interface DataGroup { title: string; fields: DataField[] }

export const LEAD_DATA: DataField[] = [
  { value: 'name', label: 'Full name' },
  { value: 'first_name', label: 'First name' },
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Email' },
  { value: 'stage', label: 'Stage' },
  { value: 'source', label: 'Lead source' },
  { value: 'city', label: 'City' },
  { value: 'company', label: 'Company' },
]

export const MEETING_DATA: DataField[] = [
  { value: 'meeting_title', label: 'Meeting name' },
  { value: 'meeting_time', label: 'Meeting date and time' },
  { value: 'meeting_date', label: 'Meeting date' },
  { value: 'meeting_start', label: 'Meeting start time' },
  { value: 'meeting_location', label: 'Meeting place' },
  { value: 'meeting_link', label: 'Meeting link' },
  { value: 'host_name', label: 'Host name' },
]

const TIME_LEFT: DataField = { value: 'time_left', label: 'Time left before the meeting' }

/* What only one kind of trigger brings, and what to call where it came from. */
const FROM_TRIGGER: Partial<Record<TriggerType, { field: DataField; title: string }>> = {
  whatsapp_message: { field: { value: 'message', label: 'What the lead wrote' }, title: 'WhatsApp message' },
  email_clicked: { field: { value: 'link', label: 'Link they clicked' }, title: 'Email link clicked' },
  payment_received: { field: { value: 'payment_amount', label: 'Amount paid' }, title: 'Payment received' },
}

/** Made-up values, only to show what a message will look like. The real ones come from each lead. */
const EXAMPLE: Record<string, string> = {
  name: 'Amit Kumar', first_name: 'Amit', phone: '+91 98765 43210', email: 'amit@example.com', stage: 'Lead', source: 'Website', city: 'Pune', company: 'Kumar Traders',
  meeting_title: 'Strategy call', meeting_time: '05 Jan 2027, 3:00 PM', meeting_date: '05 January 2027', meeting_start: '3:00 PM',
  meeting_location: 'Google Meet', meeting_link: 'https://meet.example.com/abc', host_name: 'Priya', time_left: '1 day',
  message: 'What is the price?', link: 'https://example.com/offer', payment_amount: '₹49',
}

export const exampleOf = (key: string) => EXAMPLE[key]

/** A message as it would read for the example lead; data this workflow lacks is left as written. */
export const previewText = (text: string, fields: DataField[]) =>
  text.replace(/\{\{\s*(\w+)\s*\}\}/g, (all, key: string) => (fields.some((f) => f.value === key) ? EXAMPLE[key] ?? all : all))

/** What every run of these triggers will have, by where it comes from. `reminds` is a wait until before the meeting. */
export function dataGroups(triggers: Trigger[], reminds: boolean): DataGroup[] {
  const all = (type: TriggerType) => triggers.length > 0 && triggers.every((t) => t.type === type)
  return [
    { title: 'Lead', fields: LEAD_DATA },
    ...(all('appointment_status') ? [{ title: 'Meeting (from the trigger)', fields: [...MEETING_DATA, ...(reminds ? [TIME_LEFT] : [])] }] : []),
    ...(Object.keys(FROM_TRIGGER) as TriggerType[]).flatMap((type) => (all(type) ? [{ title: `${FROM_TRIGGER[type]!.title} (from the trigger)`, fields: [FROM_TRIGGER[type]!.field] }] : [])),
  ]
}

export const dataFields = (triggers: Trigger[], reminds: boolean): DataField[] => dataGroups(triggers, reminds).flatMap((g) => g.fields)
