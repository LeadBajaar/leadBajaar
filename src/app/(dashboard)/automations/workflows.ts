/* What each trigger and step is called, what it needs, and how a definition maps to the list on screen. */
import { ArrowRightLeft, CalendarCheck, Clock, Hand, Mail, UserPlus, type LucideIcon } from 'lucide-react'
import { WhatsAppIcon } from '@/components/ds'
import type { Config, StepType, Trigger, TriggerType, Workflow, WorkflowDefinition, WorkflowRun } from '@/lib/api/workflows.api'

export interface Step { id: string; type: StepType; config: Config }
export interface Flow { triggers: Trigger[]; steps: Step[] }

export interface Options {
  stages: string[]
  emailTemplates: { value: string; label: string }[]
  eventTypes: { value: string; label: string }[]
  cloudTemplates: { value: string; label: string }[]
  payperwaTemplates: { value: string; label: string }[]
}

export interface Choice { value: string; label: string }

/** A setting that narrows when a trigger fires. Without `choices` it is typed in. */
export interface Filter {
  key: 'stage' | 'source' | 'event_type_id' | 'status'
  label: string
  required?: boolean
  choices?: (options: Options) => Choice[]
}

const SOURCE: Filter = { key: 'source', label: 'Lead source' }
const STAGE: Filter = { key: 'stage', label: 'Lead stage', choices: (o) => o.stages.map((s) => ({ value: s, label: s })) }
const BOOKING_LINK: Filter = { key: 'event_type_id', label: 'Booking link', choices: (o) => o.eventTypes }
const APPOINTMENT: Filter = {
  key: 'status', label: 'Appointment status', required: true,
  choices: () => [{ value: 'booked', label: 'Booked' }, { value: 'rescheduled', label: 'Rescheduled' }, { value: 'cancelled', label: 'Cancelled' }],
}

/* A new trigger is one entry here (the picker, form and cards follow), plus the server firing it. */
export const TRIGGERS: Record<TriggerType, { label: string; hint: string; group: string; icon: LucideIcon; filters: Filter[] }> = {
  lead_created: { label: 'New lead', hint: 'Fires when a lead is added', group: 'Contact', icon: UserPlus, filters: [SOURCE, STAGE] },
  stage_changed: { label: 'Stage changed', hint: 'Fires when a lead moves to a stage', group: 'Contact', icon: ArrowRightLeft, filters: [{ ...STAGE, required: true }, SOURCE] },
  appointment_status: { label: 'Appointment status', hint: 'Fires when a meeting is booked, rescheduled or cancelled', group: 'Appointments', icon: CalendarCheck, filters: [APPOINTMENT, BOOKING_LINK, SOURCE, STAGE] },
  manual: { label: 'Added by hand', hint: 'Only leads you add yourself', group: 'Manual', icon: Hand, filters: [] },
}

export const triggerName = (t: Trigger) => t.name || TRIGGERS[t.type].label

/** The first required filter still empty, if any. */
export const missingFilter = (t: Trigger) => TRIGGERS[t.type].filters.find((f) => f.required && !t.config[f.key])

export const STEPS: Record<StepType, { label: string; icon: React.ElementType; initial: Config }> = {
  send_whatsapp: { label: 'Send WhatsApp', icon: WhatsAppIcon, initial: { provider: 'evolution', message: '' } },
  send_email: { label: 'Send email', icon: Mail, initial: { template_id: '' } },
  change_stage: { label: 'Change stage', icon: ArrowRightLeft, initial: { stage: '' } },
  wait: { label: 'Wait', icon: Clock, initial: { amount: 1, unit: 'days' } },
}

export const PROVIDERS = [
  { value: 'evolution', label: 'WhatsApp device (free text)' },
  { value: 'personal', label: 'Personal WhatsApp bot (free text)' },
  { value: 'cloud', label: 'Official WhatsApp API (template)' },
  { value: 'payperwa', label: 'PayPerWA (template)' },
]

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
  return { type: old ? 'appointment_status' : type, ...(name && { name }), config: old ? { ...asObject(config), status: 'booked' } : asObject(config) }
}

export function toFlow(definition: WorkflowDefinition | null | undefined): Flow {
  const nodes = new Map((definition?.nodes ?? []).map((n) => [n.id, n]))
  const steps: Step[] = []
  for (let id = definition?.start; id && nodes.has(id) && steps.length < nodes.size; id = nodes.get(id)!.next) {
    const node = nodes.get(id)!
    steps.push({ id: node.id, type: node.type, config: asObject(node.config) })
  }
  const triggers = definition?.triggers ?? (definition?.trigger ? [definition.trigger] : [])
  return { triggers: triggers.map(readTrigger), steps }
}

export const toDefinition = (flow: Flow): WorkflowDefinition => ({
  triggers: flow.triggers,
  start: flow.steps[0]?.id ?? null,
  nodes: flow.steps.map((s, i) => ({ ...s, next: flow.steps[i + 1]?.id ?? null })),
})

/** A stable string for "has anything changed?" comparisons. */
export const fingerprint = (definition: WorkflowDefinition | null | undefined) => JSON.stringify(toDefinition(toFlow(definition)))

export const hasUnpublishedChanges = (w: Workflow) =>
  w.status === 'published' && !!w.published_version && fingerprint(w.draft_definition) !== fingerprint(w.published_version.definition)

export function triggerSummary({ type, config }: Trigger, options: Options): string {
  const parts = TRIGGERS[type].filters.flatMap((f) => {
    const value = config[f.key]
    if (!value) return f.required ? [`Choose: ${f.label.toLowerCase()}`] : []
    return [`${f.label}: ${f.choices?.(options).find((c) => c.value === String(value))?.label ?? value}`]
  })
  if (config.include_imported) parts.push('including imports')
  return parts.join(', ') || TRIGGERS[type].hint
}

export function stepSummary({ type, config }: Step, options: Options): string {
  const find = (list: Options['emailTemplates'], value: unknown) => list.find((o) => o.value === String(value))?.label
  if (type === 'wait') return `${config.amount || '?'} ${config.unit}`
  if (type === 'change_stage') return config.stage ? `To ${config.stage}` : 'Choose a stage'
  if (type === 'send_email') return find(options.emailTemplates, config.template_id) ?? 'Choose a template'
  if (config.provider === 'cloud') return find(options.cloudTemplates, config.template_id) ?? 'Choose a template'
  if (config.provider === 'payperwa') return find(options.payperwaTemplates, config.template_name) ?? 'Choose a template'
  return config.message || 'Write a message'
}

const template = (name: string, hint: string, trigger: Trigger, steps: [StepType, Config][]) => ({
  name,
  hint,
  build: () => toDefinition({ triggers: [trigger], steps: steps.map(([type, config]) => newStep(type, config)) }),
})

const say = (message: string): [StepType, Config] => ['send_whatsapp', { provider: 'evolution', message }]
const wait = (amount: number, unit: string): [StepType, Config] => ['wait', { amount, unit }]

const newLead: Trigger = { type: 'lead_created', config: {} }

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
  ]),
  template('Meeting confirmation', 'WhatsApp with the time after a booking', { type: 'appointment_status', config: { status: 'booked' } }, [
    say('Hi {{first_name}}, your meeting is confirmed for {{meeting_time}}.'),
  ]),
]
