'use client'

import * as React from 'react'
import { Plus, Users, X } from 'lucide-react'
import { Avatar as AvatarRoot, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

export const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export function Avatar({ name, src, kind = 'person', className }: { name: string; src?: string; kind?: 'person' | 'group' | 'add'; className?: string }) {
  return (
    <AvatarRoot className={cn('h-9 w-9', className)} title={name}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className={cn('bg-secondary text-xs font-semibold text-foreground', kind === 'add' && 'border border-dashed border-border bg-card')}>
        {kind === 'group' ? <Users className="h-4 w-4" aria-label={name} /> : kind === 'add' ? <Plus className="h-4 w-4" aria-label={name} /> : initials(name)}
      </AvatarFallback>
    </AvatarRoot>
  )
}

/** Stage colour is user-chosen data; the label is always shown with it. */
export function StageBadge({ label, color }: { label: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">
      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}

const tones = {
  neutral: 'bg-secondary text-foreground',
  info: 'bg-info-bg text-info',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-destructive-bg text-destructive',
}

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', tones[tone])}>{children}</span>
}

export function Tag({ children, onRemove }: { children: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-medium text-foreground">
      {children}
      {onRemove && (
        <button type="button" aria-label={`Remove tag ${children}`} onClick={onRemove} className="rounded-full p-0.5 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  )
}

/**
 * Compact page header: title left, tabs or a summary in the middle, main action right.
 * On a phone the middle drops to a second row.
 */
export function PageBar({ icon: Icon, title, action, children }: { icon: React.ElementType; title: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="grid shrink-0 grid-cols-[1fr_auto] items-end gap-x-4 border-b border-border md:grid-cols-[1fr_auto_1fr]">
      <h1 className="flex items-center gap-2 pb-2 text-page-title text-foreground">
        <Icon className="h-5 w-5 text-brand sm:h-6 sm:w-6" aria-hidden="true" />{title}
      </h1>
      <div className="order-last col-span-2 min-w-0 md:order-none md:col-span-1">{children}</div>
      <div className="justify-self-end pb-1.5">{action}</div>
    </header>
  )
}

/** The grey page behind header and panels. Cancels the layout's padding so it reaches the edges. */
export function PageSurface({ children }: { children: React.ReactNode }) {
  return <div className="-m-2 flex flex-1 flex-col gap-3 bg-background p-3 sm:-m-3 sm:p-4 lg:-mx-10 lg:-my-4">{children}</div>
}

/** A white titled section. Do not put one inside another. */
export function Panel({ title, note, className, children, ...props }: Omit<React.HTMLAttributes<HTMLElement>, 'title'> & { title?: string; note?: string }) {
  return (
    <section className={cn('flex flex-col overflow-hidden rounded-xl border border-border bg-card', className)} {...props}>
      {title && <header className="flex items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {note && <span className="text-xs text-text-secondary">{note}</span>}
      </header>}
      {children}
    </section>
  )
}
