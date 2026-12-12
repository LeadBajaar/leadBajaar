'use client'

import * as React from 'react'
import { CheckCheck, Paperclip, Send, Smile } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'
import { TextInput } from './field'

export function ChatBubble({ from, time, children }: { from: 'lead' | 'me'; time: string; children: React.ReactNode }) {
  return (
    <div className={cn('flex', from === 'me' && 'justify-end')}>
      <div className={cn('max-w-[80%] rounded-xl border px-3 py-2 text-sm text-foreground', from === 'me' ? 'border-success-border bg-success-bg' : 'border-border bg-card')}>
        <p>{children}</p>
        <p className="mt-1 flex items-center justify-end gap-1 text-xs text-text-secondary">
          {time}
          {from === 'me' && <CheckCheck className="h-3.5 w-3.5" aria-label="Delivered" />}
        </p>
      </div>
    </div>
  )
}

export function MessageBox({ onSend, disabled }: { onSend: (text: string) => void; disabled?: boolean }) {
  const [text, setText] = React.useState('')
  return (
    <form
      className="flex items-center gap-1 rounded-xl border border-border bg-card p-2"
      onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText('') } }}
    >
      <Button variant="text" size="icon" aria-label="Attach file" disabled={disabled}><Paperclip aria-hidden="true" /></Button>
      <Button variant="text" size="icon" aria-label="Add emoji" disabled={disabled} className="hidden sm:inline-flex"><Smile aria-hidden="true" /></Button>
      <div className="min-w-0 flex-1">
        <TextInput aria-label="Message" placeholder="Type a message" value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} />
      </div>
      <Button type="submit" variant="whatsapp" disabled={disabled || !text.trim()} aria-label="Send on WhatsApp">
        <Send aria-hidden="true" /><span className="hidden sm:inline">Send</span>
      </Button>
    </form>
  )
}
