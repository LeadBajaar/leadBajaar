'use client'

import React from 'react'
import { ChevronDown, FileDown, Flame, Layers, MessageCircle, Trash2, Workflow, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { stageDot } from './InlineCells'

const TEMPERATURES = [
  { value: 'Hot', dot: 'bg-red-500' },
  { value: 'Warm', dot: 'bg-orange-500' },
  { value: 'Cold', dot: 'bg-blue-500' },
] as const

interface BulkActionBarProps {
  count: number
  pageCount: number
  stages: Record<string, { color: string }>
  busy?: boolean
  onClear: () => void
  onSelectPage: () => void
  onStage: (stage: string) => void
  onTemperature: (status: 'Hot' | 'Warm' | 'Cold') => void
  onBroadcast: () => void
  /** Only given to people who can manage workflows. */
  onAddToWorkflow?: () => void
  onExport: () => void
  onDelete: () => void
}

/** What can be done with the leads that are ticked. Stays in view while the list scrolls. */
export function BulkActionBar({
  count, pageCount, stages, busy, onClear, onSelectPage, onStage, onTemperature, onBroadcast, onAddToWorkflow, onExport, onDelete,
}: BulkActionBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Actions for selected leads"
      className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-3 py-2 shadow-card animate-in fade-in slide-in-from-top-1 duration-200"
    >
      <div className="flex items-center gap-2.5 px-1">
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-1.5 text-xs font-semibold text-background">{count}</span>
        <span className="text-[13px] font-semibold text-foreground">{count === 1 ? 'lead' : 'leads'} selected</span>
        {count < pageCount && (
          <button type="button" onClick={onSelectPage} className="text-xs font-medium text-text-secondary underline-offset-2 hover:text-foreground hover:underline">
            Select all {pageCount} on this page
          </button>
        )}
        <button type="button" onClick={onClear} className="flex items-center gap-1 text-xs text-text-secondary hover:text-foreground">
          <X className="h-3 w-3" aria-hidden="true" />Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="subtle" size="sm" disabled={busy} className="gap-1.5">
              <Layers className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />Move to stage<ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-80 w-56 overflow-y-auto">
            <DropdownMenuLabel className="text-xs text-text-secondary">Move {count} {count === 1 ? 'lead' : 'leads'} to</DropdownMenuLabel>
            {Object.keys(stages).map(name => (
              <DropdownMenuItem key={name} onClick={() => onStage(name)} className="gap-2.5">
                <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', stageDot(stages, name))} />
                <span className="truncate">{name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="subtle" size="sm" disabled={busy} className="gap-1.5">
              <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />Temperature<ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            {TEMPERATURES.map(t => (
              <DropdownMenuItem key={t.value} onClick={() => onTemperature(t.value)} className="gap-2.5">
                <span className={cn('h-2.5 w-2.5 rounded-full', t.dot)} />{t.value}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="subtle" size="sm" onClick={onBroadcast} disabled={busy} className="gap-1.5">
          <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />Broadcast
        </Button>
        {onAddToWorkflow && (
          <Button variant="subtle" size="sm" onClick={onAddToWorkflow} disabled={busy} className="gap-1.5">
            <Workflow className="h-3.5 w-3.5 text-brand" aria-hidden="true" />Add to workflow
          </Button>
        )}
        <Button variant="subtle" size="sm" onClick={onExport} disabled={busy} className="gap-1.5">
          <FileDown className="h-3.5 w-3.5 text-info" aria-hidden="true" />Export
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />
        <Button variant="destructive" size="sm" onClick={onDelete} disabled={busy} className="gap-1.5">
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Delete
        </Button>
      </div>
    </div>
  )
}
