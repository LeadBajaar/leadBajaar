'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { evolutionApi } from '@/lib/api'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

interface Form {
  enabled: boolean
  mode: 'auto' | 'draft'
  exclude_groups: boolean
  excluded: string
  max_replies_per_day: number
  hours_enabled: boolean
  start: string
  end: string
  days: number[]
  timezone: string
  after_hours_message: string
}

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-text-secondary">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

/** The rules for when the WhatsApp AI may reply, and whether it sends or only drafts. */
export function AiControlsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [form, setForm] = useState<Form | null>(null)
  const [hasAccount, setHasAccount] = useState(true)
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f))

  useEffect(() => {
    if (!open) return
    evolutionApi.getAiSettings().then((res) => {
      const d = res?.data ?? {}
      const ai = d.ai ?? {}
      const h = ai.business_hours ?? {}
      setHasAccount(d.has_account !== false)
      setForm({
        enabled: !!ai.enabled,
        mode: ai.mode === 'draft' ? 'draft' : 'auto',
        exclude_groups: ai.exclude_groups !== false,
        excluded: (ai.excluded_chats ?? []).join('\n'),
        max_replies_per_day: Number(ai.max_replies_per_day ?? 0),
        hours_enabled: !!h.enabled,
        start: h.start ?? '09:00',
        end: h.end ?? '19:00',
        days: h.days ?? [1, 2, 3, 4, 5, 6],
        timezone: h.timezone ?? 'Asia/Kolkata',
        after_hours_message: ai.after_hours_message ?? '',
      })
    }).catch(() => toast.error('Could not load the AI settings'))
  }, [open])

  const save = async () => {
    if (!form) return
    setSaving(true)
    try {
      await evolutionApi.updateAiSettings({
        enabled: form.enabled,
        mode: form.mode,
        exclude_groups: form.exclude_groups,
        excluded_chats: form.excluded.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
        max_replies_per_day: Math.max(0, Math.floor(form.max_replies_per_day || 0)),
        business_hours: { enabled: form.hours_enabled, timezone: form.timezone, start: form.start, end: form.end, days: form.days },
        after_hours_message: form.after_hours_message.trim() || null,
      })
      toast.success('AI settings saved')
      onOpenChange(false)
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to save the AI settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>WhatsApp AI controls</DialogTitle>
          <DialogDescription>Choose when the AI may reply on your connected WhatsApp number, and whether it sends or only drafts.</DialogDescription>
        </DialogHeader>

        {!form ? (
          <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-text-secondary" /></div>
        ) : !hasAccount ? (
          <p className="py-6 text-sm text-text-secondary">Connect your WhatsApp number under Integrations first.</p>
        ) : (
          <div className="divide-y divide-border">
            <Row title="AI replies" hint="Turn the AI assistant on for this number.">
              <Switch checked={form.enabled} onCheckedChange={(v) => set('enabled', v)} />
            </Row>

            <div className="py-3">
              <p className="text-sm font-semibold">How it replies</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([['auto', 'Send automatically', 'The AI answers on its own.'], ['draft', 'Draft for approval', 'The AI writes it, you send it with one tap.']] as const).map(([v, t, d]) => (
                  <button key={v} type="button" onClick={() => set('mode', v)}
                    className={cn('rounded-xl border p-3 text-left transition-colors', form.mode === v ? 'border-brand bg-brand/5' : 'border-border hover:border-brand/40')}>
                    <p className="text-[13px] font-semibold">{t}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{d}</p>
                  </button>
                ))}
              </div>
            </div>

            <Row title="Ignore groups" hint="Never reply inside WhatsApp groups.">
              <Switch checked={form.exclude_groups} onCheckedChange={(v) => set('exclude_groups', v)} />
            </Row>

            <div className="py-3">
              <p className="text-sm font-semibold">Chats the AI never answers</p>
              <p className="mt-0.5 text-xs text-text-secondary">Phone numbers, one per line. Family, suppliers, your own team.</p>
              <textarea value={form.excluded} onChange={(e) => set('excluded', e.target.value)} rows={3} placeholder="919876543210"
                className="mt-2 w-full resize-none rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-brand" />
            </div>

            <Row title="Replies per chat per day" hint="Stops the AI after this many in 24 hours. 0 means no limit.">
              <Input type="number" min={0} max={500} value={form.max_replies_per_day} onChange={(e) => set('max_replies_per_day', Number(e.target.value))} className="h-9 w-20 text-center" />
            </Row>

            <div className="py-3">
              <Row title="Business hours" hint="Outside these hours the AI stays quiet.">
                <Switch checked={form.hours_enabled} onCheckedChange={(v) => set('hours_enabled', v)} />
              </Row>
              {form.hours_enabled && (
                <div className="space-y-3 rounded-xl bg-muted/50 p-3">
                  <div className="flex items-center gap-2">
                    <Input type="time" value={form.start} onChange={(e) => set('start', e.target.value)} className="h-9 w-28" />
                    <span className="text-xs text-text-secondary">to</span>
                    <Input type="time" value={form.end} onChange={(e) => set('end', e.target.value)} className="h-9 w-28" />
                    <Input value={form.timezone} onChange={(e) => set('timezone', e.target.value)} className="h-9 min-w-0 flex-1" aria-label="Time zone" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS.map((d, i) => {
                      const n = i + 1
                      const on = form.days.includes(n)
                      return (
                        <button key={d} type="button" onClick={() => set('days', on ? form.days.filter((x) => x !== n) : [...form.days, n].sort())}
                          className={cn('rounded-full border px-3 py-1 text-xs font-semibold', on ? 'border-brand bg-brand text-white' : 'border-border text-text-secondary')}>{d}</button>
                      )
                    })}
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Away message (optional)</p>
                    <textarea value={form.after_hours_message} onChange={(e) => set('after_hours_message', e.target.value)} rows={2}
                      placeholder="Thanks for writing! We're closed now and will reply at 9 AM."
                      className="mt-1 w-full resize-none rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-brand" />
                    <p className="mt-0.5 text-[11px] text-text-tertiary">Sent at most once every 12 hours per chat.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {form && hasAccount && (
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="subtle" onClick={() => onOpenChange(false)} className="h-9 w-auto rounded-lg px-4 text-sm">Cancel</Button>
            <Button variant="brand" onClick={save} disabled={saving} className="h-9 w-auto rounded-lg px-4 text-sm">{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
