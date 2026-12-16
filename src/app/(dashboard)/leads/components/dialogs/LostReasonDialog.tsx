'use client'

import React, { useCallback, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

export const LOST_REASONS = [
  'Price too high',
  'Chose a competitor',
  'No budget',
  'Not interested',
  'No response',
  'Not a fit',
  'Wrong number',
  'Timing is wrong',
]

interface LostReasonDialogProps {
  open: boolean
  stage: string
  /** "3 leads" or a lead name, for the sentence under the title. */
  subject?: string
  onConfirm: (reason: string) => void
  onCancel: () => void
}

export function LostReasonDialog({ open, stage, subject, onConfirm, onCancel }: LostReasonDialogProps) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [other, setOther] = useState('')
  const reason = chosen === 'Other' ? other.trim() : chosen ?? ''

  const reset = () => { setChosen(null); setOther('') }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { reset(); onCancel() } }}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Why was this lead lost?</DialogTitle>
          <DialogDescription>
            {subject ? `${subject} will move to "${stage}". ` : `Moving to "${stage}". `}
            A reason helps you see what to fix.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2 py-1">
          {[...LOST_REASONS, 'Other'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setChosen(r)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                chosen === r ? 'border-[#D42A2F] bg-[#FE4548]/10 text-[#D42A2F]' : 'border-border bg-card text-text-secondary hover:bg-muted'
              )}
            >
              {r}
            </button>
          ))}
        </div>
        {chosen === 'Other' && (
          <Textarea autoFocus value={other} onChange={(e) => setOther(e.target.value)} placeholder="Write the reason" maxLength={255} rows={3} />
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => { reset(); onCancel() }}>Cancel</Button>
          <Button variant="brand" disabled={!reason} onClick={() => { const r = reason; reset(); onConfirm(r) }}>
            Mark as lost
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Promise-based: `const reason = await ask('Deal Lost', 'Priya')` resolves with the chosen reason,
 * or null when cancelled. Render `dialog` once in the component that uses it.
 */
export function useLostReason() {
  const [state, setState] = useState<{ stage: string; subject?: string } | null>(null)
  const resolver = useRef<((reason: string | null) => void) | null>(null)

  const ask = useCallback((stage: string, subject?: string) => new Promise<string | null>((resolve) => {
    resolver.current = resolve
    setState({ stage, subject })
  }), [])

  const settle = (reason: string | null) => {
    resolver.current?.(reason)
    resolver.current = null
    setState(null)
  }

  const dialog = (
    <LostReasonDialog
      open={!!state}
      stage={state?.stage ?? ''}
      subject={state?.subject}
      onConfirm={(r) => settle(r)}
      onCancel={() => settle(null)}
    />
  )

  return { ask, dialog }
}
