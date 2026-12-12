'use client'

import { ExternalLink, History, RefreshCw, Trash2 } from 'lucide-react'
import { ActionMenu, Avatar, Badge, Button } from '@/components/ds'
import { cn } from '@/lib/utils'
import { clientStatus, expiryDate, expiryNote, statusTone, type Client, type ClientActions } from './clients'

function Who({ client }: { client: Client }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={client.name} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{client.name}</p>
        <p className="truncate text-xs text-text-secondary">
          {[client.owner?.name || 'No owner', client.owner?.email].filter(Boolean).join(' · ')}
        </p>
      </div>
    </div>
  )
}

function Actions({ client, actions }: { client: Client; actions: ClientActions }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button variant="outline" size="sm" aria-label={`Open ${client.name}`} onClick={() => actions.open(client)}>
        <ExternalLink aria-hidden="true" className="hidden 2xl:block" />Open
      </Button>
      <ActionMenu
        label={`More actions for ${client.name}`}
        items={[
          { label: 'Subscription history', icon: History, onSelect: () => actions.history(client) },
          { label: 'Renew for 30 days', icon: RefreshCw, onSelect: () => actions.renew(client) },
          { label: 'Delete client', icon: Trash2, danger: true, onSelect: () => actions.remove(client) },
        ]}
      />
    </div>
  )
}

const Status = ({ client }: { client: Client }) => {
  const status = clientStatus(client)
  return <Badge tone={statusTone(status)}>{status}</Badge>
}

/** A table from md up, a list on phones. */
export function ClientList({ clients, actions }: { clients: Client[]; actions: ClientActions }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted text-xs text-text-secondary">
            <tr>
              {['Client', 'Plan and expiry', 'Leads', 'Team', 'Status'].map((h) => (
                <th key={h} scope="col" className={cn('whitespace-nowrap px-3 py-2 font-medium', h === 'Team' && 'hidden 2xl:table-cell')}>{h}</th>
              ))}
              <th scope="col" className="px-3 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-t border-border hover:bg-muted">
                {/* w-full + max-w-0: this column takes the spare width and truncates. */}
                <td className="w-full max-w-0 px-3 py-3"><Who client={c} /></td>
                <td className="whitespace-nowrap px-3 py-3">
                  <p>{c.plan} · <span className="tabular-nums">{expiryDate(c)}</span></p>
                  <p className="text-xs text-text-secondary">{expiryNote(c)}</p>
                </td>
                <td className="px-3 py-3 tabular-nums">{(c.leads_count || 0).toLocaleString('en-IN')}</td>
                <td className="hidden px-3 py-3 tabular-nums 2xl:table-cell">{c.members?.length ?? 0}</td>
                <td className="px-3 py-3"><Status client={c} /></td>
                <td className="px-3 py-3"><Actions client={c} actions={actions} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-border md:hidden">
        {clients.map((c) => (
          <li key={c.id} className="space-y-2 p-3">
            <div className="flex items-start justify-between gap-2">
              <Who client={c} />
              <Status client={c} />
            </div>
            <p className="text-xs text-text-secondary">
              {c.plan} · expires {expiryDate(c)} · {(c.leads_count || 0).toLocaleString('en-IN')} leads
            </p>
            <Actions client={c} actions={actions} />
          </li>
        ))}
      </ul>
    </>
  )
}
