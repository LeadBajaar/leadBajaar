'use client'
import { WhatsAppIcon } from '@/components/ds'

import React from 'react'
import { formatDistanceToNow, format } from 'date-fns'
import {
  Phone, Mail, MapPin, Copy, Check, Building2, Briefcase, Globe, MessageCircle, Pencil, Plus,
  Check as CheckIcon, CalendarDays, Info,
} from 'lucide-react'
import { Panel, toneStyles } from '@/components/ui/panel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TemperatureBadge } from '@/components/ui/temperature-badge'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { toTelHref } from '@/lib/phone'
import { sourceConfig, type Lead } from '../../types'
import { AgentAvatar, FieldLabel, Money } from './LeadDetailParts'

export const leadCode = (id: number) => `LB-${String(id).padStart(5, '0')}`
export const ago = (d?: string) => (d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : '')
export const stamp = (d?: string) => (d ? format(new Date(d), 'd MMM, hh:mm a') : '')

/** Card title row with an optional action on the right. */
export function CardHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
      {children}
    </div>
  )
}

export function CopyButton({ text, field, copied, onCopy }: { text: string; field: string; copied: boolean; onCopy: (t: string, f: string) => void }) {
  return (
    <button
      type="button"
      aria-label={`Copy ${field}`}
      onClick={() => onCopy(text, field)}
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-muted hover:text-foreground crm-focus-ring"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

interface CopyProps { copiedField: string | null; onCopy: (t: string, f: string) => void }

/** Profile header: identity, contact line and money metrics. */
export function LeadSummaryCard({ lead, score, onExpectedClose, copiedField, onCopy }: { lead: Lead; score?: number; onExpectedClose: (d: string | null) => void } & CopyProps) {
  const initials = lead.name?.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('') || 'L'
  const contacts = [
    { icon: Phone, value: lead.phone, field: 'Phone' },
    { icon: Mail, value: lead.email, field: 'Email' },
    { icon: MapPin, value: lead.city, field: '' },
  ].filter((c) => c.value)

  return (
    <Panel className="gap-5 p-5">
      <div className="flex items-start gap-4">
        <div className="crm-gradient-brand flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold">{initials}</div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate font-heading text-xl font-bold tracking-tight text-foreground">{lead.name}</h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-micro font-semibold text-text-secondary">
              #{leadCode(lead.id)}
              <CopyButton text={leadCode(lead.id)} field="Lead ID" copied={copiedField === 'Lead ID'} onCopy={onCopy} />
            </span>
            {lead.status && <TemperatureBadge status={lead.status} size="sm" />}
            {!!lead.is_incomplete && <Badge className={cn('border-none', toneStyles.warning.solid)}>Missing phone</Badge>}
          </div>
          <p className="mt-0.5 text-sm text-text-secondary">
            {[lead.source, ago(lead.created_at)].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>

      {contacts.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground">
          {contacts.map(({ icon: Icon, value, field }) => (
            <span key={value} className="flex min-w-0 items-center gap-1.5">
              <Icon className="h-4 w-4 shrink-0 text-text-tertiary" aria-hidden="true" />
              <span className="truncate">{value}</span>
              {field && <CopyButton text={value as string} field={field} copied={copiedField === field} onCopy={onCopy} />}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
        <div>
          <FieldLabel className="mb-1">Deal value</FieldLabel>
          <span className={cn('inline-block rounded-lg px-2.5 py-0.5', toneStyles.success.soft)}>
            <Money value={lead.deal_value} tone="success" />
          </span>
        </div>
        <div><FieldLabel className="mb-1">Paid amount</FieldLabel><Money value={lead.paid_amount} /></div>
        <div>
          <FieldLabel className="mb-1">Expected close</FieldLabel>
          <label className="relative inline-flex cursor-pointer items-center gap-1.5 font-heading text-base font-bold text-foreground">
            <CalendarDays className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
            {lead.expected_close ? format(new Date(lead.expected_close), 'MMM d, yyyy') : <span className="text-sm font-medium text-link">Set date</span>}
            <input
              type="date"
              data-bare
              aria-label="Expected close date"
              value={lead.expected_close?.slice(0, 10) ?? ''}
              onChange={(e) => onExpectedClose(e.target.value || null)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
        <div>
          <FieldLabel className="mb-1.5">Lead score</FieldLabel>
          <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 font-heading text-lg font-bold tabular-nums', toneStyles.info.soft)}>
                {score ?? '—'}
                <Info className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              </span>
            </TooltipTrigger>
            <TooltipContent className="max-w-[220px] text-micro">
              Out of 100: temperature (up to 40), profile completeness (10 each for phone, email, company, city), deal value set (10) and contacted (10).
            </TooltipContent>
          </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </Panel>
  )
}

/** Stage stepper: shows a window of 5 stages around the current one. */
export function LeadStatusCard({ stage, stages, onChange, disabled }: { stage: string; stages: string[]; onChange: (s: string) => void; disabled?: boolean }) {
  const list = stages.includes(stage) ? stages : [...stages, stage]
  const current = list.indexOf(stage)
  const start = Math.max(0, Math.min(current - 2, list.length - 5))
  const visible = list.slice(start, start + 5)

  return (
    <Panel className="p-5">
      <CardHead title="Lead status">
        <Select value={stage} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger className="h-7 w-auto gap-1 rounded-lg px-2.5 text-xs font-semibold text-link">Change</SelectTrigger>
          <SelectContent className="rounded-xl">
            {list.map((s) => <SelectItem key={s} value={s} className="cursor-pointer text-xs">{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </CardHead>
      <ol className="flex w-full items-start">
        {visible.map((s, i) => {
          const idx = start + i
          const done = idx < current
          const active = idx === current
          return (
            <li key={s} className="relative flex min-w-0 flex-1 basis-0 flex-col items-center gap-1.5">
              {i > 0 && <span className={cn('absolute right-1/2 top-[11px] h-0.5 w-full', idx <= current ? 'bg-brand' : 'bg-border')} />}
              <span className={cn(
 'relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-card',
                done && 'border-brand bg-primary text-white',
                active && 'border-brand',
                !done && !active && 'border-border'
              )}>
                {done ? <CheckIcon className="h-3.5 w-3.5" /> : active ? <span className="h-2 w-2 rounded-full bg-brand" /> : null}
              </span>
              <span className={cn('w-full truncate px-0.5 text-center text-xs leading-tight', active ? 'font-bold text-brand' : 'text-text-secondary')} title={s}>{s}</span>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

export function AssignedCard({ lead, members, onAssign, disabled }: { lead: Lead; members: { id: number; name: string }[]; onAssign: (id: string) => void; disabled?: boolean }) {
  // The API may omit the agent relation; fall back to the team list.
  const agent = lead.agent ?? members.find((m) => m.id === lead.user_id) ?? null
  return (
    <Panel className="p-5">
      <CardHead title="Assigned to" />
      <Select value={lead.user_id?.toString() || lead.agent?.id?.toString() || 'unassigned'} onValueChange={onAssign} disabled={disabled}>
        <SelectTrigger className="h-10 w-full rounded-lg px-3 text-sm font-medium">
          <div className="flex items-center gap-2 truncate">
            <AgentAvatar agent={agent} />
            <span className="truncate">{agent?.name || 'Unassigned'}</span>
          </div>
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          <SelectItem value="unassigned" className="cursor-pointer rounded-lg text-xs font-medium">
            <div className="flex items-center gap-2"><AgentAvatar /><span>Unassigned</span></div>
          </SelectItem>
          {members.map((m) => (
            <SelectItem key={m.id} value={m.id.toString()} className="cursor-pointer rounded-lg text-xs font-medium">
              <div className="flex items-center gap-2.5"><AgentAvatar agent={m} /><span>{m.name}</span></div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Panel>
  )
}

function ContactLine({ icon: Icon, label, value, children }: { icon: React.ElementType; label: string; value?: string | null; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex w-24 shrink-0 items-center gap-2 text-xs text-text-secondary">
        <Icon className="h-3.5 w-3.5 text-text-tertiary" aria-hidden="true" />
        {label}
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-end gap-1.5 text-sm font-medium text-foreground">
        {children ?? <span className={cn('truncate', !value && 'text-text-tertiary')}>{value || '—'}</span>}
      </span>
    </div>
  )
}

export function ContactCard({ lead, onEdit, copiedField, onCopy, onCall, onWhatsApp }: { lead: Lead; onEdit: () => void; onCall: () => void; onWhatsApp: () => void } & CopyProps) {
  const SourceIcon = (sourceConfig as any)[lead.source]?.icon || Globe
  return (
    <Panel className="p-5">
      <CardHead title="Contact information">
        <Button variant="subtle" size="xs" onClick={onEdit} className="h-7 gap-1 rounded-lg px-2.5 text-xs"><Pencil className="h-3 w-3" />Edit</Button>
      </CardHead>
      <div className="divide-y divide-border">
        <ContactLine icon={Phone} label="Phone" value={lead.phone}>
          <span className={cn('truncate tabular-nums', !lead.phone && 'text-text-tertiary')}>{lead.phone || '—'}</span>
          {lead.phone && (
            <>
              <CopyButton text={lead.phone} field="Phone" copied={copiedField === 'Phone'} onCopy={onCopy} />
              <button type="button" aria-label="Call" onClick={onCall} className="flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary hover:bg-muted hover:text-foreground crm-focus-ring"><Phone className="h-3.5 w-3.5" /></button>
              <button type="button" aria-label="WhatsApp" onClick={onWhatsApp} className="flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary hover:bg-muted hover:text-success crm-focus-ring"><WhatsAppIcon className="h-3.5 w-3.5" /></button>
            </>
          )}
        </ContactLine>
        <ContactLine icon={Mail} label="Email" value={lead.email}>
          <span className={cn('truncate', !lead.email && 'text-text-tertiary')}>{lead.email || '—'}</span>
          {lead.email && (
            <>
              <CopyButton text={lead.email} field="Email" copied={copiedField === 'Email'} onCopy={onCopy} />
              <a href={`mailto:${lead.email}`} aria-label="Send email" className="flex h-6 w-6 items-center justify-center rounded-md text-text-tertiary hover:bg-muted hover:text-foreground crm-focus-ring"><Mail className="h-3.5 w-3.5" /></a>
            </>
          )}
        </ContactLine>
        <ContactLine icon={Building2} label="Company" value={lead.company} />
        <ContactLine icon={Briefcase} label="Role" value={lead.profession} />
        <ContactLine icon={MapPin} label="City" value={lead.city} />
        <ContactLine icon={Globe} label="Source">
          {lead.source ? (
            <Badge className="gap-1 border-none bg-muted text-text-secondary"><SourceIcon className="h-3 w-3" />{lead.source}</Badge>
          ) : <span className="text-text-tertiary">—</span>}
        </ContactLine>
      </div>
    </Panel>
  )
}
