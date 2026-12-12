'use client'

import * as React from 'react'
import { Pencil, Phone, Reply, Tag as TagIcon, Trash2 } from 'lucide-react'
import { Button } from './button'
import { Checkbox } from './controls'
import { Avatar, StageBadge } from './display'
import { ScreenState } from './feedback'
import { ActionMenu } from './overlays'

export interface LeadRow {
  id: number
  name: string
  company: string
  stage: { label: string; color: string }
  value: string
  owner: string
}

interface Props {
  rows: LeadRow[]
  status?: 'ready' | 'loading' | 'empty' | 'error'
  onRetry?: () => void
  onDelete?: (row: LeadRow) => void
}

/* Reply/Call appear on hover or keyboard focus, and are always visible on touch. */
function RowActions({ row, onDelete }: { row: LeadRow; onDelete?: (r: LeadRow) => void }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <div className="flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
        <Button variant="outline" size="sm" aria-label={`Reply to ${row.name}`}><Reply aria-hidden="true" />Reply</Button>
        <Button variant="outline" size="sm" aria-label={`Call ${row.name}`}><Phone aria-hidden="true" />Call</Button>
      </div>
      <ActionMenu
        label={`More actions for ${row.name}`}
        items={[
          { label: 'Edit', icon: Pencil },
          { label: 'Add tag', icon: TagIcon },
          { label: 'Delete', icon: Trash2, danger: true, onSelect: () => onDelete?.(row) },
        ]}
      />
    </div>
  )
}

/** A table from sm up; a list on phones. */
export function LeadTable({ rows, status = 'ready', onRetry, onDelete }: Props) {
  const [picked, setPicked] = React.useState<number[]>([])
  if (status !== 'ready') return <ScreenState kind={status} onAction={onRetry} />

  const toggle = (id: number, on: boolean) => setPicked((p) => (on ? [...p, id] : p.filter((x) => x !== id)))
  const all = picked.length === 0 ? false : picked.length === rows.length ? true : 'indeterminate'

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="hidden w-full text-left text-sm sm:table">
        <thead className="bg-secondary text-xs text-text-secondary">
          <tr>
            <th className="w-10 pl-3"><Checkbox label="Select all" hideLabel checked={all} onCheckedChange={(v) => setPicked(v ? rows.map((r) => r.id) : [])} /></th>
            {['Lead', 'Stage', 'Value', 'Owner'].map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}
            <th scope="col" className="px-3 py-2"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="group border-t border-border hover:bg-muted">
              <td className="pl-3"><Checkbox label={`Select ${r.name}`} hideLabel checked={picked.includes(r.id)} onCheckedChange={(v) => toggle(r.id, v === true)} /></td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} />
                  <div><p className="font-semibold text-foreground">{r.name}</p><p className="text-xs text-text-secondary">{r.company}</p></div>
                </div>
              </td>
              <td className="px-3 py-2"><StageBadge {...r.stage} /></td>
              <td className="px-3 py-2 tabular-nums">{r.value}</td>
              <td className="px-3 py-2 text-text-secondary">{r.owner}</td>
              <td className="px-3 py-2"><RowActions row={r} onDelete={onDelete} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-border sm:hidden">
        {rows.map((r) => (
          <li key={r.id} className="group space-y-2 p-3">
            <div className="flex items-center gap-3">
              <Avatar name={r.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{r.name}</p>
                <p className="truncate text-xs text-text-secondary">{r.company} · {r.value}</p>
              </div>
              <StageBadge {...r.stage} />
            </div>
            <RowActions row={r} onDelete={onDelete} />
          </li>
        ))}
      </ul>
    </div>
  )
}
