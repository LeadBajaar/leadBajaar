'use client'

import { Button, Dropdown, Field, SidePanel, TextArea, TextInput, Toggle } from '@/components/ds'
import type { Config, TriggerType } from '@/lib/api/workflows.api'
import { PROVIDERS, STEPS, TRIGGERS, type Flow, type Options, type Step } from './workflows'

const ANY = 'any'

function Choose({ label, value, onChange, options, placeholder, empty }: {
  label: string; value: unknown; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder: string; empty?: string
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

const stageOptions = (stages: string[], current?: string) =>
  [...new Set(current ? [...stages, current] : stages)].map((s) => ({ value: s, label: s }))

export function TriggerPanel({ open, onClose, trigger, onChange, options }: {
  open: boolean; onClose: () => void; trigger: Flow['trigger']; onChange: (t: Flow['trigger']) => void; options: Options
}) {
  const { type, config } = trigger
  const set = (patch: Config) => onChange({ type, config: { ...config, ...patch } })

  return (
    <SidePanel open={open} onOpenChange={(o) => !o && onClose()} title="When does it start?">
      <div className="space-y-4">
        <Choose
          label="Trigger"
          placeholder="Trigger"
          value={type}
          onChange={(v) => onChange({ type: v as TriggerType, config: {} })}
          options={Object.entries(TRIGGERS).map(([value, t]) => ({ value, label: t.label }))}
        />
        <p className="text-sm text-text-secondary">{TRIGGERS[type].hint}.</p>

        {type === 'stage_changed' && (
          <Choose label="Stage" placeholder="Choose a stage" value={config.stage} onChange={(stage) => set({ stage })}
            options={stageOptions(options.stages, config.stage)} empty="You have no stages yet." />
        )}
        {type === 'meeting_booked' && (
          <Choose label="Booking link" placeholder="Booking link" value={config.event_type_id ?? ANY}
            onChange={(v) => set({ event_type_id: v === ANY ? null : v })}
            options={[{ value: ANY, label: 'Any booking link' }, ...options.eventTypes]} />
        )}
        {type === 'lead_created' && (
          <>
            <Field label="Only this source (optional)">
              {(ids) => <TextInput {...ids} value={config.source ?? ''} placeholder="Any source" onChange={(e) => set({ source: e.target.value })} />}
            </Field>
            <Toggle label="Include imported leads" checked={!!config.include_imported} onCheckedChange={(v) => set({ include_imported: v })} />
            <p className="text-xs text-text-secondary">Off: leads from file imports and form history do not start this workflow.</p>
          </>
        )}
        <Button variant="outline" className="w-full" onClick={onClose}>Done</Button>
      </div>
    </SidePanel>
  )
}

export function StepPanel({ step, onClose, onChange, options }: {
  step: Step | null; onClose: () => void; onChange: (s: Step) => void; options: Options
}) {
  const config = step?.config ?? {}
  const set = (patch: Config) => step && onChange({ ...step, config: { ...config, ...patch } })

  const fields = () => {
    switch (step?.type) {
      case 'wait':
        return (
          <div className="grid grid-cols-2 gap-2">
            <Field label="How long">
              {(ids) => <TextInput {...ids} type="number" min={1} max={365} value={config.amount ?? ''} onChange={(e) => set({ amount: e.target.value === '' ? '' : Number(e.target.value) })} />}
            </Field>
            <Choose label="Unit" placeholder="Unit" value={config.unit} onChange={(unit) => set({ unit })}
              options={['minutes', 'hours', 'days'].map((u) => ({ value: u, label: u }))} />
          </div>
        )
      case 'change_stage':
        return <Choose label="New stage" placeholder="Choose a stage" value={config.stage} onChange={(stage) => set({ stage })}
          options={stageOptions(options.stages, config.stage)} empty="You have no stages yet." />
      case 'send_email':
        return <Choose label="Email template" placeholder="Choose a template" value={config.template_id} onChange={(v) => set({ template_id: Number(v) })}
          options={options.emailTemplates} empty="Create an email template in Email Marketing first." />
      case 'send_whatsapp':
        return (
          <>
            <Choose label="Send from" placeholder="Send from" value={config.provider} options={PROVIDERS}
              onChange={(provider) => onChange({ ...step, config: { provider } })} />
            {config.provider === 'cloud' && (
              <Choose label="Template" placeholder="Choose a template" value={config.template_id} onChange={(v) => set({ template_id: Number(v) })}
                options={options.cloudTemplates} empty="No approved templates. Connect the official WhatsApp API first." />
            )}
            {config.provider === 'payperwa' && (
              <Choose label="Template" placeholder="Choose a template" value={config.template_name} onChange={(template_name) => set({ template_name })}
                options={options.payperwaTemplates} empty="No templates. Connect PayPerWA first." />
            )}
            {(config.provider === 'evolution' || config.provider === 'personal') && (
              <>
                <Field label="Message">
                  {(ids) => <TextArea {...ids} rows={6} maxLength={4000} value={config.message ?? ''} onChange={(e) => set({ message: e.target.value })} />}
                </Field>
                <p className="text-xs text-text-secondary">You can use {'{{name}}, {{first_name}}, {{stage}}'} and, after a booking, {'{{meeting_time}}'}.</p>
              </>
            )}
          </>
        )
      default:
        return null
    }
  }

  return (
    <SidePanel open={!!step} onOpenChange={(o) => !o && onClose()} title={step ? STEPS[step.type].label : ''}>
      <div className="space-y-4">
        {fields()}
        <Button variant="outline" className="w-full" onClick={onClose}>Done</Button>
      </div>
    </SidePanel>
  )
}
