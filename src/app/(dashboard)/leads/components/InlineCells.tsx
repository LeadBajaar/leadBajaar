'use client'

import React, { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Check, ChevronDown, Loader2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { defaultStages, type Lead } from '../types'
import { addLeadNote, deleteLeadNote, getLeadNotes, updateLeadNotes, type LeadNotesList } from '@/lib/api'
import { LeadNotes } from './detail/LeadDetailParts'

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

const LIMIT = 5000
const stamp = (iso: string) => format(new Date(iso), 'dd MMM yyyy, h:mm a')

/** What the cell shows of text saved before notes were listed: a form's answers read as "key: value · key: value". */
function earlierPreview(text: string): string {
  try {
    const parsed = JSON.parse(text)
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed).map(([k, v]) => `${k}: ${String(v)}`).join(' · ')
    }
  } catch { /* plain text */ }
  return text
}

export type NotesPatch = Partial<Pick<Lead, 'latest_note' | 'notes_count' | 'notes'>>

/**
 * The newest note, cut to two lines so every row keeps its height. Click it for every note of the lead, each with the
 * stage the lead was in and when it was written, and a box to add the next one.
 */
export function NotesCell({ lead, stages, onChanged }: {
  lead: Lead
  stages: StageMap
  onChanged: (patch: NotesPatch) => void
}) {
  const [open, setOpen] = useState(false)
  const [data, setData] = useState<LeadNotesList | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [editingEarlier, setEditingEarlier] = useState<string | null>(null)

  const load = async () => {
    try {
      setData(await getLeadNotes(lead.id))
      setLoadError(null)
    } catch (e: any) {
      setLoadError(e?.message || 'Could not load the notes')
    }
  }

  useEffect(() => {
    if (open) { setDraft(''); setEditingEarlier(null); setData(null); load() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  /** Tell the table what the newest note and the count are now. */
  const report = (list: LeadNotesList) => onChanged({
    latest_note: list.notes[0] ? { body: list.notes[0].body, stage: list.notes[0].stage ?? null, created_at: list.notes[0].created_at } : null,
    notes_count: list.notes.length,
    notes: list.earlier ?? undefined,
  })

  const add = async () => {
    const body = draft.trim()
    if (!body || busy) return
    setBusy(true)
    try {
      await addLeadNote(lead.id, body)
      setDraft('')
      const list = await getLeadNotes(lead.id)
      setData(list)
      report(list)
      toast.success(`Note saved under ${lead.stage}`)
    } catch (e: any) {
      toast.error(e?.message || 'Could not save the note')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: number) => {
    try {
      await deleteLeadNote(lead.id, id)
      const list = await getLeadNotes(lead.id)
      setData(list)
      report(list)
    } catch (e: any) {
      toast.error(e?.message || 'Could not delete the note')
    }
  }

  const saveEarlier = async () => {
    if (editingEarlier === null) return
    setBusy(true)
    try {
      const saved = await updateLeadNotes(lead.id, editingEarlier.trim())
      const list = { notes: data?.notes ?? [], earlier: saved }
      setData(list)
      report(list)
      setEditingEarlier(null)
    } catch (e: any) {
      toast.error(e?.message || 'Could not save')
    } finally {
      setBusy(false)
    }
  }

  const latest = lead.latest_note
  const earlier = lead.notes
  const hasAny = !!latest || !!earlier

  // Notes arrive newest first; a heading appears each time the stage changes between them.
  const groups: { stage: string; items: LeadNotesList['notes'] }[] = []
  for (const n of data?.notes ?? []) {
    const stage = n.stage || 'No stage recorded'
    if (groups[groups.length - 1]?.stage === stage) groups[groups.length - 1].items.push(n)
    else groups.push({ stage, items: [n] })
  }
  const isJson = (t: string) => { try { return typeof JSON.parse(t) === 'object' } catch { return false } }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={hasAny ? 'Open notes' : 'Add a note'}
          className={cn(
            'group relative block h-8 w-[230px] overflow-hidden whitespace-normal break-words rounded-md border border-transparent px-1.5 text-left text-xs leading-4 transition-colors hover:border-border hover:bg-muted',
            hasAny ? 'text-text-secondary' : 'text-text-tertiary',
          )}
        >
          {latest ? (
            <span className="line-clamp-2 break-words pr-4">
              <span className="font-medium text-text-tertiary">{format(new Date(latest.created_at), 'dd MMM')} · </span>{latest.body}
            </span>
          ) : earlier ? (
            <span className="line-clamp-2 break-words pr-4">{earlierPreview(earlier)}</span>
          ) : (
            <span className="leading-8">Add note</span>
          )}
          {(lead.notes_count ?? 0) > 1 && (
            <span className="absolute bottom-0.5 right-1 rounded bg-muted px-1 text-[10px] font-semibold leading-4 text-text-secondary group-hover:bg-card">{lead.notes_count}</span>
          )}
          <Pencil className="absolute right-1 top-1 h-3 w-3 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[400px] p-0" onOpenAutoFocus={e => e.preventDefault()}>
        <div className="border-b border-border p-3">
          <Textarea
            value={draft}
            onChange={e => setDraft(e.target.value.slice(0, LIMIT))}
            onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); add() } }}
            rows={3}
            placeholder="Write a note about this lead"
            className="resize-none text-[13px] leading-5"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-text-secondary">
              <span className={cn('h-2 w-2 shrink-0 rounded-full', stageDot(stages, lead.stage))} />
              <span className="truncate">Saved under {lead.stage}</span>
            </span>
            <Button size="sm" onClick={add} disabled={!draft.trim() || busy} className="shrink-0 bg-primary text-white hover:bg-brand-hover">
              {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}Add note
            </Button>
          </div>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-3">
          {loadError ? (
            <p className="py-6 text-center text-xs text-destructive">{loadError}</p>
          ) : !data ? (
            <div className="flex justify-center py-8"><Loader2 className="h-4 w-4 animate-spin text-text-tertiary" /></div>
          ) : groups.length === 0 && !data.earlier ? (
            <p className="py-6 text-center text-xs text-text-secondary">No notes yet. Notes you add are kept with the stage they were written in.</p>
          ) : (
            <div className="space-y-4">
              {groups.map((g, gi) => (
                <section key={`${g.stage}-${gi}`}>
                  <h5 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                    <span className={cn('h-2 w-2 rounded-full', stageDot(stages, g.stage))} />{g.stage}
                  </h5>
                  <ul className="space-y-2 border-l border-border pl-3">
                    {g.items.map(n => (
                      <li key={n.id} className="group/note">
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-5 text-foreground">{n.body}</p>
                        <div className="mt-0.5 flex items-center justify-between text-[11px] text-text-tertiary">
                          <span>{n.author ? `${n.author} · ` : ''}{stamp(n.created_at)}</span>
                          <button type="button" aria-label="Delete note" onClick={() => remove(n.id)} className="opacity-0 transition-opacity hover:text-destructive group-hover/note:opacity-100 focus:opacity-100">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {data.earlier && (
                <section className="rounded-lg border border-border p-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">Earlier notes</h5>
                    {editingEarlier === null && !isJson(data.earlier) && (
                      <button type="button" onClick={() => setEditingEarlier(data.earlier || '')} className="text-xs font-medium text-primary hover:underline">Edit</button>
                    )}
                  </div>
                  {editingEarlier !== null ? (
                    <>
                      <Textarea value={editingEarlier} onChange={e => setEditingEarlier(e.target.value)} rows={5} className="resize-none text-[13px] leading-5" />
                      <div className="mt-2 flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setEditingEarlier(null)} disabled={busy}>Cancel</Button>
                        <Button size="sm" onClick={saveEarlier} disabled={busy} className="bg-primary text-white hover:bg-brand-hover">Save</Button>
                      </div>
                    </>
                  ) : (
                    <LeadNotes notes={data.earlier} />
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
