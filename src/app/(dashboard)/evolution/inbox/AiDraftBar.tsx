'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, Send, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { evolutionApi } from '@/lib/api'

type Draft = { id: number; reply: string }

/** A reply the AI wrote in draft mode: edit it if needed, then send or dismiss. */
export function AiDraftBar({ conversationId, onSent }: { conversationId: number | string; onSent: () => void }) {
  const [draft, setDraft] = useState<Draft | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const list = await evolutionApi.getAiDrafts(conversationId)
      const next = list[0] ?? null
      setDraft((prev) => {
        if (next?.id !== prev?.id) setText(next?.reply ?? '')
        return next
      })
    } catch { /* drafts are optional; stay quiet */ }
  }, [conversationId])

  useEffect(() => {
    setDraft(null)
    load()
    const t = setInterval(load, 6000)
    return () => clearInterval(t)
  }, [load])

  if (!draft) return null

  const send = async () => {
    if (!text.trim()) return
    setBusy(true)
    try {
      await evolutionApi.approveAiDraft(draft.id, text.trim())
      toast.success('Reply sent')
      setDraft(null)
      onSent()
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to send the reply')
      load()
    } finally {
      setBusy(false)
    }
  }

  const dismiss = async () => {
    setBusy(true)
    try { await evolutionApi.dismissAiDraft(draft.id); setDraft(null) } catch { toast.error('Failed to dismiss') } finally { setBusy(false) }
  }

  return (
    <div className="mx-3 mb-2 rounded-xl border border-brand/30 bg-brand/5 p-3 lg:mx-4">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-bold text-brand"><Sparkles className="h-3.5 w-3.5" />AI drafted a reply — review before it goes out</span>
        <button type="button" onClick={dismiss} disabled={busy} aria-label="Dismiss draft" className="text-text-tertiary hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-lg border border-border bg-card p-2 text-sm outline-none focus:border-brand"
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="subtle" size="sm" onClick={dismiss} disabled={busy} className="h-8 w-auto rounded-lg px-3 text-xs">Discard</Button>
        <Button type="button" variant="brand" size="sm" onClick={send} disabled={busy || !text.trim()} className="h-8 w-auto gap-1.5 rounded-lg px-3 text-xs">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}Send
        </Button>
      </div>
    </div>
  )
}
