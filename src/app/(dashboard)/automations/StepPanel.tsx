'use client'

/* The settings forms for a trigger and for a step, shown in the docked panel. */
import { Plus, Trash2 } from 'lucide-react'
import { Button, Checkbox, Dropdown, type DropdownOption, Field, TextArea, TextInput, Toggle } from '@/components/ds'
import { DataText } from '@/components/messaging/DataText'
import { MediaAttachment } from '@/components/messaging/MediaAttachment'
import type { Config, Trigger, TriggerType } from '@/lib/api/workflows.api'
import type { DataField } from '@/lib/placeholders'
import { CONDITION_FIELDS, type Filter, LEAD_FIELDS, MEETING_WHEN, newTrigger, WEEKDAYS, operatorsFor, type Options, type TemplateChoice, providerChoices, type Step, TRIGGERS, WAIT_MODES, waitModes, allMeetings, NOTIFY_TO } from './workflows'

function Choose({ label, value, onChange, options, placeholder, empty }: {
  label: string; value: unknown; onChange: (v: string) => void; options: DropdownOption[]; placeholder: string; empty?: string
}) {
  return (
    <Field label={label}>
      {({ id }) => (options.length === 0 && empty
        ? <p id={id} className="text-sm text-text-secondary">{empty}</p>
        : <Dropdown id={id} value={value ? String(value) : ''} onChange={onChange} options={options} placeholder={placeholder} />
      )}
    </Field>
  )
}

/** Tick one or several people. */
function People({ label, value, onChange, options }: {
  label: string; value: unknown; onChange: (ids: number[]) => void; options: Options['team']
}) {
  const chosen = Array.isArray(value) ? value.map(Number) : []
  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      <div className="flex flex-col items-start">
        {options.map((person) => {
          const id = Number(person.value)
          return (
            <Checkbox key={id} label={person.label} checked={chosen.includes(id)}
              onCheckedChange={(on) => onChange(on === true ? [...chosen, id] : chosen.filter((c) => c !== id))} />
          )
        })}
        {options.length === 0 && <p className="text-sm text-text-secondary">No team members to choose.</p>}
      </div>
    </fieldset>
  )
}

/** Which booking event, and what happens to its meeting. */
function MeetingFields({ trigger, onChange, options }: { trigger: Trigger; onChange: (t: Trigger) => void; options: Options }) {
  const { type, config } = trigger
  const set = (patch: Config) => onChange({ type, config: { ...config, ...patch } })

  return (
    <>
      <Section title="Booking event">
        <Dropdown placeholder="Booking event" value={config.event_type_id ? String(config.event_type_id) : 'any'}
          onChange={(v) => set({ event_type_id: v === 'any' ? undefined : v })}
          options={[{ value: 'any', label: 'Any booking event' }, ...options.eventTypes]} />
      </Section>
      <Section title="When">
        <Dropdown placeholder="When" value={config.status ?? ''} onChange={(status) => set({ status })} options={MEETING_WHEN} />
        {(config.status === 'completed' || config.status === 'no_show') && (
          <p className="text-xs text-text-secondary">Your team marks this on the meeting, once it has started.</p>
        )}
      </Section>
    </>
  )
}

/** A time of day with the days it is counted in, such as "9:00 AM, 1 day later" or "7:00 PM, 1 day before". */
function ClockTime({ config, onChange, daysLabel }: { config: Config; onChange: (patch: Config) => void; daysLabel: string }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="At">
        {(ids) => <TextInput {...ids} type="time" value={config.time ?? ''} onChange={(e) => onChange({ time: e.target.value })} />}
      </Field>
      <Field label={daysLabel}>
        {(ids) => <TextInput {...ids} type="number" min={0} max={60} value={config.days ?? 0} onChange={(e) => onChange({ days: e.target.value === '' ? '' : Number(e.target.value) })} />}
      </Field>
    </div>
  )
}

/** How long to wait: a length of time, a time of day, or up to a moment before or after the meeting. */
function WaitFields({ config, onChange, triggers }: { config: Config; onChange: (patch: Config) => void; triggers: Trigger[] }) {
  const mode: string = config.mode ?? 'duration'
  const allowed = waitModes(triggers)
  const unfit = !allowed.some((m) => m.value === mode)
  const clock = mode === 'time_of_day' || mode === 'meeting_day'
  const meeting = mode !== 'duration' && mode !== 'time_of_day'
  const pick = (next: string) => onChange({ mode: next, ...((next === 'time_of_day' || next === 'meeting_day') && { time: config.time ?? '09:00', days: config.days ?? (next === 'meeting_day' ? 1 : 0) }) })

  return (
    <>
      <Choose label="Wait" placeholder="Wait" value={mode} onChange={pick}
        options={WAIT_MODES.filter((m) => m.value === mode || allowed.includes(m))} />
      {allowed.length < WAIT_MODES.length && (
        <p className="text-xs text-text-secondary">Waits counted from a meeting (such as 2 days before) appear when every trigger is a Meeting booked or rescheduled trigger.</p>
      )}
      {unfit && <p role="alert" className="text-xs text-destructive">The triggers of this workflow do not allow this wait. Change it, or the triggers.</p>}
      {clock
        ? <ClockTime config={config} onChange={onChange} daysLabel={mode === 'meeting_day' ? 'Days before (0 = same day)' : 'Extra days (0 = next)'} />
        : <HowLong label="How long" config={config} onChange={onChange} />}
      {clock && <p className="text-xs text-text-secondary">Times are India time (IST).</p>}
      {meeting && (
        <p className="text-xs text-text-secondary">
          If that time has already passed, the messages up to the next wait are not sent.
          {mode === 'before_start' && ' {{time_left}} in a message says how long is left.'}
          {' '}The meeting&apos;s date and time ({'{{meeting_date}}'}, {'{{meeting_start}}'}) stay available in every step after.
        </p>
      )}
    </>
  )
}

/** An amount of time, such as 30 minutes. */
function HowLong({ label, config, onChange }: { label: string; config: Config; onChange: (patch: Config) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label={label}>
        {(ids) => <TextInput {...ids} type="number" min={1} max={365} value={config.amount ?? ''} onChange={(e) => onChange({ amount: e.target.value === '' ? '' : Number(e.target.value) })} />}
      </Field>
      <Choose label="Unit" placeholder="Unit" value={config.unit} onChange={(unit) => onChange({ unit })}
        options={['minutes', 'hours', 'days'].map((u) => ({ value: u, label: u }))} />
    </div>
  )
}

/** Which WhatsApp tells the team: a connected device, or an approved template on the official API. */
function TeamWhatsApp({ config, onChange, options }: { config: Config; onChange: (patch: Config) => void; options: Options }) {
  const provider: string = config.whatsapp_provider ?? 'evolution'

  return (
    <>
      <Choose label="Send WhatsApp through" placeholder="Channel" value={provider}
        options={providerChoices(options.channels).filter((p) => p.value !== 'payperwa')}
        onChange={(next) => onChange({ whatsapp_provider: next, whatsapp_template_id: undefined })} />
      {provider === 'cloud' && (
        <>
          <Choose label="Template" placeholder="Choose a template" value={config.whatsapp_template_id} options={options.cloudTemplates}
            onChange={(whatsapp_template_id) => onChange({ whatsapp_template_id })} empty="No approved templates yet." />
          <p className="text-xs text-text-secondary">In the template, {'{{1}}'} is your message, {'{{2}}'} the lead&apos;s name and {'{{3}}'} their phone.</p>
        </>
      )}
    </>
  )
}

/** What fills each {{1}}, {{2}} of an approved template. */
function TemplateValues({ values, slots, data, onChange }: {
  values: string[]; slots?: number; data: DataField[]; onChange: (values: string[]) => void
}) {
  // A template whose text is known asks for exactly its own number of values.
  const count = slots ?? values.length
  const list = Array.from({ length: count }, (_, i) => values[i] ?? '')

  return (
    <div className="space-y-2">
      {list.map((value, i) => (
        <div key={i} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Choose label={`Value for {{${i + 1}}}`} placeholder="Choose data" value={value} options={data}
              onChange={(next) => onChange(list.map((v, x) => (x === i ? next : v)))} />
          </div>
          {slots === undefined && (
            <Button variant="text" size="icon" aria-label={`Remove value ${i + 1}`} onClick={() => onChange(list.filter((_, x) => x !== i))}><Trash2 aria-hidden="true" /></Button>
          )}
        </div>
      ))}
      {slots === undefined && values.length < 10 && (
        <Button variant="outline" size="sm" onClick={() => onChange([...values, 'name'])}><Plus aria-hidden="true" />Add a value</Button>
      )}
    </div>
  )
}

/** The file in a template's header, and what ends each of its link buttons. */
function TemplateExtras({ template, config, data, onChange }: { template: TemplateChoice; config: Config; data: DataField[]; onChange: (patch: Config) => void }) {
  const values: string[] = config.button_values ?? []
  return (
    <>
      {template.header && (
        <DataText label={`Header ${template.header} link`} rows={1} maxLength={2000} fields={data} value={config.header_url ?? ''} onChange={(header_url) => onChange({ header_url })} />
      )}
      {template.buttons?.map((text, i) => (
        <DataText key={i} label={`End of the link of button "${text}"`} rows={1} maxLength={500} fields={data} value={values[i] ?? ''}
          onChange={(next) => onChange({ button_values: template.buttons!.map((_, x) => (x === i ? next : values[x] ?? '')) })} />
      ))}
      {template.header && <p className="text-xs text-text-secondary">Paste a public https link to the {template.header}. Official templates with a header must have one.</p>}
    </>
  )
}

/** The name, then the meeting time when there is one: what a template usually asks for first. */
const firstValues = (data: DataField[], slots?: number) => {
  const usual = ['name', 'meeting_time'].filter((key) => data.some((d) => d.value === key))
  return slots === undefined ? usual : Array.from({ length: slots }, (_, i) => usual[i] ?? 'name')
}

const stageOptions = (stages: string[], current?: string) =>
  [...new Set(current ? [...stages, current] : stages)].map((s) => ({ value: s, label: s }))

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">{title}</h3>
      {children}
    </section>
  )
}

function Filters({ filters, config, onChange, options }: {
  filters: Filter[]; config: Config; onChange: (c: Config) => void; options: Options
}) {
  // A filter is on the form when it is required or has been added, even while still empty.
  const shown = filters.filter((f) => f.required || config[f.key] != null)
  const unused = filters.filter((f) => !shown.includes(f))
  const without = (key: string) => Object.fromEntries(Object.entries(config).filter(([k]) => k !== key))

  return (
    <div className="space-y-2">
      {shown.map((f) => {
        const value = config[f.key] ? String(config[f.key]) : ''
        const choices = f.choices?.(options) ?? []
        // Keep a saved choice visible even if it has since been deleted.
        const list = !value || choices.some((c) => c.value === value) ? choices : [...choices, { value, label: value }]
        const set = (v: string) => onChange({ ...config, [f.key]: v })
        return (
          <div key={f.key} className="flex items-start gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap gap-2 [&>*]:min-w-[10rem] [&>*]:flex-1">
              <Dropdown placeholder="Filter field" value={f.key} disabled={f.required}
                onChange={(key) => onChange({ ...without(f.key), [key]: '' })}
                options={[f, ...unused].map((o) => ({ value: o.key, label: o.label }))} />
              {!f.choices
                ? <TextInput aria-label={f.label} value={value} placeholder={f.placeholder ?? `Any ${f.label.toLowerCase()}`} onChange={(e) => set(e.target.value)} />
                : list.length === 0
                  ? <p className="self-center text-sm text-text-secondary">Nothing to choose yet.</p>
                  : <Dropdown placeholder={`Choose ${f.label.toLowerCase()}`} value={value} onChange={set} options={list} />}
            </div>
            {!f.required && (
              <Button variant="text" size="icon" aria-label={`Remove ${f.label} filter`} onClick={() => onChange(without(f.key))}><Trash2 aria-hidden="true" /></Button>
            )}
          </div>
        )
      })}
      {unused.length > 0 && (
        <Button variant="outline" size="sm" onClick={() => onChange({ ...config, [unused[0].key]: '' })}><Plus aria-hidden="true" />Add filter</Button>
      )}
    </div>
  )
}

/** When a scheduled workflow starts for the leads it picks. */
function ScheduleFields({ config, onChange }: { config: Config; onChange: (c: Config) => void }) {
  const weekly = config.frequency !== 'daily'
  return (
    <Section title="When">
      <Dropdown placeholder="How often" value={config.frequency ?? 'weekly'} onChange={(frequency) => onChange({ ...config, frequency })}
        options={[{ value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Every week' }]} />
      {weekly && <Dropdown placeholder="Day" value={config.day ?? ''} onChange={(day) => onChange({ ...config, day })} options={WEEKDAYS} />}
      <Field label="At">
        {(ids) => <TextInput {...ids} type="time" value={config.time ?? ''} onChange={(e) => onChange({ ...config, time: e.target.value })} />}
      </Field>
      <p className="text-xs text-text-secondary">India time (IST). It starts for every lead matching the filters below, a few seconds apart. A lead already inside the workflow is not added twice.</p>
    </Section>
  )
}

export function TriggerFields({ trigger, onChange, options }: {
  trigger: Trigger; onChange: (t: Trigger) => void; options: Options
}) {
  const { type, name, config } = trigger
  const set = (next: Config) => onChange({ ...trigger, config: next })
  const { timed, meeting } = TRIGGERS[type]

  return (
    <div className="space-y-5">
      <Section title="Choose a workflow trigger">
        <Dropdown placeholder="Trigger" value={type} onChange={(v) => onChange(newTrigger(v as TriggerType))}
          options={Object.entries(TRIGGERS).map(([value, t]) => ({ value, label: t.label }))} />
      </Section>

      {meeting ? <MeetingFields trigger={trigger} onChange={onChange} options={options} /> : (
        <Section title="Workflow trigger name">
          <TextInput aria-label="Workflow trigger name" maxLength={100} value={name ?? ''} placeholder={TRIGGERS[type].label}
            onChange={(e) => onChange({ type, ...(e.target.value && { name: e.target.value }), config })} />
        </Section>
      )}

      {timed && (
        <Section title={timed.title}>
          <HowLong label="How long" config={config} onChange={(patch) => set({ ...config, ...patch })} />
        </Section>
      )}

      {type === 'schedule' && <ScheduleFields config={config} onChange={set} />}
      {type === 'payment_received' && (
        <p className="text-xs text-text-secondary">Fires when you record a payment on a lead, or a payment webhook reports one. {'{{payment_amount}}'} is available in the steps.</p>
      )}

      {TRIGGERS[type].filters.length > 0 && (
        <Section title="Filters">
          <Filters filters={TRIGGERS[type].filters} config={config} onChange={set} options={options} />
        </Section>
      )}

      {(type === 'lead_created' || type === 'stage_changed') && (
        <Section title="Imported leads">
          <Toggle label="Include imported leads" checked={!!config.include_imported} onCheckedChange={(v) => set({ ...config, include_imported: v })} />
          <p className="text-xs text-text-secondary">Off: leads from file imports and form history do not start this workflow.</p>
        </Section>
      )}
    </div>
  )
}

export function StepFields({ step, onChange, options, triggers, data }: {
  step: Step; onChange: (s: Step) => void; options: Options; triggers: Trigger[]
  /** What this workflow's runs have to write into a message. */
  data: DataField[]
}) {
  const config = step.config
  const set = (patch: Config) => onChange({ ...step, config: { ...config, ...patch } })

  const fields = () => {
    switch (step.type) {
      case 'if_else': {
        const field = CONDITION_FIELDS.find((f) => f.value === config.field)
        const choices = config.field === 'stage' ? stageOptions(options.stages, config.value)
          : config.field === 'source' ? options.sources
            : field?.choices?.map((c) => ({ value: c, label: c }))
        return (
          <>
            <Choose label="If the lead's" placeholder="Choose a field" value={config.field} options={CONDITION_FIELDS}
              onChange={(next) => set({ field: next, operator: operatorsFor(next)[0].value, value: '' })} />
            <Choose label="Comparison" placeholder="Comparison" value={config.operator} options={operatorsFor(config.field)}
              onChange={(operator) => set({ operator })} />
            {choices ? (
              <Choose label="Value" placeholder="Choose a value" value={config.value} onChange={(value) => set({ value })} options={choices} empty="Nothing to choose yet." />
            ) : (
              <Field label="Value">
                {(ids) => <TextInput {...ids} type={field?.type ?? 'text'} min={0} maxLength={255} value={config.value ?? ''} onChange={(e) => set({ value: e.target.value })} />}
              </Field>
            )}
            <p className="text-xs text-text-secondary">Checked when the workflow reaches this step. Steps after it go under Yes or No.</p>
          </>
        )
      }
      case 'wait':
        return <WaitFields config={config} onChange={set} triggers={triggers} />
      case 'change_stage':
        return <Choose label="New stage" placeholder="Choose a stage" value={config.stage} onChange={(stage) => set({ stage })}
          options={stageOptions(options.stages, config.stage)} empty="You have no stages yet." />
      case 'send_email': {
        const useTemplate = 'template_id' in config
        const { attach_invite } = config
        return (
          <>
            <Choose label="Email" placeholder="Email" value={useTemplate ? 'template' : 'write'}
              options={[{ value: 'write', label: 'Write it here' }, { value: 'template', label: 'Use an email template' }]}
              onChange={(v) => onChange({ ...step, config: { ...(v === 'template' ? { template_id: '' } : { subject: '', body: '' }), attach_invite } })} />
            {useTemplate ? (
              <Choose label="Email template" placeholder="Choose a template" value={config.template_id} onChange={(v) => set({ template_id: Number(v) })}
                options={options.emailTemplates} empty="Create an email template in Email Marketing first." />
            ) : (
              <>
                <DataText label="Subject" maxLength={200} fields={data} value={config.subject ?? ''} onChange={(subject) => set({ subject })} />
                <DataText label="Message" rows={8} maxLength={10000} fields={data} value={config.body ?? ''} onChange={(body) => set({ body })} />
              </>
            )}
            <Toggle label="Attach the meeting's calendar invite" checked={!!attach_invite} onCheckedChange={(v) => set({ attach_invite: v })} />
            <p className="text-xs text-text-secondary">The invite is added only when a meeting started the workflow.</p>
          </>
        )
      }
      case 'send_whatsapp': {
        const cloud = config.provider === 'cloud'
        const templates = cloud ? options.cloudTemplates : options.payperwaTemplates
        const chosen = templates.find((t) => (cloud ? t.value === String(config.template_id) : t.label === config.template_name || t.value === config.template_name))
        return (
          <>
            <Choose label="Send from" placeholder="Send from" value={config.provider} options={providerChoices(options.channels)}
              onChange={(provider) => onChange({ ...step, config: { provider } })} />
            {config.provider !== 'evolution' && (
              <>
                <Choose label="Template" placeholder="Choose a template" value={cloud ? config.template_id : config.template_name} options={templates}
                  onChange={(v) => {
                    const variables = firstValues(data, templates.find((t) => t.value === v)?.slots)
                    set(cloud ? { template_id: Number(v), variables, header_url: undefined, button_values: undefined } : { template_name: v, variables })
                  }}
                  empty={cloud ? 'No approved templates. Connect the official WhatsApp API first.' : 'No templates. Connect PayPerWA first.'} />
                {(cloud ? config.template_id : config.template_name) && (
                  <TemplateValues values={config.variables ?? firstValues(data, chosen?.slots)} slots={chosen?.slots} data={data} onChange={(variables) => set({ variables })} />
                )}
                {cloud && chosen && <TemplateExtras template={chosen} config={config} data={data} onChange={set} />}
              </>
            )}
            {config.provider === 'evolution' && (
              <>
                <DataText label="Message" rows={6} maxLength={4000} fields={data} value={config.message ?? ''} onChange={(message) => set({ message })} />
                <MediaAttachment url={config.media_url} type={config.media_type} caption={config.message} onChange={set} />
              </>
            )}
          </>
        )
      }
      case 'assign_lead':
        return (
          <>
            <People label="Assign to" value={config.user_ids} options={options.team} onChange={(user_ids) => set({ user_ids })} />
            <p className="text-xs text-text-secondary">Choose several and they take turns.</p>
          </>
        )
      case 'notify_team':
        return (
          <>
            <Choose label="Notify" placeholder="Who" value={config.to} onChange={(to) => set({ to })}
              options={NOTIFY_TO.filter((o) => !o.meeting || allMeetings(triggers) || o.value === config.to)} />
            {NOTIFY_TO.find((o) => o.value === config.to)?.meeting && !allMeetings(triggers) && (
              <p role="alert" className="text-xs text-destructive">The triggers of this workflow have no meeting. Choose someone else, or change the triggers.</p>
            )}
            {config.to === 'link_team' && <p className="text-xs text-text-secondary">The people assigned to the booking link, or the host if nobody is.</p>}
            {config.to === 'users' && <People label="People" value={config.user_ids} options={options.team} onChange={(user_ids) => set({ user_ids })} />}
            <DataText label="Message" rows={3} maxLength={500} fields={data} placeholder="{{name}} needs a call" value={config.message ?? ''} onChange={(message) => set({ message })} />
            <fieldset>
              <legend className="text-sm font-medium text-foreground">Also send by (optional)</legend>
              <div className="flex flex-col items-start">
                <Checkbox label="Email" checked={!!config.email} onCheckedChange={(on) => set({ email: on === true })} />
                <Checkbox label="WhatsApp" checked={!!config.whatsapp} onCheckedChange={(on) => set({ whatsapp: on === true })} />
              </div>
              <p className="text-xs text-text-secondary">They always get it in the app. WhatsApp goes to the phone number in their profile.</p>
            </fieldset>
            {config.whatsapp && <TeamWhatsApp config={config} onChange={set} options={options} />}
          </>
        )
      case 'create_task':
        return (
          <>
            <DataText label="Task" maxLength={200} fields={data} placeholder="Call {{first_name}}" value={config.title ?? ''} onChange={(title) => set({ title })} />
            <Field label="Due after how many days">
              {(ids) => <TextInput {...ids} type="number" min={0} max={365} value={config.due_in_days ?? ''} placeholder="No due date"
                onChange={(e) => set({ due_in_days: e.target.value === '' ? null : Number(e.target.value) })} />}
            </Field>
          </>
        )
      case 'update_tag':
        return (
          <>
            <Choose label="Do" placeholder="Add or remove" value={config.mode} onChange={(mode) => set({ mode })}
              options={[{ value: 'add', label: 'Add the tag' }, { value: 'remove', label: 'Remove the tag' }]} />
            <Field label="Tag">
              {(ids) => <TextInput {...ids} maxLength={40} value={config.name ?? ''} onChange={(e) => set({ name: e.target.value })} />}
            </Field>
          </>
        )
      case 'update_field': {
        const field = LEAD_FIELDS.find((f) => f.value === config.field)
        return (
          <>
            {/* A value of one field rarely suits another, so changing the field clears it. */}
            <Choose label="Field" placeholder="Choose a field" value={config.field} onChange={(next) => set({ field: next, value: '' })} options={LEAD_FIELDS} />
            {field?.choices ? (
              <Choose label="Set to" placeholder="Choose a value" value={config.value} onChange={(value) => set({ value })}
                options={field.choices.map((c) => ({ value: c, label: c }))} />
            ) : (
              <Field label="Set to">
                {(ids) => <TextInput {...ids} type={field?.type ?? 'text'} min={0} maxLength={255} value={config.value ?? ''} onChange={(e) => set({ value: e.target.value })} />}
              </Field>
            )}
          </>
        )
      }
      case 'add_note':
        return <DataText label="Note" rows={4} maxLength={2000} fields={data} value={config.body ?? ''} onChange={(body) => set({ body })} />
      case 'call_webhook':
        return (
          <>
            <p className="text-xs text-text-secondary">Sends the lead, their meeting and what started the run.</p>
            <Field label="Address (https)">
              {(ids) => <TextInput {...ids} type="url" value={config.url ?? ''} placeholder="https://example.com/hook" onChange={(e) => set({ url: e.target.value })} />}
            </Field>
            <Field label="Signing secret (optional)">
              {(ids) => <TextInput {...ids} maxLength={200} value={config.secret ?? ''} onChange={(e) => set({ secret: e.target.value })} />}
            </Field>
            <p className="text-xs text-text-secondary">The lead is sent as JSON. With a secret, the request carries an X-LeadBajaar-Signature header.</p>
          </>
        )
      default:
        return null
    }
  }

  return <div className="space-y-4">{fields()}</div>
}
