'use client'

import React, { useEffect, useState } from 'react'
import { Check, ChevronDown, Loader2, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { defaultStages } from '../types'

type StageMap = Record<string, { color: string; icon?: any }>

/** The solid colour class of a stage ("bg-blue-500 text-white …" → "bg-blue-500"). */
export const stageDot = (stages: StageMap, name: string) =>
  (stages[name]?.color || (defaultStages as StageMap)[name]?.color || 'bg-text-secondary').split(' ')[0]

/** The stage as a badge; click it to pick another stage without leaving the table. */
export function StageCell({ stage, stages, onChange }: {
  stage: string
  stages: StageMap
  onChange: (stage: string) => void
}) {
  const [open, setOpen] = useState(false)
  const color = stages[stage]?.color || (defaultStages as StageMap)[stage]?.color || 'bg-text-secondary text-white'

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Change stage"
          className={cn(
            'group inline-flex h-6 max-w-[170px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-white transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            color,
          )}
        >
          <span className="truncate">{stage}</span>
          <ChevronDown className="h-3 w-3 shrink-0 opacity-70 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1">
        <div className="max-h-72 overflow-y-auto">
          {Object.keys(stages).map(name => (
            <button
              key={name}
              type="button"
              onClick={() => { setOpen(false); if (name !== stage) onChange(name) }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-muted',
                name === stage && 'bg-muted font-semibold',
              )}
            >
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', stageDot(stages, name))} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {name === stage && <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

const LIMIT = 60000

/**
 * Notes, cut to two lines so every row keeps its height. Click to read all of it and edit it.
 * Saving with an empty box clears the notes.
 */
export function NotesCell({ notes, onSave }: {
  notes?: string | null
  onSave: (notes: string) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(notes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Each time it opens, start from what is saved.
  useEffect(() => {
    if (open) { setDraft(notes || ''); setError(null) }
  }, [open, notes])

  const changed = draft.trim() !== (notes || '').trim()

  const save = async () => {
    if (!changed || saving) { setOpen(false); return }
    setSaving(true)
    setError(null)
    try {
      await onSave(draft.trim())
      setOpen(false)
    } catch (e: any) {
      setError(e?.message || 'Could not save the note')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={notes ? 'Click to read or edit the note' : 'Add a note'}
          className={cn(
            'group relative block h-8 w-[220px] overflow-hidden whitespace-normal break-words rounded-md border border-transparent px-1.5 text-left text-xs leading-4 transition-colors hover:border-border hover:bg-muted',
            notes ? 'text-text-secondary' : 'text-text-tertiary',
          )}
        >
          {notes ? (
            // Two lines at most; the rest is cut with "…".
            <span className="line-clamp-2 break-words pr-3">{notes}</span>
          ) : (
            <span className="leading-8">Add note</span>
          )}
          <Pencil className="absolute right-1 top-1.5 h-3 w-3 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[340px] p-3" onOpenAutoFocus={e => e.preventDefault()}>
        <Textarea
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value.slice(0, LIMIT))}
          onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); save() } }}
          rows={6}
          placeholder="Write a note about this lead"
          className="resize-none text-[13px] leading-5"
        />
        {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="text-xs text-text-tertiary">Ctrl + Enter to save</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
            <Button size="sm" onClick={save} disabled={!changed || saving} className="bg-primary text-white hover:bg-brand-hover">
              {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
