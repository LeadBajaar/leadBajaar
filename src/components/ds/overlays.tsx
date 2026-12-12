'use client'

import * as React from 'react'
import { MoreHorizontal, type LucideIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { Button } from './button'

export interface MenuItem { label: string; icon: LucideIcon; onSelect?: () => void; danger?: boolean }

export function ActionMenu({ label, items, className }: { label: string; items: MenuItem[]; className?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="text" size="icon" className={className} aria-label={label}><MoreHorizontal aria-hidden="true" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {items.map((it) => (
          <React.Fragment key={it.label}>
            {it.danger && <DropdownMenuSeparator />}
            <DropdownMenuItem onSelect={it.onSelect} className={cn('min-h-11 gap-2 sm:min-h-8', it.danger && 'text-destructive focus:text-destructive')}>
              <it.icon aria-hidden="true" />{it.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The only place a solid delete button appears. */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Delete', onConfirm }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; confirmLabel?: string; onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-xl">
        <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
        <DialogDescription className="text-sm text-text-secondary">{description}</DialogDescription>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="dangerSolid" onClick={() => { onConfirm(); onOpenChange(false) }}>{confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Right-hand drawer; full screen on phones. */
export function SidePanel({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" aria-describedby={undefined} className="w-full overflow-y-auto p-4 sm:max-w-sm">
        <SheetTitle className="mb-4 text-base font-semibold">{title}</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  )
}

export function Hint({ text, children }: { text: string; children: React.ReactElement }) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className="border border-shell-border bg-shell-bg text-white">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
