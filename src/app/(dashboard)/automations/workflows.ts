/* What each trigger and step is called, what it needs, and how a definition maps to the list on screen. */
import {
  ArrowRightLeft, Bell, CalendarCheck, CalendarClock, CalendarRange, ClipboardList, Clock, Facebook, IndianRupee, Hand, ListTodo, Mail, MailOpen, Phone, MailX, MessageCircleOff, MousePointerClick, PenLine, Split, StickyNote, Tag, UserCheck, UserPlus, Webhook,
} from 'lucide-react'
import { type ChoiceNote, WhatsAppIcon } from '@/components/ds'
import type { Config, StepType, Trigger, TriggerType, Workflow, WorkflowDefinition, WorkflowRun } from '@/lib/api/workflows.api'

/** An if_else holds its two paths; it is always the last step of the main list. */
export interface Step { id: string; type: StepType; config: Config; yes?: Step[]; no?: Step[] }
export type Path = 'main' | 'yes' | 'no'
export interface Flow { triggers: Trigger[]; steps: Step[]; stopOnReply?: boolean; stopOnStageChange?: boolean; stopsApplyToQueued?: boolean }

export interface Options {
  stages: string[]
  sources: { value: string; label: string }[]
  channels: Partial<Record<string, Connection>>
  emailTemplates: { value: string; label: string }[]
  eventTypes: { value: string; label: string }[]
  cloudTemplates: TemplateChoice[]
  payperwaTemplates: { value: string; label: string; slots?: number }[]
  facebookForms: { value: string; label: string }[]
  websiteForms: { value: string; label: string }[]
  webhooks: { value: string; label: string }[]
  team: { value: string; label: string }[]
}

/** An approved template: how many values it asks for, the file its header needs, and its link buttons. */
export interface TemplateChoice { value: string; label: string; slots?: number; header?: string; buttons?: string[] }

export type Connection = 'connected' | 'partly' | 'none'

const CONNECTION: Record<Connection, ChoiceNote> = {
  connected: { text: 'Connected', tone: 'success' },
  partly: { text: 'Some team members', tone: 'warning' },
  none: { text: 'Not connected', tone: 'danger' },
}

export interface Choice { value: string; label: string }

/** A setting that narrows when a trigger fires. Without `choices` it is typed in. */
export interface Filter {
  key: 'stage' | 'source' | 'event_type_id' | 'status' | 'form_id' | 'integration_id' | 'channel' | 'keyword' | 'url' | 'contact' | 'tag'
  label: string
  placeholder?: string
  required?: boolean
  choices?: (options: Options) => Choice[]
}

const SOURCE: Filter = { key: 'source', label: 'Lead source', choices: (o) => o.sources }
const STAGE: Filter = { key: 'stage', label: 'Lead stage', choices: (o) => o.stages.map((s) => ({ value: s, label: s })) }
/* What can happen to a meeting, saved as the status an appointment trigger listens for. */
export const MEETING_WHEN = [
  { value: 'booked', label: 'Meeting is booked', title: 'Meeting booked' },
  { value: 'rescheduled', label: 'Meeting is rescheduled', title: 'Meeting rescheduled' },
  { value: 'cancelled', label: 'Meeting is cancelled', title: 'Meeting cancelled' },
  { value: 'completed', label: 'Meeting is marked completed', title: 'Meeting completed' },
  { value: 'no_show', label: 'Lead is marked as a no-show', title: 'Meeting no-show' },
]

/* A wait is a length of time, a time of day, or counted from the meeting that started the run. */
export const WAIT_MODES = [
  { value: 'duration', label: 'For a length of time' },
  { value: 'time_of_day', label: 'Until a time of day (for example next day 9 AM)' },
  { value: 'before_start', label: 'Until some time before the meeting starts (1 day, 2 hours...)' },
  { value: 'meeting_day', label: 'Until a time of day, some days before the meeting (2 days before, 7 PM)' },
  { value: 'after_end', label: 'Until after the meeting ends' },
]

/** Whether every run of these triggers has a meeting behind it. */
export const allMeetings = (triggers: Trigger[]) => triggers.length > 0 && triggers.every((t) => t.type === 'appointment_status')

/* Who "Notify team" can tell. The last two are known from the meeting that started the run. */
export const NOTIFY_TO = [
  { value: 'owner', label: 'The person the lead is assigned to' },
  { value: 'users', label: 'Chosen people' },
  { value: 'host', label: 'Meeting host', meeting: true },
  { value: 'link_team', label: 'Booking link\u2019s team', meeting: true },
]

/** The kinds of wait these triggers allow; the server refuses any other when publishing. */
export function waitModes(triggers: Trigger[]) {
  const meetings = allMeetings(triggers)
  const upcoming = meetings && triggers.every((t) => t.config.status === 'booked' || t.config.status === 'rescheduled')
  return WAIT_MODES.filter((m) => ['duration', 'time_of_day'].includes(m.value) || (['before_start', 'meeting_day'].includes(m.value) ? upcoming : meetings))
}

interface Time { amount: number | ''; unit: string }

const FACEBOOK_FORM: Filter = { key: 'form_id', label: 'Lead form', choices: (o) => o.facebookForms }
const WEBSITE_FORM: Filter = { key: 'form_id', label: 'Website form', choices: (o) => o.websiteForms }
const WEBHOOK: Filter = { key: 'integration_id', label: 'Webhook', choices: (o) => o.webhooks }
const CONTACT: Filter = {
  key: 'contact', label: 'How you reached them',
  choices: () => [{ value: 'call', label: 'Phone call' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'email', label: 'Email' }],
}
const KEYWORD: Filter = { key: 'keyword', label: 'Message contains', required: true, placeholder: 'A word or phrase, such as price' }
const CHANNEL: Filter = {
  key: 'channel', label: 'Received on',
  choices: () => [{ value: 'device', label: 'Evolution' }, { value: 'cloud', label: 'Official WhatsApp API' }],
}
const TAG: Filter = { key: 'tag', label: 'Lead tag', placeholder: 'Any tag' }
const LINK: Filter = { key: 'url', label: 'Link contains', placeholder: 'Any link' }

export type AppKey = 'facebook' | 'whatsapp' | 'website' | 'webhooks' | 'email'

/* Only apps whose events really reach the CRM; each needs at least one trigger below. */
export const APPS: Record<AppKey, { label: string; icon: React.ElementType; tone: string }> = {
  facebook: { label: 'Facebook Lead Ads', icon: Facebook, tone: 'text-info' },
  whatsapp: { label: 'WhatsApp', icon: WhatsAppIcon, tone: 'text-whatsapp' },
  website: { label: 'Website forms', icon: ClipboardList, tone: 'text-purple' },
  webhooks: { label: 'Webhooks', icon: Webhook, tone: 'text-warning' },
  email: { label: 'Email', icon: Mail, tone: 'text-destructive' },
}

/*
 * A new trigger is one entry here (the picker, form and cards follow), plus the server firing it.
 * One with an `app` is listed under that app; one with a `group` in the main list.
 */
export const TRIGGERS: Record<TriggerType, {
  label: string; hint: string; group?: string; app?: AppKey; icon: React.ElementType; filters: Filter[]
  /** Fired after a length of time, held in `initial`: the form's heading and how it reads after "3 days". */
  timed?: { title: string; suffix: string }; initial?: Config
  /** About a meeting: set up by booking event and what happens to it. */
  meeting?: boolean
}> = {
  lead_created: { label: 'New lead', hint: 'Fires when a lead is added from anywhere', group: 'Contact', icon: UserPlus, filters: [SOURCE, STAGE] },
  stage_changed: { label: 'Stage changed', hint: 'Fires when a lead moves to a stage', group: 'Contact', icon: ArrowRightLeft, filters: [{ ...STAGE, required: true }, SOURCE] },
  appointment_status: { label: 'Meeting', hint: 'Fires when a meeting is booked, rescheduled, cancelled, completed or missed', group: 'Appointments', icon: CalendarCheck, meeting: true, initial: { status: 'booked' }, filters: [SOURCE, STAGE] },
  no_reply: { label: 'No reply from lead', hint: 'Fires when a lead stays silent after your WhatsApp message', group: 'Contact', app: 'whatsapp', icon: MessageCircleOff, timed: { title: 'Silent for', suffix: 'without a reply' }, initial: { amount: 3, unit: 'days' }, filters: [STAGE, SOURCE] },
  manual: { label: 'Added by hand', hint: 'Only leads you add yourself', group: 'Manual', icon: Hand, filters: [] },
  facebook_lead: { label: 'Facebook lead form submitted', hint: 'Fires each time someone sends a Facebook or Instagram lead form', app: 'facebook', icon: Facebook, filters: [FACEBOOK_FORM, STAGE] },
  whatsapp_message: { label: 'WhatsApp message received', hint: 'Fires when a lead sends a message with your word in it', app: 'whatsapp', icon: WhatsAppIcon, filters: [KEYWORD, CHANNEL, STAGE, SOURCE] },
  website_form: { label: 'Website form submitted', hint: 'Fires each time a lead sends one of your LeadBajaar forms', app: 'website', icon: ClipboardList, filters: [WEBSITE_FORM, STAGE] },
  webhook_received: { label: 'Webhook received', hint: 'Fires when a webhook delivers a lead', app: 'webhooks', icon: Webhook, filters: [WEBHOOK, STAGE, SOURCE] },
  email_opened: { label: 'Email opened', hint: 'Fires the first time a lead opens an email', app: 'email', icon: MailOpen, filters: [STAGE, SOURCE] },
  email_clicked: { label: 'Email link clicked', hint: 'Fires the first time a lead clicks a link in an email', app: 'email', icon: MousePointerClick, filters: [LINK, STAGE] },
  contact_logged: { label: 'You contacted the lead', hint: 'Fires when you call, message or email a lead', group: 'Contact', icon: Phone, filters: [CONTACT, STAGE] },
  payment_received: { label: 'Payment received', hint: 'Fires when a payment is recorded for a lead, by you or by a payment webhook', group: 'Payments', icon: IndianRupee, filters: [WEBHOOK, STAGE, SOURCE] },
  schedule: { label: 'On a schedule', hint: 'Starts for every matching lead each day or week, such as a Sunday broadcast', group: 'Schedule', icon: CalendarRange, initial: { frequency: 'weekly', day: 'sunday', time: '10:00' }, filters: [STAGE, SOURCE, TAG] },
  email_unsubscribed: { label: 'Email unsubscribed', hint: 'Fires when a lead unsubscribes', app: 'email', icon: MailX, filters: [STAGE] },
}

/** `key` is a trigger type, or for a meeting "type:status", as the picker lists them. */
export function newTrigger(key: string): Trigger {
  const [type, status] = key.split(':') as [TriggerType, string?]
  return { type, config: { ...TRIGGERS[type].initial, ...(status && { status }) } }
}

/** The keys a trigger is picked by: each thing that can happen to a meeting is listed on its own. */
export const triggerKeys = (type: TriggerType) => (TRIGGERS[type].meeting ? MEETING_WHEN.map((m) => `${type}:${m.value}`) : [type])

const meetingTitle = (status: unknown) => MEETING_WHEN.find((m) => m.value === status)?.title

export const triggerLabel = (key: string) => {
  const [type, status] = key.split(':') as [TriggerType, string?]
  return meetingTitle(status) ?? TRIGGERS[type].label
}

export const triggerName = (t: Trigger) => t.name || (TRIGGERS[t.type].meeting && meetingTitle(t.config.status)) || TRIGGERS[t.type].label

/** The first required filter still empty, if any. */
export const missingFilter = (t: Trigger) => TRIGGERS[t.type].filters.find((f) => f.required && !t.config[f.key])

export const STEPS: Record<StepType, { label: string; icon: React.ElementType; initial: Config }> = {
  send_whatsapp: { label: 'Send WhatsApp', icon: WhatsAppIcon, initial: { provider: 'evolution', message: '' } },
  send_email: { label: 'Send email', icon: Mail, initial: { subject: '', body: '' } },
  change_stage: { label: 'Change stage', icon: ArrowRightLeft, initial: { stage: '' } },
  wait: { label: 'Wait', icon: Clock, initial: { amount: 1, unit: 'days' } },
  assign_lead: { label: 'Assign lead', icon: UserCheck, initial: { user_ids: [] } },
  notify_team: { label: 'Notify team', icon: Bell, initial: { to: 'owner', message: '' } },
  create_task: { label: 'Create task', icon: ListTodo, initial: { title: '', due_in_days: 1 } },
  update_tag: { label: 'Add or remove tag', icon: Tag, initial: { mode: 'add', name: '' } },
  call_webhook: { label: 'Call webhook', icon: Webhook, initial: { url: '' } },
  add_note: { label: 'Add note', icon: StickyNote, initial: { body: '' } },
  update_field: { label: 'Update lead field', icon: PenLine, initial: { field: 'status', value: '' } },
  if_else: { label: 'If / else', icon: Split, initial: { field: 'status', operator: 'is', value: '' } },
}

/** The lead fields a step may change; the server refuses any other. */
export const LEAD_FIELDS: { value: string; label: string; type?: 'number'; choices?: string[] }[] = [
  { value: 'status', label: 'Temperature', choices: ['Hot', 'Warm', 'Cold'] },
  { value: 'deal_value', label: 'Deal value', type: 'number' },
  { value: 'city', label: 'City' },
  { value: 'profession', label: 'Profession' },
  { value: 'company', label: 'Company' },
]

/** What an If / else can ask about the lead. */
export const CONDITION_FIELDS: { value: string; label: string; type?: 'number'; choices?: string[] }[] = [
  { value: 'status', label: 'Temperature', choices: ['Hot', 'Warm', 'Cold'] },
  { value: 'stage', label: 'Stage' },
  { value: 'source', label: 'Source' },
  { value: 'city', label: 'City' },
  { value: 'deal_value', label: 'Deal value', type: 'number' },
  { value: 'tag', label: 'Tag' },
]

export const operatorsFor = (field: string) => field === 'deal_value'
  ? [{ value: 'at_least', label: 'is at least' }, { value: 'less_than', label: 'is less than' }]
  : field === 'tag'
    ? [{ value: 'is', label: 'is on the lead' }, { value: 'is_not', label: 'is not on the lead' }]
    : [{ value: 'is', label: 'is' }, { value: 'is_not', label: 'is not' }]

export const PROVIDERS = [
  { value: 'evolution', label: 'Evolution (free text)' },
  { value: 'cloud', label: 'Official WhatsApp API (template)' },
  { value: 'payperwa', label: 'PayPerWA (template)' },
]

/** The ways of sending, each marked with whether it is set up (once that is known). */
export const providerChoices = (channels: Options['channels']) => PROVIDERS.map((p) => {
  const state = channels[p.value]
  return state ? { ...p, note: CONNECTION[state] } : p
})

export const STATUS = {
  draft: { label: 'Draft', tone: 'neutral' },
  published: { label: 'Published', tone: 'success' },
  off: { label: 'Off', tone: 'warning' },
} as const

export const RUN_STATUS: Record<WorkflowRun['status'], { label: string; tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger' }> = {
  waiting: { label: 'Waiting', tone: 'info' },
  running: { label: 'Running', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const newId = () => `s${Math.random().toString(36).slice(2, 10)}`

export const newStep = (type: StepType, config: Config = STEPS[type].initial): Step => ({ id: newId(), type, config: { ...config } })

/* The server sends an empty config as [], which would silently drop keys when saved again. */
const asObject = (config: Config | undefined): Config => (Array.isArray(config) || !config ? {} : config)

/* "Meeting booked" became "Appointment status"; the key order is kept so comparisons stay stable. */
const readTrigger = ({ type, name, config }: Trigger): Trigger => {
  const old = (type as string) === 'meeting_booked'
  const read = { type: old ? 'appointment_status' as const : type, ...(name && { name }), config: old ? { ...asObject(config), status: 'booked' } : asObject(config) }
  return read
}

export function toFlow(definition: WorkflowDefinition | null | undefined): Flow {
  const nodes = new Map((definition?.nodes ?? []).map((n) => [n.id, n]))
  const seen = new Set<string>()
  const walk = (from: string | null | undefined): Step[] => {
    const steps: Step[] = []
    for (let id = from; id && nodes.has(id) && !seen.has(id); id = nodes.get(id)!.next) {
      seen.add(id)
      const node = nodes.get(id)!
      const step: Step = { id: node.id, type: node.type, config: asObject(node.config) }
      if (node.type === 'if_else') return [...steps, { ...step, yes: walk(node.next), no: walk(node.else) }]
      steps.push(step)
    }
    return steps
  }
  const steps = walk(definition?.start)
  const triggers = definition?.triggers ?? (definition?.trigger ? [definition.trigger] : [])
  return { triggers: triggers.map(readTrigger), steps, ...(definition?.stop_on_reply && { stopOnReply: true }), ...(definition?.stop_on_stage_change && { stopOnStageChange: true }), ...(definition?.stops_apply_to_queued && { stopsApplyToQueued: true }) }
}

const toNodes = (steps: Step[]): WorkflowDefinition['nodes'] => steps.flatMap(({ yes, no, ...step }, i) =>
  step.type === 'if_else'
    ? [{ ...step, next: yes?.[0]?.id ?? null, else: no?.[0]?.id ?? null }, ...toNodes(yes ?? []), ...toNodes(no ?? [])]
    : [{ ...step, next: steps[i + 1]?.id ?? null }])

export const toDefinition = (flow: Flow): WorkflowDefinition => ({
  triggers: flow.triggers,
  start: flow.steps[0]?.id ?? null,
  nodes: toNodes(flow.steps),
  ...(flow.stopOnReply && { stop_on_reply: true }),
  ...(flow.stopOnStageChange && { stop_on_stage_change: true }),
  ...(flow.stopsApplyToQueued && { stops_apply_to_queued: true }),
})

/** The If / else a list of steps ends in, if it has one. */
export const splitOf = (steps: Step[]) => (steps[steps.length - 1]?.type === 'if_else' ? steps[steps.length - 1] : undefined)

export const listAt = (steps: Step[], path: Path): Step[] => (path === 'main' ? steps : splitOf(steps)?.[path] ?? [])

export const withListAt = (steps: Step[], path: Path, list: Step[]): Step[] =>
  path === 'main' ? list : steps.map((s) => (s === splitOf(steps) ? { ...s, [path]: list } : s))

/** A new If / else takes the steps after it into its Yes path. */
export const insertStep = (list: Step[], at: number, step: Step): Step[] => step.type === 'if_else'
  ? [...list.slice(0, at), { ...step, yes: list.slice(at), no: [] }]
  : [...list.slice(0, at), step, ...list.slice(at)]

/** Removing an If / else keeps its Yes path in its place; the No path goes with it. */
export const removeStep = (list: Step[], id: string): Step[] => list.flatMap((s) => (s.id !== id ? [s] : s.yes ?? []))

/** A stable string for "has anything changed?" comparisons. */
export const fingerprint = (definition: WorkflowDefinition | null | undefined) => JSON.stringify(toDefinition(toFlow(definition)))

export const hasUnpublishedChanges = (w: Workflow) =>
  w.status === 'published' && !!w.published_version && fingerprint(w.draft_definition) !== fingerprint(w.published_version.definition)

/** "19:00" as "7:00 PM". */
export const showTime = (time: unknown) => {
  const [h, m] = String(time ?? '').split(':').map(Number)
  return Number.isNaN(h) || Number.isNaN(m) ? 'Choose a time' : `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }))

/** "1 day", "10 minutes". */
const duration = ({ amount, unit }: Time) => `${amount} ${amount === 1 ? unit.replace(/s$/, '') : unit}`

export function triggerSummary(trigger: Trigger, options: Options): string {
  const { type, config } = trigger
  const { timed, meeting, filters } = TRIGGERS[type]
  const when = type === 'schedule' ? [`${config.frequency === 'daily' ? 'Every day' : `Every ${WEEKDAYS.find((d) => d.value === config.day)?.label ?? '?'}`} at ${showTime(config.time)}`] : []
  const parts = filters.flatMap((f) => {
    const value = config[f.key]
    if (!value) return f.required ? [`Choose: ${f.label.toLowerCase()}`] : []
    return [`${f.label}: ${f.choices?.(options).find((c) => c.value === String(value))?.label ?? value}`]
  })
  parts.unshift(...when)
  if (timed) parts.unshift(config.amount ? `${duration(config as Time)} ${timed.suffix}` : 'Choose how long')
  // The card's title says what happened to the meeting; here is which booking event.
  if (meeting) {
    parts.unshift(config.event_type_id ? options.eventTypes.find((o) => o.value === String(config.event_type_id))?.label ?? 'One booking event' : 'Any booking event')
  }
  if (config.include_imported) parts.push('including imports')
  return parts.join(', ') || TRIGGERS[type].hint
}

export function stepSummary({ type, config }: Step, options: Options): string {
  const find = (list: Options['emailTemplates'], value: unknown) => list.find((o) => o.value === String(value))?.label
  if (type === 'if_else') {
    const field = CONDITION_FIELDS.find((f) => f.value === config.field)
    const operator = operatorsFor(config.field).find((o) => o.value === config.operator)
    const value = (field?.value === 'source' && find(options.sources, config.value)) || config.value
    return field && operator && config.value !== '' ? `${field.label} ${field.value === 'tag' ? `${value} ${operator.label}` : `${operator.label} ${value}`}` : 'Choose the condition'
  }
  if (type === 'wait') {
    if (config.mode === 'time_of_day') return `${showTime(config.time)}${config.days ? `, ${config.days} ${config.days === 1 ? 'day' : 'days'} later` : ', the next time it is that time'}`
    if (config.mode === 'meeting_day') return `${showTime(config.time)}, ${config.days ? `${config.days} ${config.days === 1 ? 'day' : 'days'} before the meeting` : 'on the day of the meeting'}`
    const length = config.amount ? duration(config as Time) : `? ${config.unit}`
    if (config.mode === 'before_start') return `Until ${length} before the meeting`
    return config.mode === 'after_end' ? `Until ${length} after the meeting` : length
  }
  if (type === 'change_stage') return config.stage ? `To ${config.stage}` : 'Choose a stage'
  if (type === 'send_email') {
    if (!('template_id' in config)) return config.subject || 'Write the email'
    return find(options.emailTemplates, config.template_id) ?? 'Choose a template'
  }
  const people = () => (config.user_ids ?? []).map((id: number) => find(options.team, id) ?? 'Someone').join(', ')
  if (type === 'assign_lead') return people() || 'Choose a person'
  if (type === 'notify_team') {
    const also = [config.email && 'email', config.whatsapp && 'WhatsApp'].filter(Boolean).join(' and ')
    const who = config.to === 'users' ? people() || 'Choose a person'
      : config.to === 'owner' ? 'Lead owner' : NOTIFY_TO.find((o) => o.value === config.to)?.label
    return config.message ? `${who}${also ? ` (also by ${also})` : ''}: ${config.message}` : 'Write a message'
  }
  if (type === 'create_task') return config.title || 'Name the task'
  if (type === 'update_tag') return config.name ? `${config.mode === 'remove' ? 'Remove' : 'Add'} ${config.name}` : 'Name the tag'
  if (type === 'update_field') {
    const field = LEAD_FIELDS.find((f) => f.value === config.field)
    return field && config.value !== '' ? `${field.label}: ${config.value}` : 'Choose what to set'
  }
  if (type === 'add_note') return config.body || 'Write the note'
  if (type === 'call_webhook') return config.url || 'Enter the address'
  if (config.provider === 'cloud') return find(options.cloudTemplates, config.template_id) ?? 'Choose a template'
  if (config.provider === 'payperwa') return find(options.payperwaTemplates, config.template_name) ?? 'Choose a template'
  return config.message || 'Write a message'
}

const template = (name: string, hint: string, trigger: Trigger, steps: [StepType, Config][], stopOnReply = false) => ({
  name,
  hint,
  build: () => toDefinition({ triggers: [trigger], steps: steps.map(([type, config]) => newStep(type, config)), stopOnReply }),
})

const say = (message: string): [StepType, Config] => ['send_whatsapp', { provider: 'evolution', message }]
const wait = (amount: number, unit: string, mode?: string): [StepType, Config] => ['wait', { amount, unit, ...(mode && { mode }) }]

const newLead: Trigger = { type: 'lead_created', config: {} }
const meeting = (status: string): Trigger => ({ type: 'appointment_status', config: { status } })
const booked = meeting('booked')

const email = (subject: string, body: string, config: Config = {}): [StepType, Config] => ['send_email', { subject, body, ...config }]

/* Listed among the actions; each puts a wait timed around the meeting and a message on the canvas. */
export const MEETING_ACTIONS = {
  meeting_reminder: {
    label: 'Meeting reminder', icon: CalendarClock, mode: 'before_start',
    steps: [wait(1, 'days', 'before_start'), say('Hi {{first_name}}, your meeting starts in {{time_left}}, at {{meeting_time}}.')],
  },
  meeting_day_reminder: {
    label: 'Reminder the day before', icon: CalendarRange, mode: 'meeting_day',
    steps: [['wait', { mode: 'meeting_day', time: '19:00', days: 1 }] as [StepType, Config], say('Hi {{first_name}}, a reminder: your meeting is tomorrow, {{meeting_date}} at {{meeting_start}}.')],
  },
  meeting_followup: {
    label: 'Meeting follow-up', icon: CalendarCheck, mode: 'after_end',
    steps: [wait(2, 'hours', 'after_end'), say('Hi {{first_name}}, thank you for your time today.')],
  },
}

/** Messages a workflow sends at once that the standard meeting messages already send. */
export function standardOverlap({ triggers, steps }: Flow, messages: { events: Partial<Record<string, { email: boolean; whatsapp: boolean }>> }) {
  // Only what goes before the first wait is sent at the same moment.
  const atOnce = (list: Step[]): Step[] => {
    const end = list.findIndex((s) => s.type === 'wait')
    const first = end < 0 ? list : list.slice(0, end)
    return first.flatMap((s) => [s, ...atOnce(s.yes ?? []), ...atOnce(s.no ?? [])])
  }
  const types = new Set(atOnce(steps).map((s) => s.type))
  return triggers.filter((t) => t.type === 'appointment_status').flatMap((t) => {
    const standard = messages.events[t.config.status]
    const same = [standard?.email && types.has('send_email') && 'email', standard?.whatsapp && types.has('send_whatsapp') && 'WhatsApp'].filter(Boolean)
    return same.length ? [`${meetingTitle(t.config.status)}: the lead already gets this ${same.join(' and ')} from Settings, so they would get it twice.`] : []
  })
}

/* Where a template does both, the email comes first: a WhatsApp that cannot be sent stops the run. */
export const TEMPLATES = [
  { name: 'Start from scratch', hint: 'An empty workflow', build: () => toDefinition({ triggers: [], steps: [] }) },
  template('Welcome new leads', 'WhatsApp as soon as a lead arrives', newLead, [
    say('Hi {{first_name}}, thanks for your interest. How can we help you?'),
  ]),
  template('Follow up after no reply', 'A reminder the next day, another three days later', newLead, [
    wait(1, 'days'),
    say('Hi {{first_name}}, just checking in. Do you have any questions for us?'),
    wait(3, 'days'),
    say('Hi {{first_name}}, we are here whenever you are ready.'),
  ], true),
  template('Chase a quiet lead', 'A task for the owner after 3 days without a reply', { type: 'no_reply', config: { amount: 3, unit: 'days' } }, [
    ['create_task', { title: 'Call {{first_name}}: no reply on WhatsApp', due_in_days: 0 }],
  ]),
  template('Meeting reminder', 'Email and WhatsApp 1 day and 30 minutes before', booked, [1, 30].flatMap((amount, i): [StepType, Config][] => [
    wait(amount, i ? 'minutes' : 'days', 'before_start'),
    email('Reminder: {{meeting_title}} at {{meeting_time}}',
      'Hello {{name}},\n\nYour meeting starts in {{time_left}}.\n\nMeeting: {{meeting_title}}\nTime: {{meeting_time}}\nWhere: {{meeting_location}}\n\nWe look forward to speaking with you.'),
    say('Hi {{first_name}}, your meeting starts in {{time_left}}, at {{meeting_time}}.'),
  ])),
  template('Meeting follow-up', 'A thank-you email 2 hours after you mark a meeting completed', meeting('completed'), [
    wait(2, 'hours'),
    email('Thank you for meeting with us',
      'Hi {{name}},\n\nThank you for your time today. We hope it was helpful.\n\nReply to this email if you have any questions.'),
  ]),
  template('Stage change email', 'Tell the lead when they reach a stage you choose', { type: 'stage_changed', config: {} }, [
    email('Update on your request', 'Hello {{name}},\n\nYour request has moved to: {{stage}}.\n\nReply to this email if you have any questions.'),
  ]),
]
