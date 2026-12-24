'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ActionMenu, Button, Panel, ScreenState, SearchInput, Toggle } from '@/components/ds'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'
import {
  Plus, Link as LinkIcon, Trash2, Eye, Video, Phone, MapPin,
  Share2, ExternalLink, Copy, Check, Pencil,
} from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { eventTypeService } from '@/services/event-types'
import { EventType } from '@/types/events'
import { useUser } from '@/contexts/UserContext'
import { cn } from '@/lib/utils'
import { bookingUrl } from '../bookingUrl'
import { DeleteConfirmationModal } from '@/components/shared/DeleteConfirmationModal'
import { EventTemplateSelectionModal } from '@/components/meetings/EventTemplateSelectionModal'
import { EVENT_TEMPLATES } from '@/constants/event-templates'
import { buildDraftFromWizardAnswers, WIZARD_DRAFT_STORAGE_KEY, WizardAnswers } from '@/lib/eventTypeWizard'

const DEFAULT_ANSWERS: WizardAnswers = {
  purpose: 'consultation',
  duration: 30,
  format: 'one_on_one',
  location: 'video',
  schedulePattern: 'wide_open',
  notice: 'one_day',
  buffer: 'none',
  dailyCap: 'none',
  extraQuestions: [],
  bookingWindowDays: 60,
}

const locationIcons: Record<string, { icon: any; label: string }> = {
  video: { icon: Video, label: 'Video Call' },
  phone: { icon: Phone, label: 'Phone Call' },
 'in-person': { icon: MapPin, label: 'In Person' },
}

export const EventTypesTab = () => {
  const router = useRouter()
  const { user } = useUser()
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [togglingId, setTogglingId] = useState<string | number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<EventType | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [activeShareTab, setActiveShareTab] = useState('link')
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null)
  const [copiedId, setCopiedId] = useState<string | number | null>(null)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)

  const load = async () => {
    try {
      setLoading(true)
      setFailed(false)
      const data = await eventTypeService.getAll()
      setEventTypes(data || [])
    } catch (error) {
      toast.error('Failed to load events')
      setEventTypes([])
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const getBookingUrl = (eventType: EventType) => bookingUrl(eventType, user?.name)

  const copyLink = (eventType: EventType, e?: React.MouseEvent) => {
    e?.stopPropagation()
    navigator.clipboard.writeText(getBookingUrl(eventType))
    setCopiedId(eventType.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const openShareDialog = (eventType: EventType) => {
    setSelectedEventType(eventType)
    setActiveShareTab('link')
    setShowShareDialog(true)
  }

  const viewLandingPage = (eventType: EventType) => {
    setSelectedEventType(eventType)
    setActiveShareTab('preview')
    setShowShareDialog(true)
  }

  const toggleActive = async (eventType: EventType) => {
    const nextActive = !eventType.active
    setTogglingId(eventType.id)
    // Optimistic update — flip it back if the request fails.
    setEventTypes(prev => prev.map(et => et.id === eventType.id ? { ...et, active: nextActive } : et))
    try {
      await eventTypeService.update(eventType.id, { active: nextActive })
      toast.success(nextActive ? 'Event turned on' : 'Event turned off')
    } catch (error) {
      setEventTypes(prev => prev.map(et => et.id === eventType.id ? { ...et, active: !nextActive } : et))
      toast.error('Failed to update event')
    } finally {
      setTogglingId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setIsDeleting(true)
      await eventTypeService.delete(deleteTarget.id)
      setEventTypes(prev => prev.filter(et => et.id !== deleteTarget.id))
      toast.success('Event deleted')
      setDeleteTarget(null)
    } catch (error) {
      toast.error('Failed to delete event')
    } finally {
      setIsDeleting(false)
    }
  }

  const startCreate = (mode: 'guided' | 'one_on_one' | 'group') => {
    if (!user?.name) { toast.error('User profile name is required to create an event.'); return }
    if (mode === 'guided') router.push('/meetings/event-types/wizard')
    else router.push(`/meetings/event-types/new?type=${mode}`)
  }

  const filtered = eventTypes.filter(et => et.title.toLowerCase().includes(search.toLowerCase()))

  const openTemplates = () => {
    if (!user?.name) { toast.error('User profile name is required to create an event.'); return }
    setIsTemplateModalOpen(true)
  }

  const list = () => {
    if (loading) return <ScreenState bare kind="loading" />
    if (failed) return <ScreenState bare kind="error" title="Could not load your booking links" onAction={load} />
    if (filtered.length === 0) {
      return (
        <>
          {eventTypes.length === 0
            ? <ScreenState bare kind="empty" title="No booking links yet" text="Create your first link so people can book a meeting with you." actionLabel="Choose a template" onAction={openTemplates} />
            : <ScreenState bare kind="empty" title="No matches" text="Try a different search." actionLabel="Clear search" onAction={() => setSearch('')} />}
        </>
      )
    }
    return (
      <ul className="divide-y divide-border">
        {filtered.map(eventType => {
          const locInfo = locationIcons[eventType.location] || locationIcons.video
          const LocIcon = locInfo.icon
          const isActive = eventType.active !== false
          const copied = copiedId === eventType.id
          const edit = () => router.push(`/meetings/event-types/${eventType.id}`)
          return (
            <li key={eventType.id} className="flex flex-col gap-2 px-4 py-3 hover:bg-muted md:flex-row md:items-center">
              <button type="button" onClick={edit} className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" title="Colour used for this link's meetings" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: eventType.color || '#4f46e5' }} />
                  <span className="block truncate text-sm font-semibold text-foreground">{eventType.title}</span>
                </span>
                <span className="flex flex-wrap items-center gap-x-2 text-xs text-text-secondary">
                  <span>{eventType.duration} min</span>
                  <span>{eventType.type === 'group' ? 'Group' : 'One-on-one'}</span>
                  <span className="flex items-center gap-1"><LocIcon className="h-3.5 w-3.5" aria-hidden="true" />{locInfo.label}</span>
                  {eventType.created_at && <span>Created {format(new Date(eventType.created_at), 'dd MMM yyyy, h:mm a')}</span>}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-auto w-24">
                  <Toggle label={isActive ? 'Active' : 'Paused'} checked={isActive} disabled={togglingId === eventType.id} onCheckedChange={() => toggleActive(eventType)} />
                </span>
                <Button variant="outline" size="sm" onClick={() => copyLink(eventType)}>
                  {copied ? <Check aria-hidden="true" className="text-success" /> : <Copy aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy link'}
                </Button>
                <Button variant="outline" size="icon" aria-label={`Share or embed ${eventType.title}`} title="Share or embed" onClick={() => openShareDialog(eventType)}>
                  <Share2 aria-hidden="true" />
                </Button>
                <Button variant="outline" size="icon" aria-label={`Preview ${eventType.title}`} title="Preview booking page" onClick={() => viewLandingPage(eventType)}>
                  <Eye aria-hidden="true" />
                </Button>
                <ActionMenu
                  label={`More actions for ${eventType.title}`}
                  items={[
                    { label: 'Edit event', icon: Pencil, onSelect: edit },
                    { label: 'Delete event', icon: Trash2, danger: true, onSelect: () => setDeleteTarget(eventType) },
                  ]}
                />
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <Panel title="Booking links" note={loading || failed ? undefined : `${filtered.length} of ${eventTypes.length}`} className="shrink-0 xl:min-h-0 xl:shrink">
        <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput label="Search booking links" placeholder="Search booking links" className="sm:w-72" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button onClick={openTemplates}><Plus aria-hidden="true" />New booking link</Button>
        </div>
        <div className="custom-scrollbar min-h-0 overflow-y-auto">{list()}</div>
      </Panel>

      <DeleteConfirmationModal
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
        onConfirm={confirmDelete}
        title="Delete Booking Link"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This will permanently remove the booking link and prevent new bookings. Past and upcoming meetings will remain in your history.`}
        isLoading={isDeleting}
      />

      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className={cn("w-full bg-card border-border p-6 rounded-xl shadow-lg transition-all duration-300", activeShareTab === 'preview' ? "sm:max-w-4xl" : "sm:max-w-md")}>
          <DialogHeader className="text-left space-y-1 mb-2">
            <DialogTitle className="text-lg font-bold text-foreground">Share Booking Link</DialogTitle>
            <DialogDescription className="text-sm text-text-secondary">
              Send this link or embed it on your website.
            </DialogDescription>
          </DialogHeader>

          {selectedEventType && (
            <Tabs value={activeShareTab} onValueChange={setActiveShareTab} className="mt-2 w-full min-w-0">
              <TabsList className="grid w-full grid-cols-3 mb-4 bg-muted">
                <TabsTrigger value="link">Share Link</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="embed">Embed</TabsTrigger>
              </TabsList>
              
              <TabsContent value="link" className="space-y-4">
                <div className="flex gap-2 items-center">
                  <div className="relative flex-1 min-w-0">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <LinkIcon className="h-3.5 w-3.5 text-text-tertiary" />
                    </div>
                    <div className="w-full text-xs font-medium bg-muted border border-border rounded-lg h-9 leading-9 pl-9 pr-3 text-foreground truncate block">
                      {getBookingUrl(selectedEventType)}
                    </div>
                  </div>
                  <Button size="sm" className="shrink-0" onClick={() => copyLink(selectedEventType)}>
                    {copiedId === selectedEventType.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copiedId === selectedEventType.id ? "Copied!" : "Copy"}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setActiveShareTab('preview')}>
                    <Eye aria-hidden="true" />
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      const url = getBookingUrl(selectedEventType)
                      window.open(url.replace(window.location.origin, ''), '_blank')
                    }}
                  >
                    <ExternalLink aria-hidden="true" />
                    Open in Tab
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="preview" className="space-y-4 mt-0 h-[60vh] min-h-[500px]">
                <iframe 
                  src={`${getBookingUrl(selectedEventType)}?embed=true`}
                  className="w-full h-full border-0 rounded-xl shadow-inner bg-muted "
                  title="Preview Booking Page"
                />
              </TabsContent>

              <TabsContent value="embed" className="space-y-4 mt-0">
                <div className="relative group rounded-lg overflow-hidden border border-border bg-muted">
                  <div className="w-full p-4 text-foreground font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed break-words h-[140px] overflow-y-auto">
                    {`<div style="width: 100%; display: flex; justify-content: center;">\n  <iframe \n    src="${getBookingUrl(selectedEventType)}?embed=true"\n    width="100%"\n    height="600"\n    style="max-width: 820px; min-height: 600px; border: none; background: transparent;"\n    loading="lazy"\n    title="LeadBajaar Booking Calendar"\n  ></iframe>\n</div>`}
                  </div>
                  <div className="absolute top-2 right-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const embedCode = `<div style="width: 100%; display: flex; justify-content: center;">\n  <iframe \n    src="${getBookingUrl(selectedEventType)}?embed=true" \n    width="100%" \n    height="600" \n    style="max-width: 820px; min-height: 600px; border: none; background: transparent;" \n    loading="lazy"\n    title="LeadBajaar Booking Calendar"\n  ></iframe>\n</div>`
                        navigator.clipboard.writeText(embedCode)
                        setCopiedId('embed')
                        setTimeout(() => setCopiedId(null), 2000)
                      }}
                    >
                      {copiedId === 'embed' ? <Check aria-hidden="true" className="text-success" /> : <Copy aria-hidden="true" />}
                      {copiedId === 'embed' ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <EventTemplateSelectionModal
        isOpen={isTemplateModalOpen}
        onOpenChange={setIsTemplateModalOpen}
        onSelectTemplate={(templateId) => {
          setIsTemplateModalOpen(false)
          if (templateId === 'scratch') {
            router.push('/meetings/event-types/wizard')
          } else if (templateId === 'one_on_one') {
            router.push('/meetings/event-types/new?type=one_on_one')
          } else if (templateId === 'group') {
            router.push('/meetings/event-types/new?type=group')
          } else {
            const template = EVENT_TEMPLATES.find(t => t.id === templateId)
            if (template) {
              if (template.fullPayload) {
                const templateName = template.name.replace('{{userName}}', user?.name || 'Your Name');
                const draft = {
                    ...template.fullPayload,
                    title: templateName,
                    description: template.description
                }
                sessionStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify(draft))
                router.push(`/meetings/event-types/new?type=${template.fullPayload.type || 'one_on_one'}`)
              } else {
                const finalAnswers = { ...DEFAULT_ANSWERS, ...template.answers } as WizardAnswers
                const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
                const draft = buildDraftFromWizardAnswers(finalAnswers, timezone)
                sessionStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify(draft))
                router.push(`/meetings/event-types/new?type=${finalAnswers.format}`)
              }
            } else {
              router.push(`/meetings/event-types/wizard?templateId=${templateId}`)
            }
          }
        }}
      />
    </>
  )
}
