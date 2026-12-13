'use client'

/* How a meeting turned out. Marking it can start a workflow that messages the lead. */
import { useState } from 'react'
import { Button } from '@/components/ds'
import { isOutcome, statusOf } from './meetings'

export function Attendance({ status, onMark }: {
  status: string
  onMark: (status: 'completed' | 'no_show' | 'confirmed') => Promise<void>
}) {
  const [saving, setSaving] = useState<string | null>(null)

  const mark = async (next: 'completed' | 'no_show' | 'confirmed') => {
    setSaving(next)
    try {
      await onMark(next)
    } finally {
      setSaving(null)
    }
  }
  const button = (next: 'completed' | 'no_show' | 'confirmed', label: string) => (
    <Button variant="outline" size="sm" onClick={() => mark(next)} loading={saving === next} disabled={!!saving}>{label}</Button>
  )

  return (
    <div className="space-y-2">
      {isOutcome(status) ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto text-sm text-foreground">Marked as {statusOf(status).label.toLowerCase()}.</p>
          {button('confirmed', 'Undo')}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {button('completed', 'Completed')}
          {button('no_show', 'No-show')}
        </div>
      )}
      <p className="text-xs text-text-secondary">
        {isOutcome(status)
          ? 'Undo sets it back to Confirmed and stops messages still waiting. It cannot recall a message already sent.'
          : 'Your workflows may message the lead when you mark this. A sent message cannot be recalled.'}
      </p>
    </div>
  )
}
