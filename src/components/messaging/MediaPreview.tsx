'use client'

/* What an attached picture, video, audio or file looks like, shown as soon as it is chosen. */
import { FileText } from 'lucide-react'
import { isSecureLink } from '@/lib/whatsappMedia'

export function MediaPreview({ url, type }: { url?: string; type?: string }) {
  // Only a secure link is shown; anything else is already flagged next to the field.
  if (!url || !isSecureLink(url)) return null
  const name = decodeURIComponent(url.split('?')[0].split('/').pop() || 'file')

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-muted/40">
      {type === 'video' ? (
        <video src={url} controls preload="metadata" className="max-h-48 w-full" />
      ) : type === 'audio' ? (
        <audio src={url} controls preload="metadata" className="w-full" />
      ) : type === 'document' ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 text-xs font-medium text-foreground hover:underline">
          <FileText className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
          <span className="truncate">{name}</span>
        </a>
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open the image">
          <img src={url} alt="Attachment preview" loading="lazy" className="max-h-48 w-full object-contain" />
        </a>
      )}
    </div>
  )
}
