'use client'

import { useState } from 'react'
import { ChevronRight, Zap } from 'lucide-react'
import { Badge, Panel, ScreenState } from '@/components/ds'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { Workflow } from '@/lib/api/workflows.api'
import { STATUS, TEMPLATES, TRIGGERS, hasUnpublishedChanges, toFlow, triggerName } from './workflows'

const row = 'flex min-h-14 w-full items-center gap-3 text-left hover:bg-secondary crm-focus-ring'

export function WorkflowList({ workflows, onOpen, onNew }: { workflows: Workflow[]; onOpen: (id: number) => void; onNew: () => void }) {
  if (workflows.length === 0) {
    return <ScreenState kind="empty" title="No workflows yet" text="A workflow sends messages and updates leads for you. Start from a ready-made one." actionLabel="Choose a template" onAction={onNew} />
  }
  return (
    <Panel aria-label="Workflows">
      <ul className="divide-y divide-border">
        {workflows.map((w) => {
          const flow = toFlow(w.draft_definition)
          const [first, ...more] = flow.triggers
          const Icon = first ? TRIGGERS[first.type].icon : Zap
          return (
            <li key={w.id}>
              <button type="button" onClick={() => onOpen(w.id)} className={`${row} flex-wrap px-4 py-3`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-bg text-purple"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">{w.name}</span>
                  <span className="block text-xs text-text-secondary">
                    {first ? triggerName(first) : 'No trigger'}{more.length > 0 && ` +${more.length}`} · {flow.steps.length} {flow.steps.length === 1 ? 'step' : 'steps'}
                  </span>
                </span>
                <span className="text-xs text-text-secondary">{w.active_runs_count ?? 0} active · {w.runs_count ?? 0} total</span>
                {hasUnpublishedChanges(w) && <Badge tone="warning">Unpublished changes</Badge>}
                <Badge tone={STATUS[w.status].tone}>{STATUS[w.status].label}</Badge>
                <ChevronRight className="h-4 w-4 text-text-secondary" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

export function NewWorkflowDialog({ open, onOpenChange, onCreate }: {
  open: boolean; onOpenChange: (o: boolean) => void; onCreate: (name: string, template: (typeof TEMPLATES)[number]) => Promise<void>
}) {
  const [creating, setCreating] = useState(false)
  const pick = async (t: (typeof TEMPLATES)[number], index: number) => {
    setCreating(true)
    await onCreate(index === 0 ? 'Untitled workflow' : t.name, t)
    setCreating(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl">
        <DialogTitle className="text-base font-semibold">New workflow</DialogTitle>
        <DialogDescription className="text-sm text-text-secondary">It stays a draft until you publish it.</DialogDescription>
        <ul className="space-y-2">
          {TEMPLATES.map((t, i) => (
            <li key={t.name}>
              <button type="button" disabled={creating} onClick={() => pick(t, i)} className={`${row} rounded-lg border border-border px-3 py-2 disabled:opacity-50`}>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-foreground">{t.name}</span>
                  <span className="block text-xs text-text-secondary">{t.hint}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-text-secondary" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
