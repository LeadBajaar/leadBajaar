'use client'

import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

export { UnderlineTabs as Tabs } from '@/components/ui/underline-tabs'

/* The box is 16px; the surrounding label gives the 44px touch target on phones. */
export function Checkbox({ label, hideLabel, ...props }: React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & { label: string; hideLabel?: boolean }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 sm:min-h-8">
      <CheckboxPrimitive.Root
        {...props}
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-input bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:border-selected data-[state=indeterminate]:border-selected data-[state=checked]:bg-selected data-[state=indeterminate]:bg-selected"
      >
        <CheckboxPrimitive.Indicator className="text-selected-foreground">
          {props.checked === 'indeterminate' ? <Minus className="h-3 w-3" /> : <Check className="h-3 w-3" />}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span className={cn(hideLabel && 'sr-only')}>{label}</span>
    </label>
  )
}

export function Toggle({ label, ...props }: React.ComponentPropsWithoutRef<typeof Switch> & { label: string }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 sm:min-h-8">
      <Switch {...props} />
      {label}
    </label>
  )
}

export function FilterChip({ selected, onSelect, onRemove, add, children }: { selected?: boolean; onSelect?: () => void; onRemove?: () => void; add?: boolean; children: string }) {
  return (
    <span className={cn('inline-flex h-11 items-center rounded-full border text-xs font-medium sm:h-7', selected ? 'border-selected bg-selected text-selected-foreground' : 'border-border bg-card text-foreground')}>
      <button type="button" aria-pressed={add ? undefined : !!selected} onClick={onSelect} className="flex h-full items-center gap-1 rounded-full px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {add && <Plus aria-hidden="true" className="h-3.5 w-3.5" />}
        {children}
      </button>
      {onRemove && (
        <button type="button" aria-label={`Remove ${children} filter`} onClick={onRemove} className="-ml-2 flex h-full items-center rounded-full pr-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      )}
    </span>
  )
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b)
  const btn = 'flex h-11 min-w-11 items-center justify-center rounded-md border border-border bg-card px-2 text-sm text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:h-8 sm:min-w-8'
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
      <button type="button" aria-label="Previous page" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft className="h-4 w-4" /></button>
      {shown.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - shown[i - 1] > 1 && <span className="px-1 text-sm text-text-secondary">…</span>}
          <button type="button" aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)} className={cn(btn, p === page && 'border-selected bg-selected font-semibold text-selected-foreground hover:bg-selected')}>{p}</button>
        </React.Fragment>
      ))}
      <button type="button" aria-label="Next page" className={btn} disabled={page >= pages} onClick={() => onChange(page + 1)}><ChevronRight className="h-4 w-4" /></button>
    </nav>
  )
}
