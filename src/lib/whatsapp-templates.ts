/* The approved WhatsApp templates a company can send, as dropdown choices. */
import { integrationApi } from '@/lib/api'

/** `slots` is how many values the template's body asks for, when its text is known. */
const toChoice = (t: any) => {
  const body = t.components?.find((c: any) => String(c.type).toUpperCase() === 'BODY')?.text
  return { value: String(t.id), label: String(t.name ?? t.title), ...(body !== undefined && { slots: (String(body).match(/\{\{\s*\w+\s*\}\}/g) ?? []).length }) }
}

export const loadCloudTemplates = async () => ((await integrationApi.getWhatsAppAccounts()).accounts ?? []).flatMap((a: any) => a.templates ?? []).map(toChoice)

export const loadPayperwaTemplates = async () => ((await integrationApi.getPayperwaAccounts()).accounts?.[0]?.templates ?? []).map(toChoice)
