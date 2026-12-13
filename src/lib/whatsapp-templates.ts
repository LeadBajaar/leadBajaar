/* The approved WhatsApp templates a company can send, as dropdown choices. */
import { integrationApi } from '@/lib/api'

const toChoice = (t: any) => ({ value: String(t.id), label: String(t.name ?? t.title) })

export const loadCloudTemplates = async () => ((await integrationApi.getWhatsAppAccounts()).accounts ?? []).flatMap((a: any) => a.templates ?? []).map(toChoice)

export const loadPayperwaTemplates = async () => ((await integrationApi.getPayperwaAccounts()).accounts?.[0]?.templates ?? []).map(toChoice)
