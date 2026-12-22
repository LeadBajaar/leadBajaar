'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { updateLead } from '@/lib/api'
import { getAgentColor } from '@/utils/agentColors'
import { sourceConfig, temperatureConfig } from '../../types'
import type { Lead } from '../../types'

const UNASSIGNED = 'unassigned'

interface Draft {
  name: string; phone: string; email: string; company: string; city: string; profession: string
  source: string; status: string; agent: string
  deal_value: string; paid_amount: string; expected_close: string
}

const toDraft = (l: Lead): Draft => ({
  name: l.name ?? '', phone: l.phone ?? '', email: l.email ?? '', company: l.company ?? '',
  city: l.city ?? '', profession: l.profession ?? '',
  source: l.source ?? '', status: l.status ?? '',
  agent: l.agent?.id ? String(l.agent.id) : l.user_id ? String(l.user_id) : UNASSIGNED,
  deal_value: l.deal_value ? String(l.deal_value) : '', paid_amount: l.paid_amount ? String(l.paid_amount) : '',
  expected_close: l.expected_close ? String(l.expected_close).slice(0, 10) : '',
})

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{label}</Label>
      {children}
    </div>
  )
}

function Section({ title, cols = 'sm:grid-cols-2', children }: { title: string; cols?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
      <h4 className="text-xs font-bold text-foreground">{title}</h4>
      <div className={cn('grid grid-cols-1 gap-3', cols)}>{children}</div>
    </section>
  )
}

const inputCls = 'h-9 text-sm'

/** The lead's own fields, edited in place. Saves only what changed. */
export function LeadDetailsForm({ lead, teamMembers, onSaved }: { lead: Lead; teamMembers: any[]; onSaved: () => Promise<void> }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(lead))
  const [saving, setSaving] = useState(false)
  const base = useMemo(() => toDraft(lead), [lead])

  // Reset when the saved lead changes (after a save, or when another lead opens).
  useEffect(() => { setDraft(base) }, [base])

  const set = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }))
  const ev = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => set(k)(e.target.value)
  const dirty = (Object.keys(draft) as (keyof Draft)[]).some((k) => draft[k] !== base[k])

  const members = useMemo(
    () => (teamMembers || []).filter((m) => !m.status || String(m.status).toLowerCase() === 'active'),
    [teamMembers],
  )
  const sources = useMemo(() => {
    const keys = Object.keys(sourceConfig)
    return draft.source && !keys.includes(draft.source) ? [draft.source, ...keys] : keys
  }, [draft.source])

  const balance = (Number(draft.deal_value) || 0) - (Number(draft.paid_amount) || 0)

  const save = async () => {
    if (!draft.name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const payload: Record<string, unknown> = {}
      const num = (v: string) => (v === '' ? 0 : Number(v))
      const changed = (k: keyof Draft) => draft[k] !== base[k]
      for (const k of ['name', 'phone', 'email', 'company', 'city', 'profession', 'source', 'status'] as const) {
        if (changed(k)) payload[k] = draft[k].trim()
      }
      if (changed('deal_value')) payload.deal_value = num(draft.deal_value)
      if (changed('paid_amount')) payload.paid_amount = num(draft.paid_amount)
      if (changed('expected_close')) payload.expected_close = draft.expected_close || null
      if (changed('agent')) payload.user_id = draft.agent === UNASSIGNED ? null : Number(draft.agent)
      await updateLead(lead.id, payload as any)
      toast.success('Lead updated')
      await onSaved()
    } catch (e: any) {
      const errors = e?.response?.data?.errors
      toast.error((errors && Object.values(errors).flat()[0] as string) || e?.response?.data?.message || 'Failed to update the lead')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wide text-text-secondary">Lead details</h3>
        {dirty && <span className="text-[11px] font-medium text-warning">Unsaved changes</span>}
      </div>

      <Section title="Basic details">
        <Field label="Name"><Input value={draft.name} onChange={ev('name')} className={inputCls} /></Field>
        <Field label="Company"><Input value={draft.company} onChange={ev('company')} className={inputCls} /></Field>
        <Field label="Profession"><Input value={draft.profession} onChange={ev('profession')} className={inputCls} /></Field>
        <Field label="Source">
          <Select value={draft.source} onValueChange={set('source')}>
            <SelectTrigger className={inputCls}><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {sources.map((s) => <SelectItem key={s} value={s} className="text-sm">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Temperature">
          <Select value={draft.status} onValueChange={set('status')}>
            <SelectTrigger className={inputCls}><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {Object.keys(temperatureConfig).map((t) => <SelectItem key={t} value={t} className="text-sm">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </Section>

      <Section title="Contact info">
        <Field label="Phone"><Input value={draft.phone} onChange={ev('phone')} inputMode="tel" className={inputCls} /></Field>
        <Field label="Email"><Input value={draft.email} onChange={ev('email')} type="email" className={inputCls} /></Field>
      </Section>

      <Section title="Address">
        <Field label="City"><Input value={draft.city} onChange={ev('city')} className={inputCls} /></Field>
      </Section>

      <Section title="Assignment">
        <Field label="Assigned agent">
          <Select value={draft.agent} onValueChange={set('agent')}>
            <SelectTrigger className={inputCls}><SelectValue placeholder="Unassigned" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED} className="text-sm">Unassigned</SelectItem>
              {draft.agent !== UNASSIGNED && !members.some((m) => String(m.id) === draft.agent) && lead.agent && (
                <SelectItem value={draft.agent} className="text-sm">{lead.agent.name}</SelectItem>
              )}
              {members.map((m) => (
                <SelectItem key={m.id} value={String(m.id)} className="text-sm">
                  <span className="flex items-center gap-2">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white" style={{ backgroundColor: getAgentColor(m.id).bg }}>
                      {String(m.name || 'A').charAt(0).toUpperCase()}
                    </span>
                    {m.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </Section>

      <Section title="Deal & payment" cols="sm:grid-cols-3">
        <Field label="Deal value (₹)"><Input value={draft.deal_value} onChange={ev('deal_value')} type="number" min={0} placeholder="0" className={inputCls} /></Field>
        <Field label="Paid (₹)"><Input value={draft.paid_amount} onChange={ev('paid_amount')} type="number" min={0} placeholder="0" className={inputCls} /></Field>
        <Field label="Expected close"><Input value={draft.expected_close} onChange={ev('expected_close')} type="date" className={inputCls} /></Field>
      </Section>
      {(Number(draft.deal_value) > 0 || Number(draft.paid_amount) > 0) && (
        <p className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-xs">
          <span className="font-semibold uppercase tracking-wide text-text-secondary">Balance due</span>
          <span className={cn('text-sm font-bold', balance > 0 ? 'text-destructive' : 'text-success')}>₹{balance.toLocaleString('en-IN')}</span>
        </p>
      )}

      {dirty && (
        <div className="sticky bottom-0 -mx-4 -mb-4 flex justify-end gap-2 rounded-b-xl border-t border-border bg-card/95 px-4 py-3 backdrop-blur">
          <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => setDraft(base)} className="h-8 w-auto rounded-lg px-3 text-xs">Discard</Button>
          <Button type="button" size="sm" variant="brand" disabled={saving} onClick={save} className="h-8 w-auto gap-1.5 rounded-lg px-4 text-xs">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Save changes
          </Button>
        </div>
      )}
    </div>
  )
}
