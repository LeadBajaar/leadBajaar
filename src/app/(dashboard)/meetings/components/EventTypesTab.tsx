'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  Search, Plus, MoreHorizontal, Link as LinkIcon, Trash2, Eye,
  Video, Phone, MapPin, Users, User, CalendarCheck, Sparkles,
  Share2, ExternalLink, X, Copy, Check, Pencil,
} from 'lucide-react'
import { toast } from 'sonner'
import { eventTypeService } from '@/services/event-types'
import { EventType } from '@/types/events'
import { useUser } from '@/contexts/UserContext'
import { cn } from '@/lib/utils'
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
      const data = await eventTypeService.getAll()
      setEventTypes(data || [])
    } catch (error) {
      toast.error('Failed to load events')
      setEventTypes([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const getBookingUrl = (eventType: EventType) => {
    // @ts-ignore - owner may not be strongly typed here
    const username = eventType.owner?.name?.toLowerCase().replace(/\s+/g, '-') || user?.name?.toLowerCase().replace(/\s+/g, '-')
    if (!username || typeof window === 'undefined') return '#'
    const identifier = eventType.slug || eventType.id
    return `${window.location.origin}/${username}/${identifier}`
  }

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

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden">
      <div className="flex-1 min-w-0 flex flex-col min-h-0">
        <div className="flex items-center gap-2 p-3 sm:p-4 border-b border-border shrink-0">
          <div className="relative w-full sm:w-[280px] md:w-[320px]">
            <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-text-tertiary" />
            <input
              placeholder="Search events"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 h-8 text-[12.5px] bg-card border border-border rounded-full focus:border-brand  text-foreground placeholder:text-text-tertiary outline-none transition-all shadow-sm"
            />
          </div>
          <Button variant="ghost"
            onClick={() => {
              if (!user?.name) { toast.error('User profile name is required to create an event.'); return }
              setIsTemplateModalOpen(true)
            }}
            className="h-8 px-3.5 flex items-center justify-center gap-1.5 crm-gradient-brand hover:brightness-105 text-[12px] font-extrabold rounded-full shadow-sm border border-transparent hover:scale-[1.05] active:scale-[0.95] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New event</span>
          </Button>
        </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 scrollbar-thin scrollbar-thumb-border">
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl bg-secondary" />)}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-6 shadow-inner">
                    <CalendarCheck className="h-8 w-8 text-text-tertiary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground ">
                    {eventTypes.length === 0 ? 'No events yet' : 'No matches'}
                  </h3>
                  <p className="text-sm text-text-secondary mt-2 max-w-xs mx-auto">
                    {eventTypes.length === 0 ? 'Create your first booking link to start scheduling meetings.' : 'Try a different search.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filtered.map(eventType => {
                    const locInfo = locationIcons[eventType.location] || locationIcons.video
                    const LocIcon = locInfo.icon
                    const isActive = eventType.active !== false
                    const isToggling = togglingId === eventType.id
                    return (
                      <div
                        key={eventType.id}
                        onClick={() => router.push(`/meetings/event-types/${eventType.id}`)}
                        className={cn(
 'group flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all duration-300 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md',
 'bg-card border-border hover:border-border '
                        )}
                      >
                        <div className={cn("flex items-center gap-3 w-full min-w-0", !isActive && "opacity-60")}>
                          <span
                            className={cn('h-2 w-2 rounded-full shrink-0', isActive ? 'bg-success' : 'bg-text-secondary')}
                            title={isActive ? 'Active' : 'Paused'}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold font-heading text-foreground truncate">{eventType.title}</p>
                            <p className="text-xs text-text-secondary mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-normal">
                              <span>{eventType.duration} min</span>
                              <span>·</span>
                              <span>{eventType.type === 'group' ? 'Group' : 'One-on-one'}</span>
                              <span className="hidden sm:inline">·</span>
                              <span className="hidden sm:flex items-center gap-1"><LocIcon className="h-3 w-3" />{locInfo.label}</span>
                              {!isActive && <span className="text-text-tertiary font-normal">· Paused</span>}
                            </p>
                          </div>
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-1.5 shrink-0 pl-5 sm:pl-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button variant="ghost"
                            disabled={isToggling}
                            onClick={() => toggleActive(eventType)}
                            className={cn(
 'h-7 text-[11px] px-2.5 border rounded-lg transition-all hover:scale-[1.03] active:scale-[0.97] cursor-pointer shadow-xs font-semibold',
                              isActive 
                                ? 'bg-card border-border text-foreground hover:bg-muted ' 
                                : 'bg-brand hover:bg-brand-hover text-white border-transparent'
                            )}
                          >
                            {isActive ? 'Turn off' : 'Turn on'}
                          </Button>
                          <Button variant="ghost"
                            onClick={(e) => copyLink(eventType, e)}
                            title="Copy booking link"
                            className={cn(
 "h-7 w-7 flex items-center justify-center rounded-[6px] border transition-all hover:scale-[1.05] active:scale-[0.95] cursor-pointer shadow-sm p-0",
                              copiedId === eventType.id
                                ? "bg-success border-success text-white hover:bg-success"
                                : "bg-card border-border text-foreground hover:bg-muted "
                            )}
                          >
                            {copiedId === eventType.id ? <Check className="h-3.5 w-3.5 text-white" /> : <Copy className="h-3.5 w-3.5" />}
                          </Button>
                          <Button variant="ghost"
                            onClick={() => openShareDialog(eventType)}
                            title="Share / Embed"
                            className="h-7 w-7 flex items-center justify-center rounded-[6px] border border-border bg-card hover:bg-muted transition-all hover:scale-[1.05] active:scale-[0.95] cursor-pointer shadow-sm p-0"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost"
                            onClick={() => viewLandingPage(eventType)}
                            title="Preview booking page"
                            className="h-7 w-7 flex items-center justify-center rounded-[6px] border border-border bg-card hover:bg-muted transition-all hover:scale-[1.05] active:scale-[0.95] cursor-pointer shadow-sm p-0"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-7 w-7 flex items-center justify-center rounded-[6px] border border-border bg-card hover:bg-muted transition-all hover:scale-[1.05] active:scale-[0.95] cursor-pointer shadow-sm p-0">
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-card border border-border shadow-md rounded-xl p-1.5">
                              <DropdownMenuItem onClick={() => router.push(`/meetings/event-types/${eventType.id}`)} className="cursor-pointer gap-2 rounded-lg py-2">
                                <Pencil className="h-3.5 w-3.5" /> Edit event
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={(e) => copyLink(eventType, e as any)} className="cursor-pointer gap-2 rounded-lg py-2">
                                {copiedId === eventType.id ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />} 
                                {copiedId === eventType.id ? <span className="text-success font-bold">Copied!</span> : "Copy link"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-muted my-1" />
                              <DropdownMenuItem onClick={() => setDeleteTarget(eventType)} className="cursor-pointer gap-2 text-destructive focus:text-destructive rounded-lg py-2 hover:bg-destructive-bg ">
                                <Trash2 className="h-3.5 w-3.5" /> Delete event
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
      </div>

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
                  <Button
                    size="sm"
                    onClick={() => copyLink(selectedEventType)}
                    className={cn(
 "h-9 px-4 shrink-0 rounded-lg text-xs transition-colors",
                      copiedId === selectedEventType.id
                        ? "bg-success hover:bg-success text-white"
                        : "bg-[var(--lb-navy)] hover:opacity-90 text-white"
                    )}
                  >
                    {copiedId === selectedEventType.id ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                    {copiedId === selectedEventType.id ? "Copied!" : "Copy"}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 border-border bg-card hover:bg-muted rounded-lg h-9 text-xs font-medium"
                    onClick={() => setActiveShareTab('preview')}
                  >
                    <Eye className="mr-2 h-3.5 w-3.5" />
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-border bg-card hover:bg-muted rounded-lg h-9 text-xs font-medium"
                    onClick={() => {
                      const url = getBookingUrl(selectedEventType)
                      window.open(url.replace(window.location.origin, ''), '_blank')
                    }}
                  >
                    <ExternalLink className="mr-2 h-3.5 w-3.5" />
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
                  <div className="w-full p-4 text-foreground font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed break-words h-[140px] overflow-y-auto">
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
                      className={cn(
 "shadow-sm border-border text-xs h-7 px-2 transition-colors",
                        copiedId === 'embed'
                          ? "bg-success-bg text-success border-success-border hover:bg-success-bg hover:text-success"
                          : "bg-card hover:bg-secondary"
                      )}
                    >
                      {copiedId === 'embed' ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />} 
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
    </div>
  )
}
