/** What a WhatsApp message may carry. Mirrors the server's list, which enforces it again on upload. */
export type MediaKind = 'image' | 'video' | 'audio' | 'document'

export const MEDIA_RULES: Record<MediaKind, { mb: number; mimes: string[]; label: string }> = {
  image: { mb: 5, mimes: ['image/jpeg', 'image/png', 'image/webp'], label: 'JPG, PNG or WebP' },
  video: { mb: 16, mimes: ['video/mp4', 'video/3gpp'], label: 'MP4 or 3GP' },
  audio: { mb: 16, mimes: ['audio/mpeg', 'audio/ogg', 'audio/aac', 'audio/mp4', 'audio/amr', 'audio/x-m4a'], label: 'MP3, OGG, AAC, M4A or AMR' },
  document: {
    mb: 16,
    mimes: [
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain',
    ],
    label: 'PDF, Word, Excel, PowerPoint or TXT',
  },
}

/** A WhatsApp caption holds this many characters; a longer text is sent after the file instead. */
export const CAPTION_MAX = 1024

export const MEDIA_ACCEPT = Object.values(MEDIA_RULES).flatMap((r) => r.mimes).join(',')

export const MEDIA_HINT = (Object.entries(MEDIA_RULES) as [MediaKind, (typeof MEDIA_RULES)[MediaKind]][])
  .map(([kind, r]) => `${kind[0].toUpperCase()}${kind.slice(1)}: ${r.label}, up to ${r.mb} MB`)
  .join(' · ')

/** The kind of file this is, or null when WhatsApp would not take it. */
export const kindOf = (mime: string): MediaKind | null =>
  (Object.keys(MEDIA_RULES) as MediaKind[]).find((k) => MEDIA_RULES[k].mimes.includes(mime)) ?? null

/** Why this file cannot be sent, or null when it can. */
export function checkMedia(file: File): { kind: MediaKind | null; problem: string | null } {
  const kind = kindOf(file.type)
  if (!kind) return { kind: null, problem: `${file.name} cannot be sent on WhatsApp. ${MEDIA_HINT}.` }
  const { mb } = MEDIA_RULES[kind]
  if (file.size > mb * 1024 * 1024) {
    return { kind, problem: `${kind[0].toUpperCase()}${kind.slice(1)}s can be up to ${mb} MB on WhatsApp; this file is ${(file.size / 1048576).toFixed(1)} MB.` }
  }
  return { kind, problem: null }
}

/** A pasted link must be secure, or WhatsApp's servers will not fetch it. */
export const isSecureLink = (url: string) => /^https:\/\/\S+$/i.test(url.trim())
