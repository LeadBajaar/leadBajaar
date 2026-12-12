'use client'

import React, { useState, useEffect } from 'react'
import { Briefcase, UserPlus2 } from 'lucide-react'
import { agencyApi } from '@/lib/api'
import { setSession } from '@/lib/auth'
import { Button, ConfirmDialog, FilterChip, PageBar, Panel, ScreenState, SearchInput } from '@/components/ds'
import { RoleGuard } from '@/components/RoleGuard'
import { ConfirmationModal } from '@/components/shared/ConfirmationModal'
import { useToast } from '@/components/ui/use-toast'
import { ClientList } from './ClientList'
import { AddClientDialog, HistoryDialog } from './ClientDialogs'
import { AttentionPanel, ClientsByPlan, LeadsByClient, RenewalsPanel } from './Insights'
import { clientStatus, needsAttention, type Client, type ClientActions } from './clients'

export default function AgencyPortalPage() {
  const [clients, setClients] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false)
  const [onboardingResult, setOnboardingResult] = useState<{ link: string | null; email: string } | null>(null)
  const [filter, setFilter] = useState<'all' | 'attention' | 'active' | 'inactive'>('all')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, clientId: 0, clientName: '' })
  const [renewModal, setRenewModal] = useState({ isOpen: false, clientId: 0, clientName: '' })
  const [historyModal, setHistoryModal] = useState({ isOpen: false, clientId: 0, clientName: '', logs: [] as any[] })
  const [newClient, setNewClient] = useState({
    company_name: '',
    owner_name: '',
    owner_email: '',
    password: '',
    plan: 'Pro'
  })
  
  const { toast } = useToast()

  const fetchData = async () => {
    try {
      setIsLoading(true)
      setLoadError(null)
      const [clientsData, statsData] = await Promise.all([
        agencyApi.getClients(),
        agencyApi.getStats()
      ])
      setClients(clientsData)
      setStats(statsData)
    } catch (error: any) {
      setLoadError(error.message)
      toast({
        title: "Connection Error",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleOpenPanel = async (clientId: number) => {
    try {
      toast({ title: "Opening Client Portal", description: "Switching workspace context..." })
      
      // Store current agency token so we can return later
      const currentToken = localStorage.getItem('token')
      if (currentToken) {
        localStorage.setItem('admin_token', currentToken)
      }

      const { token } = await agencyApi.loginAsClient(clientId)
      setSession(token)
      // Force reload to refresh context/permission state
      window.location.href = '/dashboard'
    } catch (error: any) {
      toast({
        title: "Access Failed",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleDeleteClient = async () => {
    const { clientId, clientName } = deleteModal
    try {
      toast({ title: "Deleting...", description: `Removing ${clientName} portfolio...` })
      await agencyApi.deleteClient(clientId)
      toast({ title: "Client Deleted", description: `${clientName} has been removed.` })
      setDeleteModal({ ...deleteModal, isOpen: false })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleRenewClient = async () => {
    const { clientId, clientName } = renewModal
    try {
      toast({ title: "Renewing...", description: `Extending ${clientName}'s subscription...` })
      await agencyApi.renewClient(clientId)
      toast({ title: "Success! 🎉", description: "Plan extended for 30 days." })
      setRenewModal({ ...renewModal, isOpen: false })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Renewal Failed",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleViewHistory = async (id: number, name: string) => {
    try {
      const logs = await agencyApi.getClientHistory(id)
      setHistoryModal({ isOpen: true, clientId: id, clientName: name, logs })
    } catch (error: any) {
      toast({
        title: "Load Failed",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleOnboard = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      toast({ title: "Processing...", description: "Creating dedicated workspace..." })
      const result = await agencyApi.onboardClient(newClient)
      
      if (result.invitation_link) {
        setOnboardingResult({
          link: result.invitation_link,
          email: newClient.owner_email
        })
      } else {
        toast({
          title: "Setup Complete! 🎉",
          description: `${newClient.company_name} was onboarded. Login details sent to ${newClient.owner_email}`,
        })
        setIsOnboardingOpen(false)
      }
      
      // Reset form
      setNewClient({
        company_name: '',
        owner_name: '',
        owner_email: '',
        password: '',
        plan: 'Pro'
      })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Onboarding Failed",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const actions: ClientActions = {
    open: (c) => handleOpenPanel(c.id),
    history: (c) => handleViewHistory(c.id, c.name),
    renew: (c) => setRenewModal({ isOpen: true, clientId: c.id, clientName: c.name }),
    remove: (c) => setDeleteModal({ isOpen: true, clientId: c.id, clientName: c.name }),
  }

  const attention = needsAttention(clients as Client[])
  const attentionIds = new Set(attention.map((a) => a.client.id))
  const filters = [
    { key: 'all', label: 'All', test: (_: Client) => true },
    { key: 'attention', label: 'Needs attention', test: (c: Client) => attentionIds.has(c.id) },
    { key: 'active', label: 'Active', test: (c: Client) => clientStatus(c) === 'Active' },
    { key: 'inactive', label: 'Expired or suspended', test: (c: Client) => clientStatus(c) !== 'Active' },
  ] as const

  const query = searchQuery.trim().toLowerCase()
  const filteredClients = (clients as Client[]).filter((c) =>
    filters.find((f) => f.key === filter)!.test(c) &&
    (!query || [c.name, c.owner?.name, c.owner?.email].some((v) => v?.toLowerCase().includes(query)))
  )

  const count = (n: number, noun: string) => `${n.toLocaleString('en-IN')} ${noun}${n === 1 ? '' : 's'}`
  // The server's "active_chats" counts every chat message across client accounts.
  const summary = stats && clients.length > 0
    ? [count(stats.total_clients ?? clients.length, 'client'), `${count(stats.total_leads_managed ?? 0, 'lead')} managed`, count(stats.active_chats ?? 0, 'chat message')].join(' · ')
    : null

  const addButton = (
    <Button onClick={() => setIsOnboardingOpen(true)}>
      <UserPlus2 aria-hidden="true" />Add client
    </Button>
  )

  const content = () => {
    if (isLoading && clients.length === 0) return <ScreenState kind="loading" />
    if (loadError && clients.length === 0) return <ScreenState kind="error" text={loadError} onAction={fetchData} />

    if (clients.length === 0) {
      return (
        <Panel title="Add your first client" className="flex-1">
          <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
            <ol className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
              {[
                ['Create the workspace', 'Enter the business name, its owner and a plan. It starts with 30 days.'],
                ['Invite the owner', 'Set a password yourself, or send them the setup link.'],
                ['Manage from here', 'Open their account, follow their leads and renew their plan.'],
              ].map(([title, text], i) => (
                <li key={title} className="space-y-1 text-center">
                  <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-selected text-sm font-semibold text-selected-foreground">{i + 1}</span>
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="text-sm text-text-secondary">{text}</p>
                </li>
              ))}
            </ol>
            <p className="text-center text-xs text-text-secondary">Each client's data stays separate. Only your agency can open their dashboard.</p>
          </div>
        </Panel>
      )
    }

    return (
      <>
        <div className="grid flex-1 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <Panel title="Client portfolio" note={`${filteredClients.length} of ${clients.length}`}>
              <div className="flex flex-col gap-2 border-b border-border p-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
                <div className="flex flex-wrap gap-2">
                  {filters.map((f) => (
                    <FilterChip key={f.key} selected={filter === f.key} onSelect={() => setFilter(f.key)}>
                      {`${f.label} (${(clients as Client[]).filter(f.test).length})`}
                    </FilterChip>
                  ))}
                </div>
                <SearchInput label="Search clients" placeholder="Search by business, owner or email" className="2xl:w-72" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              {filteredClients.length > 0 ? (
                <ClientList clients={filteredClients} actions={actions} />
              ) : (
                <div className="space-y-2 px-4 py-8 text-center">
                  <p className="text-sm text-text-secondary">No clients match.</p>
                  <Button variant="outline" size="sm" onClick={() => { setFilter('all'); setSearchQuery('') }}>Clear filters</Button>
                </div>
              )}
              <p className="border-t border-border px-4 py-3 text-xs text-text-secondary">Each client's data stays separate. Only your agency can open their dashboard.</p>
            </Panel>

            <LeadsByClient clients={clients as Client[]} className="flex-1" />
          </div>

          <div className="flex flex-col gap-4 max-xl:order-first">
            <AttentionPanel items={attention} actions={actions} />
            <RenewalsPanel clients={clients as Client[]} />
            <ClientsByPlan clients={clients as Client[]} className="flex-1" />
          </div>
        </div>
      </>
    )
  }

  return (
    <RoleGuard allowedTypes={['agency', 'super_admin']} allowedFeatures={['agency_management']}>
      {/* Cancels the layout's padding so the grey page colour reaches the edges. */}
      <div className="-m-2 flex flex-1 flex-col gap-3 bg-background p-3 sm:-m-3 sm:p-4 lg:-mx-10 lg:-my-4">
        <PageBar icon={Briefcase} title="Clients" action={addButton}>
          {summary && <p className="pb-2 text-sm text-text-secondary md:pb-3 md:text-center">{summary}</p>}
        </PageBar>

        {content()}

        <AddClientDialog
          open={isOnboardingOpen}
          onOpenChange={(open) => {
            setIsOnboardingOpen(open)
            if (!open) setOnboardingResult(null)
          }}
          value={newClient}
          onChange={setNewClient}
          onSubmit={handleOnboard}
          submitting={isSubmitting}
          result={onboardingResult}
          onCopy={() => {
            navigator.clipboard.writeText(onboardingResult?.link || '')
            toast({ title: "Copied", description: "Invitation link copied to clipboard." })
            setIsOnboardingOpen(false)
            setOnboardingResult(null)
          }}
        />

        <ConfirmDialog
          open={deleteModal.isOpen}
          onOpenChange={(open) => setDeleteModal((m) => ({ ...m, isOpen: open }))}
          title={`Delete ${deleteModal.clientName}?`}
          description="This permanently removes their workspace, leads and all their data."
          confirmLabel="Delete client"
          onConfirm={handleDeleteClient}
        />

        <ConfirmationModal
          isOpen={renewModal.isOpen}
          onOpenChange={(open) => setRenewModal((m) => ({ ...m, isOpen: open }))}
          onConfirm={handleRenewClient}
          variant="success"
          title="Renew plan"
          description={`Add 30 days to ${renewModal.clientName}'s current plan?`}
          confirmText="Renew plan"
        />

        <HistoryDialog
          open={historyModal.isOpen}
          onOpenChange={(open) => setHistoryModal((m) => ({ ...m, isOpen: open }))}
          clientName={historyModal.clientName}
          logs={historyModal.logs}
        />
      </div>
    </RoleGuard>
  )
}
