'use client'

import * as React from 'react'
import { format } from 'date-fns'
import { AlertCircle, CalendarDays, Search } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from './display'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

/* 16px text on phones (stops iOS zoom), 14px from sm up. */
const control =
  'h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground placeholder:text-text-secondary disabled:cursor-not-allowed disabled:bg-secondary disabled:opacity-60 sm:h-9 sm:text-sm'

export function Field({
  label, error, children,
}: {
  label: string
  error?: string
  children: (ids: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => React.ReactNode
}) {
  const id = React.useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-medium text-text-secondary">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined })}
      {error && <p id={`${id}-error`} className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export const TextInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    const invalid = !!props['aria-invalid']
    return (
      <span className="relative block">
        <input ref={ref} className={cn(control, invalid && 'border-[var(--crm-red)] pr-9', className)} {...props} />
        {invalid && <AlertCircle aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-destructive" />}
      </span>
    )
  }
)
TextInput.displayName = 'TextInput'

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(control, 'h-auto py-2 sm:h-auto', props['aria-invalid'] && 'border-[var(--crm-red)]', className)} {...props} />
)
TextArea.displayName = 'TextArea'

export function SearchInput({ className, label = 'Search', ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <span className={cn('relative block', className)}>
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
      <input type="search" aria-label={label} className={cn(control, 'pl-9')} {...props} />
    </span>
  )
}

/** A short remark shown beside an option, such as whether it is connected. */
export interface ChoiceNote { text: string; tone: React.ComponentProps<typeof Badge>['tone'] }
export interface DropdownOption { value: string; label: string; note?: ChoiceNote }

export function Dropdown({
  value, onChange, options, placeholder, disabled, id, className,
}: {
  value?: string
  onChange?: (v: string) => void
  options: DropdownOption[]
  placeholder: string
  disabled?: boolean
  id?: string
  className?: string
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      {/* A label with a note may need two lines, so the box grows with it. */}
      <SelectTrigger id={id} aria-label={placeholder} className={cn(control, 'shadow-none', options.some((o) => o.note) && 'h-auto min-h-11 py-1 text-left sm:h-auto sm:min-h-9 [&>span]:line-clamp-none', className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.note ? <span className="inline-flex flex-wrap items-center gap-2">{o.label}<Badge tone={o.note.tone}>{o.note.text}</Badge></span> : o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function DatePicker({ value, onChange, placeholder = 'Select date' }: { value?: Date; onChange: (d?: Date) => void; placeholder?: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(control, 'flex items-center gap-2 text-left focus-visible:ring-2 focus-visible:ring-ring', !value && 'text-text-secondary')}>
          <CalendarDays aria-hidden="true" className="h-4 w-4" />
          {value ? format(value, 'd MMM yyyy') : placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={value} defaultMonth={value} onSelect={(d) => { onChange(d); setOpen(false) }} />
      </PopoverContent>
    </Popover>
  )
}
