'use client'

/* Search for one lead, to test a workflow or add the lead to it. */
import { useEffect, useState } from 'react'
import { ScreenState, SearchInput } from '@/components/ds'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { getLeads } from '@/lib/api'

interface Lead { id: number; name: string; phone?: string; email?: string }

export function LeadPicker({ open, onOpenChange, title, description, onPick }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description: string; onPick: (lead: Lead) => void
}) {
  const [query, setQuery] = useState('')
  const [leads, setLeads] = useState<Lead[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    let current = true
    const timer = setTimeout(async () => {
      try {
        const res: any = await getLeads({ search: query || undefined, per_page: 8 } as any)
        if (current) { setLeads(res.data ?? []); setFailed(false) }
      } catch {
        if (current) setFailed(true)
      }
    }, 300)
    return () => { current = false; clearTimeout(timer) }
  }, [open, query])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl">
        <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
        <DialogDescription className="text-sm text-text-secondary">{description}</DialogDescription>
        <SearchInput label="Search leads" placeholder="Name, phone or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="custom-scrollbar max-h-72 overflow-y-auto">
          {failed ? <ScreenState bare kind="error" title="Could not search leads" actionLabel="Close" onAction={() => onOpenChange(false)} />
            : !leads ? <ScreenState bare kind="loading" />
            : leads.length === 0 ? <p className="py-6 text-center text-sm text-text-secondary">No leads found.</p>
            : leads.map((lead) => (
              <button key={lead.id} type="button" onClick={() => { onOpenChange(false); onPick(lead) }}
                className="flex min-h-11 w-full flex-col rounded-md px-2 py-1.5 text-left hover:bg-secondary crm-focus-ring">
                <span className="text-sm font-medium text-foreground">{lead.name}</span>
                <span className="text-xs text-text-secondary">{[lead.phone, lead.email].filter(Boolean).join(' · ') || 'No contact details'}</span>
              </button>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
