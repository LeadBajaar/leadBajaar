'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Check, ChevronDown, ExternalLink, Mail, MessageCircle, Pencil, Phone, Plus, Trash2, Trophy, XCircle, Link2,
} from 'lucide-react'
import { WhatsAppIcon } from '@/components/ds'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { UnderlineTabs } from '@/components/ui/underline-tabs'
import { TemperatureBadge } from '@/components/ui/temperature-badge'
import { cn } from '@/lib/utils'
import { toTelHref, toWhatsAppPhone } from '@/lib/phone'
import { getLead, getStages, updateLeadStage, createStage } from '@/lib/api'
import { createDeal, updateDeal, deleteDeal } from '@/lib/api/deals.api'
import type { Stage } from '@/lib/api/types/stages.types'
import type { Lead } from '../../types'
import { useLeadDetail } from '../../[id]/useLeadDetail'
import { ActivityCard, NotesCard, TagsCard, TasksCard } from './LeadPanels'
import { useLostReason } from '../dialogs/LostReasonDialog'

type Tab = 'overview' | 'deals' | 'activity' | 'notes' | 'tasks'

const money = (v: number | string | null | undefined) => `₹${Number(v || 0).toLocaleString('en-IN')}`
const when = (d?: string | null, f = 'dd MMM yyyy') => { try { return d ? format(new Date(d), f) : '—' } catch { return '—' } }

const STANDARD_FLOW = ['Lead', 'Contacted', 'Qualified', 'Appointment Booked', 'Appointment Completed', 'Proposal / Negotiation']
const norm = (n: string) => n.toLowerCase().replace(/\s+/g, ' ').trim()
const LEGACY_WON = ['deal closed', 'closed won', 'deal won', 'won']
const LEGACY_LOST = ['deal lost', 'lost', 'closed lost', 'disqualified']

interface Props {
  leadId: number | null
  onClose: () => void
  /** Called after anything that changes the lead so the list can refresh. */
  onChanged: () => void
  onEdit?: (lead: Lead) => void
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-muted/40 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary">{label}</p>
      <p className="mt-0.5 truncate text-[13px] font-semibold text-foreground">{value}</p>
    </div>
  )
}

export function LeadDetailDrawer({ leadId, onClose, onChanged, onEdit }: Props) {
  const router = useRouter()
  const open = leadId !== null
  const [lead, setLead] = useState<Lead | null>(null)
  const [stages, setStages] = useState<Stage[]>([])
  const [tab, setTab] = useState<Tab>('overview')
  const [moving, setMoving] = useState(false)
  const [creating, setCreating] = useState<{ label: string; type: 'open' | 'won' | 'lost' } | null>(null)
  const api = useLeadDetail(leadId)
  const detail = api.detail
  const deals = detail?.deals ?? []
  const bookings = detail?.bookings ?? []
  const payments = detail?.payments ?? []
  const history = detail?.stage_history ?? []
  const notes = detail?.notes ?? []
  const tasks = detail?.tasks ?? []
  const { ask, dialog } = useLostReason()

  const reload = useCallback(async () => {
    if (!leadId) return
    try { setLead(await getLead(leadId)) } catch { toast.error('Failed to load lead') }
  }, [leadId])

  useEffect(() => {
    setLead(null)
    setTab('overview')
    if (leadId) reload()
  }, [leadId, reload])

  useEffect(() => {
    if (!open || stages.length) return
    getStages().then((l) => setStages([...l].sort((a, b) => a.order - b.order))).catch(() => {})
  }, [open, stages.length])

  const typeOf = useCallback((name: string): 'open' | 'won' | 'lost' => {
    const s = stages.find((x) => x.name === name)
    if (s?.type && s.type !== 'open') return s.type
    const n = name.toLowerCase()
    if (LEGACY_WON.includes(n)) return 'won'
    if (LEGACY_LOST.includes(n)) return 'lost'
    return s?.type ?? 'open'
  }, [stages])

  const currentType = lead ? typeOf(lead.stage) : 'open'
  /** The standard sales flow, always shown in full. A step the company hasn't created yet has no `stage`. */
  const { flow, wonStages, lostStages, moreStages } = useMemo(() => {
    const flow = STANDARD_FLOW.map((label) => ({ label, stage: stages.find((s) => norm(s.name) === norm(label) && typeOf(s.name) === 'open') }))
    const used = new Set(flow.flatMap((f) => (f.stage ? [f.stage.name] : [])))
    const won = stages.filter((s) => typeOf(s.name) === 'won')
    const lost = stages.filter((s) => typeOf(s.name) === 'lost')
    return { flow, wonStages: won, lostStages: lost, moreStages: stages.filter((s) => !used.has(s.name)) }
  }, [stages, typeOf])
  const currentFlowIdx = flow.findIndex((f) => f.stage?.name === lead?.stage)
  const onFlow = currentFlowIdx >= 0
  const offFlow = !!lead && !onFlow && currentType === 'open'

  const moveTo = async (stage: string) => {
    if (!lead || stage === lead.stage || moving) return
    let lost_reason: string | undefined
    let deal_value: number | undefined
    if (typeOf(stage) === 'lost') {
      const reason = await ask(stage, lead.name)
      if (!reason) return
      lost_reason = reason
    } else if (typeOf(stage) === 'won' && !Number(lead.deal_value)) {
      const v = window.prompt('Deal value (₹) for this win?', '')
      if (v === null) return
      const n = Number(v.replace(/[^\d.]/g, ''))
      if (n > 0) deal_value = n
    }
    setMoving(true)
    try {
      await updateLeadStage(lead.id, stage, deal_value, lost_reason)
      toast.success(`Moved to ${stage}`)
      await Promise.all([reload(), api.refresh()])
      onChanged()
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to change stage')
    } finally {
      setMoving(false)
    }
  }

  const createMissing = async () => {
    if (!creating) return
    const { label: name, type } = creating
    setCreating(null)
    try {
      await createStage({ name, type, color: type === 'won' ? 'green' : type === 'lost' ? 'red' : 'blue', icon: 'User', order: stages.length + 1 })
      setStages([...(await getStages())].sort((a, b) => a.order - b.order))
      toast.success(`Created the "${name}" stage`)
      onChanged()
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to create the stage')
    }
  }

  const touch = (type: 'call' | 'whatsapp' | 'email') => api.logTouch(type)
  const refreshAll = async () => { await Promise.all([reload(), api.refresh()]); onChanged() }

  const tabs = [
    { value: 'overview' as const, label: 'Overview' },
    { value: 'deals' as const, label: 'Deals', count: deals.length },
    { value: 'activity' as const, label: 'Activity' },
    { value: 'notes' as const, label: 'Notes', count: notes.length },
    { value: 'tasks' as const, label: 'Tasks', count: tasks.filter((t) => !t.completed_at).length },
  ]

  return (
    <>
      <Sheet open={open} onOpenChange={(o) => { if (!o) onClose() }}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[640px]">
          <SheetHeader className="shrink-0 space-y-3 border-b border-border px-5 py-4 text-left">
            {!lead ? (
              <>
                <SheetTitle className="sr-only">Lead details</SheetTitle>
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 pr-8">
                  <div className="min-w-0">
                    <SheetTitle className="flex items-center gap-2 truncate font-heading text-lg font-bold">
                      <span className="truncate">{lead.name}</span>
                      {lead.status && <TemperatureBadge status={lead.status} size="sm" />}
                    </SheetTitle>
                    <SheetDescription className="truncate text-xs">
                      {[lead.company, lead.profession, lead.city].filter(Boolean).join(' · ') || lead.email || lead.phone || 'Lead'}
                    </SheetDescription>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {lead.phone && (
                    <>
                      <Button size="sm" variant="subtle" className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs"
                        onClick={() => { touch('whatsapp'); window.open(`https://wa.me/${toWhatsAppPhone(lead.phone)}`, '_blank') }}>
                        <WhatsAppIcon className="h-3.5 w-3.5" />WhatsApp
                      </Button>
                      <Button size="sm" variant="subtle" asChild className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs">
                        <a href={toTelHref(lead.phone)} onClick={() => touch('call')}><Phone className="h-3.5 w-3.5" />Call</a>
                      </Button>
                    </>
                  )}
                  {lead.email && (
                    <Button size="sm" variant="subtle" asChild className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs">
                      <a href={`mailto:${lead.email}`} onClick={() => touch('email')}><Mail className="h-3.5 w-3.5" />Email</a>
                    </Button>
                  )}
                  {onEdit && (
                    <Button size="sm" variant="subtle" className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs" onClick={() => onEdit(lead)}>
                      <Pencil className="h-3.5 w-3.5" />Edit
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="ml-auto h-8 w-auto gap-1.5 rounded-lg px-3 text-xs"
                    onClick={() => router.push(`/leads/${lead.id}`)}>
                    <ExternalLink className="h-3.5 w-3.5" />Full page
                  </Button>
                </div>
              </>
            )}
          </SheetHeader>

          <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {!lead ? (
              <Skeleton className="h-40 w-full rounded-xl" />
            ) : (
              <>
                {/* Pipeline */}
                <section aria-label="Pipeline" className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-text-secondary">Pipeline</h3>
                    <span className="text-[11px] text-text-tertiary">Click a step to move this lead</span>
                  </div>

                  <ol className="flex items-start">
                    {flow.map((f, i) => {
                      const missing = !f.stage
                      const isCurrent = f.stage?.name === lead.stage
                      const done = onFlow && currentFlowIdx > i && !missing
                      return (
                        <li key={f.label} className="relative flex min-w-0 flex-1 flex-col items-center">
                          {i > 0 && (
                            <span aria-hidden style={{ right: 'calc(50% + 17px)', width: 'calc(100% - 34px)' }} className={cn('absolute top-[13px] h-0.5 -translate-y-1/2 rounded-full', onFlow && currentFlowIdx >= i ? 'bg-brand' : 'bg-border')} />
                          )}
                          <button
                            type="button"
                            disabled={moving}
                            onClick={() => (f.stage ? moveTo(f.stage.name) : setCreating({ label: f.label, type: 'open' }))}
                            title={missing ? `Create the "${f.label}" stage` : undefined}
                            aria-current={isCurrent ? 'step' : undefined}
                            className="group relative z-10 flex w-full flex-col items-center gap-1.5 crm-focus-ring disabled:opacity-60"
                          >
                            <span className={cn(
                              'flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 text-[11px] font-bold transition-all',
                              isCurrent && 'border-brand bg-brand text-white shadow-[0_0_0_4px_rgba(254,69,72,0.15)]',
                              done && 'border-brand bg-brand/10 text-brand',
                              !isCurrent && !done && !missing && 'border-border bg-card text-text-tertiary group-hover:border-brand/50',
                              missing && 'border-dashed border-border bg-card text-text-tertiary group-hover:border-brand/50',
                            )}>
                              {done ? <Check className="h-3.5 w-3.5" /> : missing ? <Plus className="h-3 w-3" /> : i + 1}
                            </span>
                            <span className={cn(
                              'px-0.5 text-center text-[11px] leading-tight',
                              isCurrent ? 'font-bold text-foreground' : 'font-medium text-text-secondary group-hover:text-foreground',
                              missing && 'italic text-text-tertiary',
                            )}>{f.label}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ol>

                  {offFlow && (
                    <p className="mt-3 rounded-lg bg-muted px-3 py-1.5 text-xs text-text-secondary">
                      Currently in <span className="font-semibold text-foreground">{lead.stage}</span>
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    {(
                      <Button type="button" size="sm" variant="subtle" disabled={moving} onClick={() => (wonStages[0] ? moveTo(wonStages[0].name) : setCreating({ label: 'Deal Won', type: 'won' }))}
                        className={cn('h-8 w-auto gap-1.5 rounded-lg px-3 text-xs font-semibold',
                          currentType === 'won' ? 'bg-success text-white hover:bg-success' : 'text-success')}>
                        <Trophy className="h-3.5 w-3.5" />{currentType === 'won' ? 'Won' : 'Mark as won'}
                      </Button>
                    )}
                    {(
                      <Button type="button" size="sm" variant="subtle" disabled={moving} onClick={() => (lostStages[0] ? moveTo(lostStages[0].name) : setCreating({ label: 'Deal Lost', type: 'lost' }))}
                        className={cn('h-8 w-auto gap-1.5 rounded-lg px-3 text-xs font-semibold',
                          currentType === 'lost' ? 'bg-destructive text-white hover:bg-destructive' : 'text-destructive')}>
                        <XCircle className="h-3.5 w-3.5" />{currentType === 'lost' ? 'Lost' : 'Mark as lost'}
                      </Button>
                    )}
                    {moreStages.length > 0 && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button type="button" size="sm" variant="ghost" disabled={moving} className="ml-auto h-8 w-auto gap-1 rounded-lg px-3 text-xs">
                            More stages <ChevronDown className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto rounded-xl">
                          {moreStages.map((s) => (
                            <DropdownMenuItem key={s.id ?? s.name} className="cursor-pointer text-xs" onClick={() => moveTo(s.name)}>
                              {s.name}{s.name === lead.stage && <Check className="ml-auto h-3.5 w-3.5 text-brand" />}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  {currentType === 'won' && (
                    <p className="mt-3 rounded-lg bg-success/10 px-3 py-2 text-xs font-medium text-success">
                      {lead.stage}{lead.deal_value ? ` — ${money(lead.deal_value)}` : ''}{(lead as any).closed_at ? ` on ${when((lead as any).closed_at)}` : ''}
                    </p>
                  )}
                  {currentType === 'lost' && (
                    <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                      {lead.stage}{(lead as any).lost_reason ? ` — ${(lead as any).lost_reason}` : ''}{(lead as any).lost_at ? ` on ${when((lead as any).lost_at)}` : ''}
                    </p>
                  )}
                </section>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Fact label="Deal value" value={money(lead.deal_value)} />
                  <Fact label="Paid" value={money(lead.paid_amount)} />
                  <Fact label="Expected close" value={when(lead.expected_close)} />
                  <Fact label="Owner" value={lead.agent?.name ?? 'Unassigned'} />
                  <Fact label="Source" value={lead.source || '—'} />
                  <Fact label="Last contact" value={when(lead.last_contact)} />
                </div>

                <UnderlineTabs tabs={tabs} value={tab} onChange={setTab} />

                {tab === 'overview' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border bg-card p-3.5 text-[13px]">
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">Contact</h3>
                      <dl className="grid grid-cols-[90px_1fr] gap-y-1.5">
                        <dt className="text-text-tertiary">Phone</dt><dd className="truncate font-medium">{lead.phone || '—'}</dd>
                        <dt className="text-text-tertiary">Email</dt><dd className="truncate font-medium">{lead.email || '—'}</dd>
                        <dt className="text-text-tertiary">Company</dt><dd className="truncate font-medium">{lead.company || '—'}</dd>
                        <dt className="text-text-tertiary">City</dt><dd className="truncate font-medium">{lead.city || '—'}</dd>
                        <dt className="text-text-tertiary">Created</dt><dd className="font-medium">{when(lead.created_at)}</dd>
                      </dl>
                    </div>

                    <TagsCard tags={detail?.tags ?? []} onAdd={api.addTag} onRemove={api.removeTag} />

                    {bookings.length > 0 && (
                      <div className="rounded-xl border border-border bg-card p-3.5">
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">Meetings</h3>
                        <ul className="space-y-1.5">
                          {bookings.map((b) => (
                            <li key={b.id} className="flex items-center justify-between gap-2 text-[13px]">
                              <span className="font-medium">{when(b.start_time, 'dd MMM, h:mm a')}</span>
                              <span className="flex items-center gap-2 text-xs text-text-secondary">
                                {b.outcome ?? b.status}
                                {b.meeting_link && <a href={b.meeting_link} target="_blank" rel="noreferrer" className="text-brand"><Link2 className="h-3.5 w-3.5" /></a>}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {payments.length > 0 && (
                      <div className="rounded-xl border border-border bg-card p-3.5">
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">Payments</h3>
                        <ul className="space-y-1.5">
                          {payments.map((p) => (
                            <li key={p.id} className="flex justify-between text-[13px]">
                              <span>{when(p.payment_date)} · {p.payment_method ?? '—'}</span>
                              <span className="font-semibold">{money(p.amount)} <span className="text-xs font-normal text-text-secondary">{p.status}</span></span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="rounded-xl border border-border bg-card p-3.5">
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">Stage history</h3>
                      {history.length ? (
                        <ol className="space-y-2.5 border-l border-border pl-3.5">
                          {history.map((h) => (
                            <li key={h.id} className="relative text-[13px]">
                              <span className="absolute -left-[19px] top-1.5 h-2 w-2 rounded-full bg-brand" />
                              <p className="font-semibold">{h.from ? `${h.from} → ${h.to}` : `Entered ${h.to}`}</p>
                              <p className="text-xs text-text-secondary">
                                {when(h.created_at, 'dd MMM, h:mm a')} · {h.author ?? h.source}
                                {h.reason ? ` · ${h.reason}` : ''}
                              </p>
                            </li>
                          ))}
                        </ol>
                      ) : <p className="text-xs text-text-secondary">No stage changes recorded yet.</p>}
                    </div>
                  </div>
                )}

                {tab === 'deals' && <DealsTab leadId={lead.id} deals={deals} onChanged={refreshAll} askLost={(s) => ask('Lost', lead.name).then((r) => r)} />}
                {tab === 'activity' && <ActivityCard lead={lead as any} activities={detail?.activities ?? []} />}
                {tab === 'notes' && <NotesCard full lead={lead as any} notes={detail?.notes ?? []} onAdd={api.addNote} onRemove={api.removeNote} />}
                {tab === 'tasks' && <TasksCard tasks={detail?.tasks ?? []} onAdd={api.addTask} onToggle={api.toggleTask} onRemove={api.removeTask} />}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
      {dialog}
      <AlertDialog open={creating !== null} onOpenChange={(o) => { if (!o) setCreating(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Create the "{creating?.label}" stage?</AlertDialogTitle>
            <AlertDialogDescription>
              Your pipeline doesn't have this standard stage yet. It will be added as {creating?.type === 'open' ? 'an open' : `a ${creating?.type}`} stage, and you can rename or reorder it any time in Manage stages.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not now</AlertDialogCancel>
            <AlertDialogAction onClick={createMissing}>Create stage</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function DealsTab({ leadId, deals, onChanged, askLost }: {
  leadId: number
  deals: NonNullable<ReturnType<typeof useLeadDetail>['detail']>['deals']
  onChanged: () => Promise<void>
  askLost: (s: string) => Promise<string | null>
}) {
  const [title, setTitle] = useState('')
  const [value, setValue] = useState('')
  const [proposal, setProposal] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<unknown>, err: string) => {
    setBusy(true)
    try { await fn(); await onChanged() } catch (e: any) { toast.error(e?.response?.data?.message || err) } finally { setBusy(false) }
  }

  const add = () => {
    if (!title.trim()) return toast.error('Give the deal a title')
    run(async () => {
      await createDeal(leadId, {
        title: title.trim(), value: Number(value) || 0,
        proposal_url: proposal.trim() || null,
        proposal_sent_at: proposal.trim() ? new Date().toISOString() : null,
      })
      setTitle(''); setValue(''); setProposal('')
    }, 'Failed to add deal')
  }

  const lose = async (id: number) => {
    const reason = await askLost('Lost')
    if (reason) run(() => updateDeal(id, { status: 'lost', lost_reason: reason }), 'Failed to update deal')
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-xl border border-border bg-card p-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-text-secondary">New deal</h3>
        <div className="grid grid-cols-[1fr_120px] gap-2">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Deal title (e.g. Growth plan)" className="h-9 text-sm" />
          <Input value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" placeholder="Value ₹" className="h-9 text-sm" />
        </div>
        <Input value={proposal} onChange={(e) => setProposal(e.target.value)} placeholder="Proposal link (optional)" className="h-9 text-sm" />
        <Button variant="brand" size="sm" disabled={busy} onClick={add} className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs">
          <Plus className="h-3.5 w-3.5" />Add deal
        </Button>
      </div>

      {deals.length === 0 && <p className="py-4 text-center text-xs text-text-secondary">No deals yet. Add one when you send a proposal.</p>}
      {deals.map((d) => (
        <div key={d.id} className="rounded-xl border border-border bg-card p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">{d.title}</p>
              <p className="text-xs text-text-secondary">
                {money(d.value)}
                {d.proposal_sent_at ? ` · proposal sent ${when(d.proposal_sent_at)}` : ''}
                {d.expected_close ? ` · close ${when(d.expected_close)}` : ''}
              </p>
              {d.status === 'lost' && d.lost_reason && <p className="mt-0.5 text-xs text-destructive">Lost: {d.lost_reason}</p>}
              {d.proposal_url && (
                <a href={d.proposal_url} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-brand">
                  <Link2 className="h-3 w-3" />Proposal
                </a>
              )}
            </div>
            <span className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize',
              d.status === 'won' && 'bg-success/10 text-success',
              d.status === 'lost' && 'bg-destructive/10 text-destructive',
              d.status === 'open' && 'bg-muted text-text-secondary',
            )}>{d.status}</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {d.status !== 'won' && (
              <Button size="sm" variant="subtle" disabled={busy} className="h-7 w-auto gap-1 rounded-md px-2.5 text-xs"
                onClick={() => run(() => updateDeal(d.id, { status: 'won' }), 'Failed to update deal')}><Trophy className="h-3 w-3" />Won</Button>
            )}
            {d.status !== 'lost' && (
              <Button size="sm" variant="subtle" disabled={busy} className="h-7 w-auto gap-1 rounded-md px-2.5 text-xs"
                onClick={() => lose(d.id)}><XCircle className="h-3 w-3" />Lost</Button>
            )}
            {d.status !== 'open' && (
              <Button size="sm" variant="subtle" disabled={busy} className="h-7 w-auto rounded-md px-2.5 text-xs"
                onClick={() => run(() => updateDeal(d.id, { status: 'open' }), 'Failed to update deal')}>Reopen</Button>
            )}
            <Button size="sm" variant="ghost" disabled={busy} className="ml-auto h-7 w-auto rounded-md px-2 text-destructive"
              onClick={() => run(() => deleteDeal(d.id), 'Failed to delete deal')}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        </div>
      ))}
    </div>
  )
}
