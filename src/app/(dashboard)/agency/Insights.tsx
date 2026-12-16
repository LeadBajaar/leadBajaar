'use client'

import { CheckCircle2 } from 'lucide-react'
import { Badge, Button, Panel } from '@/components/ds'
import { cn } from '@/lib/utils'
import { expiryDate, expiryNote, type Attention, type Client, type ClientActions } from './clients'

const Quiet = ({ children }: { children: string }) => (
  <p className="flex flex-1 items-center justify-center gap-2 px-4 py-6 text-center text-sm text-text-secondary">{children}</p>
)

export function AttentionPanel({ items, actions, className }: { items: Attention[]; actions: ClientActions; className?: string }) {
  return (
    <Panel title="Needs attention" note={items.length ? `${items.length}` : undefined} className={className}>
      {items.length === 0 ? (
        <p className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-8 text-center text-sm text-text-secondary">
          <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />
          Every client is active and receiving leads.
        </p>
      ) : (
        <ul className="custom-scrollbar max-h-96 flex-1 divide-y divide-border overflow-y-auto">
          {items.map(({ client, reason, tone, renewable }) => (
            <li key={client.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{client.name}</p>
                <p className={cn('text-xs', tone === 'danger' ? 'text-destructive' : tone === 'warning' ? 'text-warning' : 'text-text-secondary')}>{reason}</p>
              </div>
              <Button variant="outline" size="sm" aria-label={`${renewable ? 'Renew' : 'Open'} ${client.name}`} onClick={() => (renewable ? actions.renew : actions.open)(client)}>
                {renewable ? 'Renew' : 'Open'}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

export function RenewalsPanel({ clients, className }: { clients: Client[]; className?: string }) {
  const upcoming = clients
    .filter((c) => c.expires_at && new Date(c.expires_at).getTime() >= Date.now())
    .sort((a, b) => a.expires_at!.localeCompare(b.expires_at!))
    .slice(0, 5)
  return (
    <Panel title="Next renewals" className={className}>
      {upcoming.length === 0 ? <Quiet>No renewals coming up.</Quiet> : (
        <ul className="divide-y divide-border">
          {upcoming.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                <p className="text-xs text-text-secondary">{expiryDate(c)}</p>
              </div>
              <Badge>{expiryNote(c)}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

/** Labelled horizontal bars, scaled to the largest value. */
function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-3 p-4">
      {rows.map((r) => (
        <li key={r.label} className="space-y-1">
          <p className="flex justify-between gap-2 text-sm">
            <span className="truncate text-foreground">{r.label}</span>
            <span className="tabular-nums text-text-secondary">{r.value.toLocaleString('en-IN')}</span>
          </p>
          <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-selected" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function LeadsByClient({ clients, className }: { clients: Client[]; className?: string }) {
  const rows = [...clients]
    .sort((a, b) => (b.leads_count || 0) - (a.leads_count || 0))
    .slice(0, 6)
    .map((c) => ({ label: c.name, value: c.leads_count || 0 }))
  return (
    <Panel title="Leads by client" note={clients.length > 6 ? 'Top 6' : undefined} className={className}>
      {rows.some((r) => r.value > 0) ? <Bars rows={rows} /> : <Quiet>No leads have arrived yet.</Quiet>}
    </Panel>
  )
}

export function ClientsByPlan({ clients, className }: { clients: Client[]; className?: string }) {
  const counts = clients.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.plan || 'No plan']: (acc[c.plan || 'No plan'] || 0) + 1 }), {})
  return (
    <Panel title="Clients by plan" className={className}>
      <Bars rows={Object.entries(counts).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)} />
    </Panel>
  )
}
