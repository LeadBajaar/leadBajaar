'use client'

/* The workflow drawn top to bottom. "+" inserts a step at that point; a card opens its settings. */
import { useState } from 'react'
import { Plus, Trash2, Zap } from 'lucide-react'
import { Button } from '@/components/ds'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { StepType } from '@/lib/api/workflows.api'
import { StepPanel, TriggerPanel } from './StepPanel'
import { STEPS, TRIGGERS, newStep, stepSummary, triggerSummary, type Flow, type Options } from './workflows'

const Line = () => <span aria-hidden="true" className="h-4 w-px bg-border" />

function AddStep({ onAdd, label }: { onAdd: (type: StepType) => void; label: string }) {
  return (
    <>
      <Line />
      {/* Not modal: a modal menu that opens a side panel leaves the page unclickable. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="rounded-full" aria-label={label}><Plus aria-hidden="true" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-48">
          {(Object.keys(STEPS) as StepType[]).map((type) => {
            const Icon = STEPS[type].icon
            return (
              <DropdownMenuItem key={type} onSelect={() => onAdd(type)} className="min-h-11 gap-2 sm:min-h-8">
                <Icon className="h-4 w-4" aria-hidden="true" />{STEPS[type].label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      <Line />
    </>
  )
}

function Card({ icon: Icon, title, summary, onOpen, onRemove, tone }: {
  icon: React.ElementType; title: string; summary: string; onOpen: () => void; onRemove?: () => void; tone: string
}) {
  return (
    <div className="flex w-full max-w-sm items-center gap-1 rounded-xl border border-border bg-card p-1 pr-2">
      <button type="button" onClick={onOpen} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-lg p-2 text-left hover:bg-secondary crm-focus-ring">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">{title}</span>
          <span className="block truncate text-xs text-text-secondary">{summary}</span>
        </span>
      </button>
      {onRemove && <Button variant="text" size="icon" aria-label={`Remove ${title}`} onClick={onRemove}><Trash2 aria-hidden="true" /></Button>}
    </div>
  )
}

export function FlowCanvas({ flow, onChange, options }: { flow: Flow; onChange: (f: Flow) => void; options: Options }) {
  const [editing, setEditing] = useState<string | null>(null)
  const { trigger, steps } = flow

  const insert = (at: number, type: StepType) => {
    const step = newStep(type)
    onChange({ trigger, steps: [...steps.slice(0, at), step, ...steps.slice(at)] })
    setEditing(step.id)
  }

  return (
    <div className="flex flex-col items-center py-2">
      <Card icon={TRIGGERS[trigger.type].icon} title={TRIGGERS[trigger.type].label} summary={triggerSummary(trigger, options)}
        onOpen={() => setEditing('trigger')} tone="bg-purple-bg text-purple" />
      <AddStep label="Add first step" onAdd={(type) => insert(0, type)} />

      {steps.map((step, i) => (
        <div key={step.id} className="flex w-full flex-col items-center">
          <Card icon={STEPS[step.type].icon} title={STEPS[step.type].label} summary={stepSummary(step, options)}
            onOpen={() => setEditing(step.id)} onRemove={() => onChange({ trigger, steps: steps.filter((s) => s.id !== step.id) })}
            tone="bg-info-bg text-info" />
          <AddStep label={`Add step after step ${i + 1}`} onAdd={(type) => insert(i + 1, type)} />
        </div>
      ))}

      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-text-secondary">
        <Zap className="h-3 w-3" aria-hidden="true" />End
      </span>

      <TriggerPanel open={editing === 'trigger'} onClose={() => setEditing(null)} trigger={trigger} options={options}
        onChange={(t) => onChange({ trigger: t, steps })} />
      <StepPanel step={steps.find((s) => s.id === editing) ?? null} onClose={() => setEditing(null)} options={options}
        onChange={(next) => onChange({ trigger, steps: steps.map((s) => (s.id === next.id ? next : s)) })} />
    </div>
  )
}
