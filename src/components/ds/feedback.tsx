'use client'

import * as React from 'react'
import { AlertCircle, AlertTriangle, Check, CheckCircle2, Inbox, Loader2, Lock, ShieldOff, X, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from './button'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block animate-pulse rounded-md bg-secondary motion-reduce:animate-none', className)} />
}

export function InlineError({ children, onRetry }: { children: React.ReactNode; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl border border-destructive-border bg-destructive-bg px-3 py-2 text-sm text-destructive">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{children}</span>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  )
}

const toastKinds = {
  success: { icon: CheckCircle2, cls: 'border-success-border text-success' },
  warning: { icon: AlertTriangle, cls: 'border-warning-border text-warning' },
  error: { icon: XCircle, cls: 'border-destructive-border text-destructive' },
}
export type ToastKind = keyof typeof toastKinds

export function Toast({ kind, children, onClose }: { kind: ToastKind; children: string; onClose?: () => void }) {
  const { icon: Icon, cls } = toastKinds[kind]
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={cn('flex w-full max-w-sm items-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-lg', cls)}>
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1 text-sm text-foreground">{children}</span>
      <button type="button" aria-label="Dismiss" onClick={onClose} className="rounded-md p-1 text-text-secondary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export const notify = (kind: ToastKind, message: string) =>
  toast.custom((id) => <Toast kind={kind} onClose={() => toast.dismiss(id)}>{message}</Toast>)

/** Autosave status for panels that save as you type. */
export function SaveStatus({ state, onRetry }: { state: 'saving' | 'saved' | 'error'; onRetry?: () => void }) {
  return (
    <span aria-live="polite" className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
      {state === 'saving' && <><Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />Saving</>}
      {state === 'saved' && <><Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />Saved</>}
      {state === 'error' && (
        <>
          <AlertCircle className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
          <span className="text-destructive">Could not save</span>
          {onRetry && <button type="button" onClick={onRetry} className="font-semibold text-foreground underline">Retry</button>}
        </>
      )}
    </span>
  )
}

const screens = {
  empty: { icon: Inbox, title: 'Nothing here yet', text: 'New items will appear here.', action: 'Add lead' },
  error: { icon: AlertCircle, title: 'Could not load this page', text: 'Check your connection and try again.', action: 'Try again' },
  'no-permission': { icon: ShieldOff, title: 'You do not have access', text: 'Ask your admin for permission.', action: undefined },
  'plan-locked': { icon: Lock, title: 'Not in your plan', text: 'Upgrade to use this feature.', action: 'See plans' },
}
export type ScreenKind = 'loading' | keyof typeof screens

/** The five states every screen needs, in one component. */
export function ScreenState({ kind, title, text, actionLabel, onAction, bare }: { kind: ScreenKind; title?: string; text?: string; actionLabel?: string; onAction?: () => void; bare?: boolean }) {
  // bare: inside a Panel, which already draws the card.
  const frame = bare ? '' : 'rounded-xl border border-border bg-card'
  if (kind === 'loading') {
    return (
      <div role="status" aria-label="Loading" className={cn('space-y-3 p-4', frame)}>
        <Skeleton className="h-4 w-1/3" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </div>
    )
  }
  const s = screens[kind]
  const action = actionLabel ?? s.action
  return (
    <div role={kind === 'error' ? 'alert' : undefined} className={cn('flex flex-col items-center gap-2 px-4 py-8 text-center', frame)}>
      <s.icon className="h-8 w-8 text-text-secondary" aria-hidden="true" />
      <p className="text-base font-semibold text-foreground">{title ?? s.title}</p>
      <p className="max-w-xs text-sm text-text-secondary">{text ?? s.text}</p>
      {action && <Button variant="outline" onClick={onAction} className="mt-2">{action}</Button>}
    </div>
  )
}
