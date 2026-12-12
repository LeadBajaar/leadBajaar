/* What each trigger and step is called, what it needs, and how a definition maps to the list on screen. */
import { ArrowRightLeft, CalendarCheck, Clock, Hand, Mail, UserPlus, type LucideIcon } from 'lucide-react'
import { WhatsAppIcon } from '@/components/ds'
import type { Config, StepType, TriggerType, Workflow, WorkflowDefinition, WorkflowRun } from '@/lib/api/workflows.api'

export interface Step { id: string; type: StepType; config: Config }
export interface Flow { trigger: { type: TriggerType; config: Config }; steps: Step[] }

export interface Options {
  stages: string[]
  emailTemplates: { value: string; label: string }[]
  eventTypes: { value: string; label: string }[]
  cloudTemplates: { value: string; label: string }[]
  payperwaTemplates: { value: string; label: string }[]
}

export const TRIGGERS: Record<TriggerType, { label: string; hint: string; icon: LucideIcon }> = {
  lead_created: { label: 'New lead', hint: 'When a lead is added', icon: UserPlus },
  stage_changed: { label: 'Stage changed', hint: 'When a lead moves to a stage', icon: ArrowRightLeft },
  meeting_booked: { label: 'Meeting booked', hint: 'When a meeting is booked', icon: CalendarCheck },
  manual: { label: 'Added by hand', hint: 'Only leads you add yourself', icon: Hand },
}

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

export function toFlow(definition: WorkflowDefinition | null | undefined): Flow {
  const nodes = new Map((definition?.nodes ?? []).map((n) => [n.id, n]))
  const steps: Step[] = []
  for (let id = definition?.start; id && nodes.has(id) && steps.length < nodes.size; id = nodes.get(id)!.next) {
    const node = nodes.get(id)!
    steps.push({ id: node.id, type: node.type, config: asObject(node.config) })
  }
  return {
    trigger: { type: definition?.trigger?.type ?? 'lead_created', config: asObject(definition?.trigger?.config) },
    steps,
  }
}

export const toDefinition = (flow: Flow): WorkflowDefinition => ({
  trigger: flow.trigger,
  start: flow.steps[0]?.id ?? null,
  nodes: flow.steps.map((s, i) => ({ ...s, next: flow.steps[i + 1]?.id ?? null })),
})

/** A stable string for "has anything changed?" comparisons. */
export const fingerprint = (definition: WorkflowDefinition | null | undefined) => JSON.stringify(toDefinition(toFlow(definition)))

export const hasUnpublishedChanges = (w: Workflow) =>
  w.status === 'published' && !!w.published_version && fingerprint(w.draft_definition) !== fingerprint(w.published_version.definition)

export function triggerSummary({ type, config }: Flow['trigger'], options: Options): string {
  if (type === 'stage_changed') return config.stage ? `Moves to ${config.stage}` : 'Choose a stage'
  if (type === 'meeting_booked') return options.eventTypes.find((e) => e.value === String(config.event_type_id))?.label ?? 'Any booking link'
  if (type === 'lead_created') return `${config.source ? `Source: ${config.source}` : 'Any source'}${config.include_imported ? ', including imports' : ''}`
  return TRIGGERS[type].hint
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

const template = (name: string, hint: string, trigger: TriggerType, steps: [StepType, Config][]) => ({
  name,
  hint,
  build: () => toDefinition({ trigger: { type: trigger, config: {} }, steps: steps.map(([type, config]) => newStep(type, config)) }),
})

const say = (message: string): [StepType, Config] => ['send_whatsapp', { provider: 'evolution', message }]
const wait = (amount: number, unit: string): [StepType, Config] => ['wait', { amount, unit }]

export const TEMPLATES = [
  { name: 'Start from scratch', hint: 'An empty workflow', build: () => toDefinition({ trigger: { type: 'lead_created', config: {} }, steps: [] }) },
  template('Welcome new leads', 'WhatsApp as soon as a lead arrives', 'lead_created', [
    say('Hi {{first_name}}, thanks for your interest. How can we help you?'),
  ]),
  template('Follow up after no reply', 'A reminder the next day, another three days later', 'lead_created', [
    wait(1, 'days'),
    say('Hi {{first_name}}, just checking in. Do you have any questions for us?'),
    wait(3, 'days'),
    say('Hi {{first_name}}, we are here whenever you are ready.'),
  ]),
  template('Meeting confirmation', 'WhatsApp with the time after a booking', 'meeting_booked', [
    say('Hi {{first_name}}, your meeting is confirmed for {{meeting_time}}.'),
  ]),
]
