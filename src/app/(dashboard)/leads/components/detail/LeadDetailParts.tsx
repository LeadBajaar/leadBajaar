'use client'

import React from 'react'
import { User, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toneStyles, type Tone } from '@/components/ui/panel'
import { getAgentColor } from '@/utils/agentColors'

/** Small uppercase caption used above values. */
export const FieldLabel = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn('block text-micro font-semibold uppercase tracking-wider text-text-secondary', className)}>
    {children}
  </span>
)

export function SectionTitle({ icon: Icon, tone = 'brand', children }: { icon?: React.ElementType; tone?: Tone; children: React.ReactNode }) {
  return (
    <h3 className="mb-3 flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-foreground">
      {Icon && <Icon className={cn('h-4 w-4', toneStyles[tone].text)} aria-hidden="true" />}
      {children}
    </h3>
  )
}

interface InfoRowProps {
  icon: React.ElementType
  label: string
  value?: string | null
  fallback?: string
  /** Show a copy button; receives the raw value. */
  onCopy?: () => void
  copied?: boolean
  truncate?: boolean
}

/** One labelled fact with a plain icon and optional copy button. */
export function InfoRow({ icon: Icon, label, value, fallback = 'Not specified', onCopy, copied, truncate }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <Icon className="h-4 w-4 shrink-0 text-text-tertiary" aria-hidden="true" />
        <div className="min-w-0">
          <span className="block text-micro text-text-secondary">{label}</span>
          <span className={cn('block text-sm font-medium tabular-nums text-foreground', truncate && 'truncate', !value && 'text-text-tertiary')}>
            {value || fallback}
          </span>
        </div>
      </div>
      {onCopy && value && (
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-muted hover:text-foreground crm-focus-ring"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  )
}

/** Key/value line used in the system info list. */
export function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-xs">
      <span className="text-text-secondary">{label}</span>
      <span className="font-medium tabular-nums text-foreground">{children}</span>
    </div>
  )
}

export function MetricCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <FieldLabel className="mb-1">{label}</FieldLabel>
      {children}
    </div>
  )
}

export function Money({ value, tone }: { value?: number | string | null; tone?: Tone }) {
  return (
    <div className={cn('flex items-center gap-1 font-heading text-xl font-bold tabular-nums', tone ? toneStyles[tone].text : 'text-foreground')}>
      <span className="text-base font-medium opacity-60">₹</span>
      <span>{Number(value || 0).toLocaleString('en-IN')}</span>
    </div>
  )
}

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).map((n) => n[0].toUpperCase()).join('')

/** Agent avatar; neutral user glyph when unassigned. */
export function AgentAvatar({ agent }: { agent?: { id: number; name: string } | null }) {
  if (!agent) {
    return (
      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-text-secondary text-white">
        <User className="h-3 w-3" aria-hidden="true" />
      </div>
    )
  }
  return (
    <div
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
      style={{ backgroundColor: getAgentColor(agent.id).bg }}
    >
      {initials(agent.name)}
    </div>
  )
}

/** Renders notes: JSON objects as key/value tiles, anything else as a quote. */
export function LeadNotes({ notes }: { notes?: string | null }) {
  if (!notes) return <p className="py-6 text-xs text-text-secondary">No notes recorded for this lead yet.</p>

  let parsed: unknown = null
  try {
    parsed = JSON.parse(notes)
  } catch {
    parsed = null
  }

  if (parsed && typeof parsed === 'object') {
    return (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {Object.entries(parsed as Record<string, unknown>).map(([key, value]) => (
          <div key={key} className="rounded-lg border border-border bg-muted p-3">
            <FieldLabel className="mb-0.5 text-text-tertiary">{key}</FieldLabel>
            <span className="text-xs font-medium text-foreground">{String(value)}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-muted p-4">
      <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">&ldquo;{notes}&rdquo;</p>
    </div>
  )
}
