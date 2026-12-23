'use client'

import { WhatsAppIcon } from '@/components/ds'
import React, { useState } from 'react'
import {
  Plus, X, Trash2, CalendarDays, MessageCircle, Phone, Mail, UserPlus, RefreshCw, StickyNote, ListChecks, Facebook, Search,
} from 'lucide-react'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { Panel, PanelLink, toneStyles, type Tone } from '@/components/ui/panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { LeadActivityItem, LeadNoteItem, LeadTagItem, LeadTaskItem } from '@/lib/api'
import type { Lead } from '../../types'
import { LeadNotes } from './LeadDetailParts'
import { CardHead, ago, stamp } from './LeadSections'

/* ───────── Notes ───────── */

const NOTE_TONES: Tone[] = ['warning', 'purple', 'info', 'success']
const initialOf = (n?: string | null) => (n ? n[0].toUpperCase() : '?')

function AddForm({ placeholder, onSubmit, multiline, onCancel, withDate }: {
  placeholder: string; onSubmit: (value: string, date?: string | null) => Promise<boolean>; multiline?: boolean; onCancel: () => void; withDate?: boolean
}) {
  const [value, setValue] = useState('')
  const [date, setDate] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    if (!value.trim()) return
    setBusy(true)
    const ok = await onSubmit(value.trim(), date || null)
    setBusy(false)
    if (ok) { setValue(''); setDate(''); onCancel() }
  }
  return (
    <div className="mb-3 space-y-2">
      {multiline ? (
        <textarea
          autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} rows={3}
          className="crm-textarea w-full resize-none rounded-lg border border-border bg-card p-3 text-sm"
        />
      ) : (
        <Input autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder}
          onKeyDown={(e) => e.key === 'Enter' && submit()} className="h-9 text-sm" />
      )}
      <div className="flex items-center justify-between gap-2">
        {withDate ? (
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Due date"
            className="h-8 rounded-lg border border-border bg-card px-2 text-xs" />
        ) : <span />}
        <div className="flex gap-2">
          <Button variant="ghost" size="xs" onClick={onCancel}>Cancel</Button>
          <Button variant="brand" size="xs" onClick={submit} disabled={busy || !value.trim()}>Save</Button>
        </div>
      </div>
    </div>
  )
}

export function NotesCard({ lead, notes, onAdd, onRemove, full }: {
  lead: Lead; notes: LeadNoteItem[]; onAdd: (body: string) => Promise<boolean>; onRemove: (id: number) => void; full?: boolean
}) {
  const [adding, setAdding] = useState(false)
  const shown = full ? notes : notes.slice(0, 3)
  return (
    <Panel className="p-5">
      <CardHead title="Notes">
        <Button variant="subtle" size="xs" onClick={() => setAdding(true)} className="h-7 gap-1 rounded-lg px-2.5 text-xs">
          <Plus className="h-3 w-3" />Add note
        </Button>
      </CardHead>
      {adding && <AddForm multiline placeholder="Write a note…" onSubmit={(v) => onAdd(v)} onCancel={() => setAdding(false)} />}
      <div className="space-y-2.5">
        {shown.map((n, i) => (
          <div key={n.id} className={cn('group rounded-xl p-3', toneStyles[NOTE_TONES[i % NOTE_TONES.length]].soft.replace(/text-\S+/, ''))}>
            <p className="whitespace-pre-line text-sm text-foreground">{n.body}</p>
            <div className="mt-2 flex items-center justify-between text-micro text-text-secondary">
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-shell-bg text-xs font-bold text-white">{initialOf(n.author)}</span>
                {n.author || 'Team'} · {stamp(n.created_at)}{n.stage ? ` · ${n.stage}` : ''}
              </span>
              <button type="button" aria-label="Delete note" onClick={() => onRemove(n.id)} className="opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {lead.notes && (
          <div className="rounded-xl border border-border p-3">
            <p className="mb-1.5 text-micro font-semibold uppercase tracking-wider text-text-tertiary">Earlier notes</p>
            <LeadNotes notes={lead.notes} />
          </div>
        )}
        {!shown.length && !lead.notes && !adding && <p className="py-4 text-xs text-text-secondary">No notes recorded for this lead yet.</p>}
      </div>
    </Panel>
  )
}

/* ───────── Activity ───────── */

const ACTIVITY_ICON: Record<string, { icon: React.ElementType; tone: Tone }> = {
  whatsapp: { icon: WhatsAppIcon, tone: 'success' },
  call: { icon: Phone, tone: 'info' },
  email: { icon: Mail, tone: 'purple' },
  note: { icon: StickyNote, tone: 'warning' },
  task: { icon: ListChecks, tone: 'cyan' },
  stage_change: { icon: RefreshCw, tone: 'info' },
  resubmitted: { icon: RefreshCw, tone: 'brand' },
  created: { icon: UserPlus, tone: 'brand' },
}

/** Timeline of recorded activity plus a synthetic "created" entry. */
export function ActivityCard({ lead, activities, onViewAll, limit }: { lead: Lead; activities: LeadActivityItem[]; onViewAll?: () => void; limit?: number }) {
  const created = { id: -1, type: 'created', title: `Lead created${lead.source ? ` from ${lead.source}` : ''}`, description: `Stage: ${lead.stage}`, author: null, created_at: lead.created_at }
  const all = [...activities, created] as (Omit<LeadActivityItem, 'type'> & { type: string })[]
  const items = limit ? all.slice(0, limit) : all
  return (
    <Panel className="p-5">
      <CardHead title={limit ? 'Recent activity' : 'Activity'}>
        {onViewAll && <button type="button" onClick={onViewAll} className="text-caption font-bold text-link hover:underline crm-focus-ring rounded-sm">View all activity &rarr;</button>}
      </CardHead>
      <ul className="relative space-y-4">
        {items.map((a) => {
          const { icon: Icon, tone } = ACTIVITY_ICON[a.type] ?? ACTIVITY_ICON.note
          return (
            <li key={a.id} className="flex items-center gap-3">
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', toneStyles[tone].soft)}><Icon className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{a.title}</p>
                {a.description && <p className="truncate text-xs text-text-secondary">{a.description}</p>}
              </div>
              <span className="shrink-0 text-xs tabular-nums text-text-secondary" title={ago(a.created_at)}>{stamp(a.created_at)}</span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

/* ───────── Tasks ───────── */

const dueLabel = (d: string) => {
  const date = new Date(d)
  return isToday(date) ? 'Today' : isTomorrow(date) ? 'Tomorrow' : format(date, 'MMM d')
}

export function TaskRow({ task, onToggle, onRemove }: { task: LeadTaskItem; onToggle: (id: number, done: boolean) => void; onRemove: (id: number) => void }) {
  const done = !!task.completed_at
  const overdue = !done && task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date))
  return (
    <li className="group flex items-center gap-3 py-2">
      <Checkbox checked={done} onCheckedChange={(v) => onToggle(task.id, !!v)} aria-label={`Mark "${task.title}" ${done ? 'open' : 'done'}`} />
      <span className={cn('min-w-0 flex-1 truncate text-sm', done ? 'text-text-tertiary line-through' : 'text-foreground')}>{task.title}</span>
      {task.due_date && (
        <span className={cn('flex shrink-0 items-center gap-1 text-xs', overdue ? 'font-semibold text-destructive' : 'text-text-secondary')}>
          <CalendarDays className="h-3.5 w-3.5" />{dueLabel(task.due_date)}
        </span>
      )}
      <button type="button" aria-label="Delete task" onClick={() => onRemove(task.id)} className="text-text-tertiary opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100">
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}

export function TasksCard({ tasks, onAdd, onToggle, onRemove, limit }: {
  tasks: LeadTaskItem[]; onAdd: (title: string, due?: string | null) => Promise<boolean>; onToggle: (id: number, done: boolean) => void; onRemove: (id: number) => void; limit?: number
}) {
  const [adding, setAdding] = useState(false)
  const shown = limit ? tasks.slice(0, limit) : tasks
  return (
    <Panel className="p-5">
      <CardHead title="Reminders & tasks">
        <Button variant="subtle" size="xs" onClick={() => setAdding(true)} className="h-7 gap-1 rounded-lg px-2.5 text-xs"><Plus className="h-3 w-3" />Add task</Button>
      </CardHead>
      {adding && <AddForm withDate placeholder="e.g. Send proposal" onSubmit={onAdd} onCancel={() => setAdding(false)} />}
      {shown.length ? (
        <ul className="divide-y divide-border">{shown.map((t) => <TaskRow key={t.id} task={t} onToggle={onToggle} onRemove={onRemove} />)}</ul>
      ) : !adding && <p className="py-2 text-xs text-text-secondary">No tasks yet.</p>}
    </Panel>
  )
}

/* ───────── Tags & integrations ───────── */

const TAG_TONES: Tone[] = ['danger', 'info', 'success', 'purple', 'warning', 'cyan']

export function TagsCard({ tags, onAdd, onRemove }: { tags: LeadTagItem[]; onAdd: (name: string) => Promise<boolean>; onRemove: (id: number) => void }) {
  const [adding, setAdding] = useState(false)
  return (
    <Panel className="p-5">
      <CardHead title="Tags">
        <Button variant="subtle" size="xs" onClick={() => setAdding(true)} className="h-7 gap-1 rounded-lg px-2.5 text-xs"><Plus className="h-3 w-3" />Add tag</Button>
      </CardHead>
      {adding && <AddForm placeholder="Tag name" onSubmit={(v) => onAdd(v)} onCancel={() => setAdding(false)} />}
      <div className="flex flex-wrap gap-2">
        {tags.map((t, i) => (
          <span key={t.id} className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', toneStyles[TAG_TONES[i % TAG_TONES.length]].soft)}>
            {t.name}
            <button type="button" aria-label={`Remove ${t.name}`} onClick={() => onRemove(t.id)} className="opacity-70 hover:opacity-100"><X className="h-3 w-3" /></button>
          </span>
        ))}
        {!tags.length && !adding && <p className="text-xs text-text-secondary">No tags yet.</p>}
      </div>
    </Panel>
  )
}

const INTEGRATION_META = {
  whatsapp: { label: 'WhatsApp', icon: WhatsAppIcon, tone: 'success' as Tone },
  meta: { label: 'Meta Ads', icon: Facebook, tone: 'info' as Tone },
  google: { label: 'Google Ads', icon: Search, tone: 'warning' as Tone },
}

export function IntegrationsCard({ integrations }: { integrations: ('whatsapp' | 'meta' | 'google')[] }) {
  if (!integrations.length) return null
  return (
    <Panel className="p-5">
      <CardHead title="Integrations" />
      <div className="flex flex-wrap gap-2">
        {integrations.map((k) => {
          const { label, icon: Icon, tone } = INTEGRATION_META[k]
          return (
            <span key={k} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm">
              <Icon className={cn('h-4 w-4', toneStyles[tone].text)} />{label}
            </span>
          )
        })}
      </div>
    </Panel>
  )
}
