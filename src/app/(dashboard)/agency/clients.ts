import { differenceInCalendarDays, format } from 'date-fns'
import { companyStatus } from '@/lib/company'

export interface Client {
  id: number
  name: string
  plan: string
  status?: string | null
  expires_at?: string | null
  leads_count?: number
  owner?: { name?: string; email?: string; status?: string } | null
  members?: unknown[]
}

export interface ClientActions {
  open: (c: Client) => void
  history: (c: Client) => void
  renew: (c: Client) => void
  remove: (c: Client) => void
}

/** A client counts as "expiring" this many days before the plan runs out. */
const SOON = 7

export const expiryDate = (c: Client) => (c.expires_at ? format(new Date(c.expires_at), 'd MMM yyyy') : 'Never')

export const daysLeft = (c: Client) =>
  c.expires_at ? differenceInCalendarDays(new Date(c.expires_at), new Date()) : null

const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`

export function expiryNote(c: Client) {
  const left = daysLeft(c)
  if (left === null) return 'No expiry'
  if (left < 0) return `${days(-left)} ago`
  return left === 0 ? 'Today' : `In ${days(left)}`
}

export const clientStatus = (c: Client): string => companyStatus(c)

export const statusTone = (status: string) => (status === 'Active' ? 'success' : 'danger')

export interface Attention {
  client: Client
  reason: string
  tone: 'danger' | 'warning' | 'neutral'
  renewable: boolean
}

/** The most urgent reason each client needs the agency's attention, worst first. */
export function needsAttention(clients: Client[]): Attention[] {
  const rank = { danger: 0, warning: 1, neutral: 2 }
  return clients
    .flatMap((client): Attention[] => {
      const status = clientStatus(client)
      const left = daysLeft(client)
      if (status === 'Suspended') return [{ client, reason: 'Account suspended', tone: 'danger', renewable: false }]
      if (status === 'Expired') return [{ client, reason: left === null ? 'Plan expired' : `Plan expired ${expiryNote(client).toLowerCase()}`, tone: 'danger', renewable: true }]
      if (left !== null && left <= SOON) return [{ client, reason: `Plan expires ${expiryNote(client).toLowerCase()}`, tone: 'warning', renewable: true }]
      if (client.owner?.status === 'Pending') return [{ client, reason: 'Invite not accepted yet', tone: 'warning', renewable: false }]
      if (!client.leads_count) return [{ client, reason: 'No leads yet', tone: 'neutral', renewable: false }]
      return []
    })
    .sort((a, b) => rank[a.tone] - rank[b.tone])
}
