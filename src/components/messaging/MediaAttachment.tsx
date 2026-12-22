'use client'

/* An optional picture, video, audio or file for a WhatsApp message, checked against what WhatsApp accepts. */
import { useRef, useState } from 'react'
import { Paperclip, X } from 'lucide-react'
import { Button, TextInput } from '@/components/ds'
import api from '@/lib/api/client'
import { MediaPreview } from './MediaPreview'
import { checkMedia, isSecureLink, MEDIA_ACCEPT, MEDIA_HINT, type MediaKind } from '@/lib/whatsappMedia'

export function MediaAttachment({ url, type, onChange, caption }: {
  url?: string
  type?: string
  onChange: (value: { media_url?: string; media_type?: string }) => void
  /** The text that goes with it, to warn when it is too long for a caption. */
  caption?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const upload = async (file: File) => {
    const check = checkMedia(file)
    if (check.problem) return setProblem(check.problem)

    setProblem(null)
    setBusy(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', 'whatsapp-chat')
      form.append('purpose', 'whatsapp')
      const res = await api.post('/storage/r2/upload-media', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (res.data?.success && res.data?.url) onChange({ media_url: res.data.url, media_type: res.data.media_type ?? check.kind ?? undefined })
      else setProblem(res.data?.message || 'The upload failed.')
    } catch (err: any) {
      setProblem(err?.response?.data?.message || err?.message || 'The upload failed.')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  const insecure = !!url && !isSecureLink(url)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary">Attachment (optional)</span>
        {url && (
          <Button variant="text" size="sm" onClick={() => { setProblem(null); onChange({ media_url: undefined, media_type: undefined }) }}>
            <X aria-hidden="true" />Remove
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <TextInput aria-label="Attachment link" placeholder="https://… or upload a file" value={url ?? ''}
          onChange={(e) => onChange({ media_url: e.target.value || undefined, media_type: type ?? 'image' })} />
        <input ref={input} type="file" accept={MEDIA_ACCEPT} className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <Button variant="outline" size="sm" loading={busy} onClick={() => input.current?.click()}><Paperclip aria-hidden="true" />Upload</Button>
      </div>
      {url && (
        <label className="flex items-center gap-2 text-xs text-text-secondary">
          Send as
          <select value={type ?? 'image'} onChange={(e) => onChange({ media_url: url, media_type: e.target.value as MediaKind })}
            className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground">
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="audio">Audio</option>
            <option value="document">Document</option>
          </select>
        </label>
      )}
      <MediaPreview url={url} type={type} />
      {(problem || insecure) && <p role="alert" className="text-xs text-destructive">{problem ?? 'The link must start with https:// or WhatsApp cannot fetch it.'}</p>}
      <p className="text-xs text-text-secondary">{MEDIA_HINT}.</p>
      {url && (caption?.length ?? 0) > 1024 && (
        <p className="text-xs text-text-secondary">The message is longer than a caption (1,024 characters), so it is sent as a separate message after the file.</p>
      )}
    </div>
  )
}
