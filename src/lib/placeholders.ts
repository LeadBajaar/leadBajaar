/*
 * The data a message can carry, as {{key}}. The server holds the same list
 * (Services/Workflows/Placeholders.php) and refuses anything a workflow will not have.
 */
import type { Trigger, TriggerType } from '@/lib/api/workflows.api'

export interface DataField { value: string; label: string }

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
  { value: 'meeting_time', label: 'Meeting time' },
  { value: 'meeting_location', label: 'Meeting place' },
  { value: 'meeting_link', label: 'Meeting link' },
  { value: 'host_name', label: 'Host name' },
]

const TIME_LEFT: DataField = { value: 'time_left', label: 'Time left before the meeting' }

/* What only one kind of trigger brings. */
const FROM_TRIGGER: Partial<Record<TriggerType, DataField>> = {
  whatsapp_message: { value: 'message', label: 'What the lead wrote' },
  email_clicked: { value: 'link', label: 'Link they clicked' },
}

/** What every run of these triggers will have. `reminds` is a wait until before the meeting. */
export function dataFields(triggers: Trigger[], reminds: boolean): DataField[] {
  const all = (type: TriggerType) => triggers.length > 0 && triggers.every((t) => t.type === type)
  return [
    ...LEAD_DATA,
    ...(all('appointment_status') ? [...MEETING_DATA, ...(reminds ? [TIME_LEFT] : [])] : []),
    ...(Object.keys(FROM_TRIGGER) as TriggerType[]).flatMap((type) => (all(type) ? [FROM_TRIGGER[type]!] : [])),
  ]
}
