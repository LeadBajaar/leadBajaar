'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { workflowsApi, type Workflow } from '@/lib/api/workflows.api'

/** One request takes at most this many leads. */
const BATCH = 500

/** Starts the chosen leads, who were there before the workflow was, at its first step. */
export function AddToWorkflowDialog({ open, onOpenChange, leadIds, onDone }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadIds: number[]
  onDone: () => void
}) {
  const [workflows, setWorkflows] = useState<Workflow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [chosen, setChosen] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setChosen('')
    setFailed(false)
    setWorkflows(null)
    workflowsApi.list()
      .then((all) => setWorkflows(all.filter((w) => w.status === 'published')))
      .catch(() => { setFailed(true); setWorkflows([]) })
  }, [open])

  const add = async () => {
    if (!chosen || saving) return
    setSaving(true)
    try {
      let added = 0
      for (let i = 0; i < leadIds.length; i += BATCH) {
        added += (await workflowsApi.enroll(Number(chosen), leadIds.slice(i, i + BATCH))).added
      }
      const already = leadIds.length - added
      toast.success(`Added ${added} ${added === 1 ? 'lead' : 'leads'}${already > 0 ? `. ${already} already in it or not available.` : '.'}`)
      onOpenChange(false)
      onDone()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Could not add the leads')
    } finally {
      setSaving(false)
    }
  }

  const count = leadIds.length
  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add {count} {count === 1 ? 'lead' : 'leads'} to a workflow</DialogTitle>
          <DialogDescription>They start at the workflow&apos;s first step, as if they had just come in.</DialogDescription>
        </DialogHeader>

        {workflows === null ? (
          <div className="flex items-center gap-2 py-4 text-sm text-text-secondary"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Loading workflows</div>
        ) : failed ? (
          <p className="py-2 text-sm text-destructive">Could not load your workflows.</p>
        ) : workflows.length === 0 ? (
          <p className="py-2 text-sm text-text-secondary">You have no published workflow yet. Publish one in Automations first.</p>
        ) : (
          <div className="space-y-3">
            <Select value={chosen} onValueChange={setChosen}>
              <SelectTrigger aria-label="Workflow"><SelectValue placeholder="Choose a workflow" /></SelectTrigger>
              <SelectContent>
                {workflows.map((w) => <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <ul className="list-disc space-y-1 pl-5 text-xs text-text-secondary">
              <li>Leads already in this workflow are skipped.</li>
              <li>Their WhatsApp messages go out one after another, a few seconds apart, so a long list takes a while.</li>
              <li>Turn on &quot;Stop when the lead replies&quot; and &quot;Stop when the lead moves to another stage&quot; in the workflow first, so people who already replied or paid are not messaged.</li>
            </ul>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={add} disabled={!chosen || saving}>{saving ? 'Adding…' : `Add ${count} ${count === 1 ? 'lead' : 'leads'}`}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
