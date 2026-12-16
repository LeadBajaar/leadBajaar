'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button, Panel, Toggle } from '@/components/ds'
import { Input } from '@/components/ui/input'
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

const TEXTAREA = 'w-full resize-none rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-brand'

/** Rules for when the WhatsApp AI may reply on this number, and whether it sends or only drafts. Applies to every chat. */
export function AiControls() {
  const [form, setForm] = useState<Form | null>(null)
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f))

  useEffect(() => {
    evolutionApi.getAiSettings().then((res) => {
      const ai = res?.data?.ai ?? {}
      const h = ai.business_hours ?? {}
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
  }, [])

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
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to save the AI settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Panel title="AI replies">
      {!form ? (
        <div className="flex justify-center p-8"><Loader2 className="h-5 w-5 animate-spin text-text-secondary" aria-hidden="true" /></div>
      ) : (
        <div className="space-y-5 p-4">
          <div>
            <Toggle label="Let the AI answer messages on this number" checked={form.enabled} onCheckedChange={(v) => set('enabled', v)} />
            <p className="mt-1 text-sm text-text-secondary">These rules apply to every chat. Chatbot flows you build are not affected.</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">How it replies</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {([['auto', 'Send automatically', 'The AI answers on its own.'], ['draft', 'Draft for approval', 'The AI writes it and you send it from the chat with one tap.']] as const).map(([v, t, d]) => (
                <button key={v} type="button" onClick={() => set('mode', v)} aria-pressed={form.mode === v}
                  className={cn('rounded-xl border p-3 text-left transition-colors', form.mode === v ? 'border-brand bg-brand/5' : 'border-border hover:border-brand/40')}>
                  <p className="text-sm font-semibold text-foreground">{t}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">{d}</p>
                </button>
              ))}
            </div>
          </div>

          <Toggle label="Ignore WhatsApp groups" checked={form.exclude_groups} onCheckedChange={(v) => set('exclude_groups', v)} />

          <div>
            <p className="text-sm font-semibold text-foreground">Chats the AI never answers</p>
            <p className="mt-0.5 text-xs text-text-secondary">Phone numbers, one per line. Family, suppliers, your own team.</p>
            <textarea value={form.excluded} onChange={(e) => set('excluded', e.target.value)} rows={3} placeholder="919876543210" className={cn(TEXTAREA, 'mt-2')} />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Replies per chat per day</p>
              <p className="text-xs text-text-secondary">The AI stops after this many in 24 hours. 0 means no limit.</p>
            </div>
            <Input type="number" min={0} max={500} value={form.max_replies_per_day} onChange={(e) => set('max_replies_per_day', Number(e.target.value))} className="h-9 w-20 text-center" />
          </div>

          <div>
            <Toggle label="Only reply during business hours" checked={form.hours_enabled} onCheckedChange={(v) => set('hours_enabled', v)} />
            {form.hours_enabled && (
              <div className="mt-3 space-y-3 rounded-xl bg-muted/50 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Input type="time" value={form.start} onChange={(e) => set('start', e.target.value)} className="h-9 w-28" aria-label="Opens" />
                  <span className="text-xs text-text-secondary">to</span>
                  <Input type="time" value={form.end} onChange={(e) => set('end', e.target.value)} className="h-9 w-28" aria-label="Closes" />
                  <Input value={form.timezone} onChange={(e) => set('timezone', e.target.value)} className="h-9 min-w-0 flex-1" aria-label="Time zone" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.map((d, i) => {
                    const n = i + 1
                    const on = form.days.includes(n)
                    return (
                      <button key={d} type="button" aria-pressed={on} onClick={() => set('days', on ? form.days.filter((x) => x !== n) : [...form.days, n].sort())}
                        className={cn('rounded-full border px-3 py-1 text-xs font-semibold', on ? 'border-brand bg-brand text-white' : 'border-border text-text-secondary')}>{d}</button>
                    )
                  })}
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Away message (optional)</p>
                  <textarea value={form.after_hours_message} onChange={(e) => set('after_hours_message', e.target.value)} rows={2}
                    placeholder="Thanks for writing! We're closed now and will reply at 9 AM." className={cn(TEXTAREA, 'mt-1')} />
                  <p className="mt-0.5 text-[11px] text-text-tertiary">Sent at most once every 12 hours per chat.</p>
                </div>
              </div>
            )}
          </div>

          <Button onClick={save} loading={saving}>Save AI settings</Button>
        </div>
      )}
    </Panel>
  )
}
