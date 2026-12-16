'use client'
import { WhatsAppIcon } from '@/components/ds'

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getLead, updateLead, updateLeadStage, deleteLead, getStages, teamApi } from '@/lib/api'
import { Lead, defaultStages } from '../types'
import { ChevronLeft, Phone, MessageCircle, Mail, MoreHorizontal, Pencil, Trash2, User, LayoutGrid, Clock, StickyNote, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Panel, toneStyles, type Tone } from '@/components/ui/panel'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { RoleGuard } from '@/components/RoleGuard'
import { EditLeadDialog } from '../components/dialogs/EditLeadDialog'
import { DeleteConfirmationDialog } from '../components/dialogs/DeleteConfirmationDialog'
import { toTelHref, toWhatsAppPhone } from '@/lib/phone'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { AssignedCard, ContactCard, LeadStatusCard, LeadSummaryCard } from '../components/detail/LeadSections'
import { ActivityCard, IntegrationsCard, NotesCard, TagsCard, TasksCard } from '../components/detail/LeadPanels'
import { UnderlineTabs } from '@/components/ui/underline-tabs'
import { useLeadDetail } from './useLeadDetail'
import { useLostReason } from '../components/dialogs/LostReasonDialog'

/** Tone-coloured action button shared by the toolbar and the mobile bar. */
function ActionButton({ tone, icon: Icon, label, tip, onClick, large }: {
  tone: Tone; icon: React.ElementType; label: string; tip?: string; onClick: () => void; large?: boolean
}) {
  const button = (
    <Button
      onClick={onClick}
      className={cn(
 'w-auto gap-1.5 border-transparent font-semibold shadow-sm hover:brightness-110',
        toneStyles[tone].solid,
        large ? 'h-11 flex-1 rounded-xl text-xs' : 'h-8 rounded-lg px-3.5 text-xs'
      )}
    >
      <Icon className={large ? 'h-[18px] w-[18px]' : 'h-3.5 w-3.5'} aria-hidden="true" />
      {label}
    </Button>
  )
  if (!tip) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent className="text-micro">{tip}</TooltipContent>
    </Tooltip>
  )
}

const SURFACE = 'flex-1 flex flex-col min-h-0 px-4 py-3 sm:px-0 sm:py-0'

export default function LeadDetailsPage() {
  const { id } = useParams()
  const router = useRouter()
  const [lead, setLead] = useState<Lead | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [isAssigning, setIsAssigning] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [showEditLead, setShowEditLead] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState({ isOpen: false })
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [tab, setTab] = useState<'overview' | 'activities' | 'notes' | 'tasks'>('overview')
  const detailApi = useLeadDetail(id ? Number(id) : null)
  const detail = detailApi.detail
  const [stageNames, setStageNames] = useState<string[]>(Object.keys(defaultStages))
  const [isChangingStage, setIsChangingStage] = useState(false)
  const [lostStages, setLostStages] = useState<string[]>([])
  const lostAsk = useLostReason()
  

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const data = await getLead(Number(id))
        setLead(data)
      } catch (error) {
        console.error('Failed to fetch lead:', error)
        toast.error("Failed to load lead details")
      } finally {
        setIsLoading(false)
      }
    }

    if (id) fetchLead()
  }, [id])

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const members = await teamApi.getMembers()
        setTeamMembers(members)
      } catch (e) {
        console.error('Failed to fetch team members:', (e as any)?.message || e)
      }
    }
    fetchTeam()
  }, [])

  const handleAssignAgent = async (agentId: string) => {
    if (!lead) return
    try {
      setIsAssigning(true)
      const updateData = agentId === 'unassigned' ? { user_id: null } : { user_id: parseInt(agentId) }
      await updateLead(lead.id, updateData)
      toast.success("Lead assigned successfully")
      const data = await getLead(lead.id)
      setLead(data)
    } catch (error) {
      console.error('Failed to assign lead:', error)
      toast.error("Failed to assign representative")
    } finally {
      setIsAssigning(false)
    }
  }

  useEffect(() => {
    getStages()
      .then((list) => { setLostStages(list.filter((st) => st.type === 'lost' || ['deal lost','lost','closed lost','disqualified'].includes(st.name.toLowerCase())).map((st) => st.name)); return list })
      .then((list) => list.length && setStageNames([...list].sort((a, b) => a.order - b.order).map((st) => st.name)))
      .catch(() => {})
  }, [])

  const handleStageChange = async (stage: string) => {
    if (!lead || stage === lead.stage) return
    let reason: string | undefined
    if (lostStages.includes(stage)) {
      const r = await lostAsk.ask(stage, lead.name)
      if (!r) return
      reason = r
    }
    try {
      setIsChangingStage(true)
      await updateLeadStage(lead.id, stage, undefined, reason)
      toast.success('Stage updated')
      setLead(await getLead(lead.id))
    } catch {
      toast.error('Failed to update stage')
    } finally {
      setIsChangingStage(false)
    }
  }

  const handleEdit = (lead: Lead) => {
    setEditingLead(lead)
    setShowEditLead(true)
  }

  const handleUpdateSubmit = async (updatedData: Lead | null) => {
    if (!updatedData) return
    try {
      setIsUpdating(true)
      const { id, ...data } = updatedData
      await updateLead(id, data as any)
      toast.success('Lead updated successfully')
      
      const freshLead = await getLead(id)
      setLead(freshLead)
      setEditingLead(null)
      setShowEditLead(false)
    } catch (error) {
      toast.error('Failed to update lead')
    } finally {
      setIsUpdating(false)
    }
  }

  const confirmDelete = async () => {
    if (!lead) return
    try {
      await deleteLead(lead.id)
      toast.success("Lead deleted successfully")
      router.push('/leads')
    } catch (error) {
      toast.error('Failed to delete lead')
    } finally {
      setDeleteConfirmation({ isOpen: false })
    }
  }

  const handleCall = () => {
    if (!lead?.phone) return;
    detailApi.logTouch('call');
    const a = document.createElement('a');
    a.href = toTelHref(lead.phone);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedField(fieldName)
    toast.success(`Copied ${fieldName} to clipboard`)
    setTimeout(() => setCopiedField(null), 2000)
  }

  if (isLoading) {
    return (
      <div className={cn(SURFACE, 'space-y-6 p-6')}>
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-6 w-36 rounded-md" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-4 border-b border-border py-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-48 rounded-md" />
            <Skeleton className="h-4 w-32 rounded-md" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className={cn(SURFACE, 'min-h-[400px] items-center justify-center p-8 text-center')}>
        <div className="mb-4 rounded-full bg-muted p-5 text-text-secondary">
          <User className="h-10 w-10" />
        </div>
        <h2 className="mb-1 font-heading text-xl font-bold text-foreground">Lead not found</h2>
        <p className="mb-4 max-w-sm text-xs text-text-secondary">The lead you are looking for might have been deleted or does not exist.</p>
        <Button onClick={() => router.push('/leads')} variant="brand" className="rounded-xl font-semibold">
          <ChevronLeft className="mr-1.5 h-4 w-4" /> Back to Leads
        </Button>
      </div>
    )
  }

  const openWhatsApp = () => { detailApi.logTouch('whatsapp'); window.open(`https://wa.me/${toWhatsAppPhone(lead.phone)}`, '_blank') }
  const tabs = [
    { value: 'overview' as const, label: 'Overview', icon: LayoutGrid },
    { value: 'activities' as const, label: 'Activities', icon: Clock },
    { value: 'notes' as const, label: 'Notes', icon: StickyNote, count: detail?.notes.length },
    { value: 'tasks' as const, label: 'Tasks', icon: ListChecks, count: detail?.tasks.filter((t) => !t.completed_at).length },
  ]

  return (
    <RoleGuard allowedFeatures={['leads']}>
      <div className={cn(SURFACE, 'overflow-hidden font-sans')}>
        <div className="flex shrink-0 items-center justify-between gap-2 px-1 pb-3">
          <Button variant="ghost" onClick={() => router.push('/leads')} className="h-8 w-auto gap-1.5 px-2 text-sm font-semibold">
            <ChevronLeft className="h-4 w-4" />
            Back to Leads
          </Button>

          <div className="flex items-center gap-2">
            <TooltipProvider>
              {lead.phone && (
                <div className="hidden items-center gap-2 sm:flex">
                  <ActionButton tone="success" icon={WhatsAppIcon} label="WhatsApp" tip="Send WhatsApp message" onClick={openWhatsApp} />
                  <ActionButton tone="info" icon={Phone} label="Call" tip="Call lead" onClick={handleCall} />
                </div>
              )}
              {lead.email && (
                <Button variant="subtle" asChild className="hidden h-8 w-auto gap-1.5 rounded-lg px-3 text-xs font-semibold sm:inline-flex">
                  <a href={`mailto:${lead.email}`} onClick={() => detailApi.logTouch('email')}><Mail className="h-3.5 w-3.5" />Email</a>
                </Button>
              )}
            </TooltipProvider>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="subtle" className="h-8 w-auto gap-1 rounded-lg px-3 text-xs font-semibold">
                  More <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                <DropdownMenuItem className="cursor-pointer gap-2 text-xs" onClick={() => handleEdit(lead)}><Pencil className="h-3.5 w-3.5" />Edit lead</DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive" onClick={() => setDeleteConfirmation({ isOpen: true })}><Trash2 className="h-3.5 w-3.5" />Delete lead</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto pb-24 sm:pb-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-4">
              <LeadSummaryCard lead={lead} score={detail?.score} onExpectedClose={async (d) => { if (await detailApi.setExpectedClose(d)) setLead(await getLead(lead.id)) }} copiedField={copiedField} onCopy={copyToClipboard} />
              <UnderlineTabs tabs={tabs} value={tab} onChange={setTab} />

              {tab === 'overview' && (
                <>
                  <div className="grid gap-4 xl:grid-cols-2">
                    <ContactCard lead={lead} onEdit={() => handleEdit(lead)} copiedField={copiedField} onCopy={copyToClipboard} onCall={handleCall} onWhatsApp={openWhatsApp} />
                    <NotesCard lead={lead} notes={detail?.notes ?? []} onAdd={detailApi.addNote} onRemove={detailApi.removeNote} />
                  </div>
                  <ActivityCard lead={lead} activities={detail?.activities ?? []} limit={4} onViewAll={() => setTab('activities')} />
                </>
              )}
              {tab === 'activities' && <ActivityCard lead={lead} activities={detail?.activities ?? []} />}
              {tab === 'notes' && <NotesCard full lead={lead} notes={detail?.notes ?? []} onAdd={detailApi.addNote} onRemove={detailApi.removeNote} />}
              {tab === 'tasks' && <TasksCard tasks={detail?.tasks ?? []} onAdd={detailApi.addTask} onToggle={detailApi.toggleTask} onRemove={detailApi.removeTask} />}
            </div>

            <aside className="min-w-0 space-y-4">
              <LeadStatusCard stage={lead.stage} stages={stageNames} onChange={handleStageChange} disabled={isChangingStage} />
              <AssignedCard lead={lead} members={teamMembers} onAssign={handleAssignAgent} disabled={isAssigning} />
              <TasksCard limit={4} tasks={detail?.tasks ?? []} onAdd={detailApi.addTask} onToggle={detailApi.toggleTask} onRemove={detailApi.removeTask} />
              <TagsCard tags={detail?.tags ?? []} onAdd={detailApi.addTag} onRemove={detailApi.removeTag} />
              <IntegrationsCard integrations={detail?.integrations ?? []} />
            </aside>
          </div>
        </div>

        {/* Mobile action bar */}
        {lead.phone && (
          <div className="fixed bottom-4 left-4 right-4 z-40 flex items-center gap-2 sm:hidden">
            <ActionButton large tone="success" icon={WhatsAppIcon} label="WhatsApp" onClick={openWhatsApp} />
            <ActionButton large tone="info" icon={Phone} label="Call" onClick={handleCall} />
          </div>
        )}

        {lostAsk.dialog}
        <EditLeadDialog
          isOpen={showEditLead}
          onOpenChange={setShowEditLead}
          lead={editingLead as any}
          setLead={setEditingLead as any}
          stages={defaultStages}
          isUpdating={isUpdating}
          onUpdate={handleUpdateSubmit as any}
          onCancel={() => setShowEditLead(false)}
        />

        <DeleteConfirmationDialog
          isOpen={deleteConfirmation.isOpen}
          onOpenChange={(isOpen: boolean) => setDeleteConfirmation({ isOpen })}
          leadName={lead.name}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteConfirmation({ isOpen: false })}
        />
      </div>
    </RoleGuard>
  )
}
