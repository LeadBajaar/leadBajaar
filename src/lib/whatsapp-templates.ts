/* The approved WhatsApp templates a company can send, as dropdown choices. */
import { integrationApi } from '@/lib/api'

const part = (t: any, type: string) => t.components?.find((c: any) => String(c.type).toUpperCase() === type)

/**
 * `slots` is how many values the template's body asks for, when its text is known. `header` is the
 * kind of file its header needs (image, video or document), and `buttons` the link buttons whose
 * address ends in a value to fill in.
 */
const toChoice = (t: any) => {
  const body = part(t, 'BODY')?.text
  const format = String(part(t, 'HEADER')?.format ?? '').toLowerCase()
  const buttons = (part(t, 'BUTTONS')?.buttons ?? []).filter((b: any) => String(b.type).toUpperCase() === 'URL' && String(b.url ?? '').includes('{{'))
  return {
    value: String(t.id), label: String(t.name ?? t.title),
    ...(body !== undefined && { slots: (String(body).match(/\{\{\s*\w+\s*\}\}/g) ?? []).length }),
    ...(['image', 'video', 'document'].includes(format) && { header: format }),
    ...(buttons.length > 0 && { buttons: buttons.map((b: any) => String(b.text ?? 'Button')) }),
  }
}

export const loadCloudTemplates = async () => ((await integrationApi.getWhatsAppAccounts()).accounts ?? []).flatMap((a: any) => a.templates ?? []).map(toChoice)

export const loadPayperwaTemplates = async () => ((await integrationApi.getPayperwaAccounts()).accounts?.[0]?.templates ?? []).map(toChoice)
