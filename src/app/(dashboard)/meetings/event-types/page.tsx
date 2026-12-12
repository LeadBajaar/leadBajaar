'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Clock, Video, MapPin, Phone, Users,
  Link as LinkIcon, Plus, Calendar, Copy, ExternalLink,
  ChevronRight, MoreHorizontal, Globe2, Trash2, Edit2, Share2,
  CalendarCheck, ArrowRight, Zap, X, AlertCircle, Loader2, ArrowLeft, Sparkles
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { PageHeader } from "@/components/page-header/PageHeader";

import { EventTemplateSelectionModal } from "@/components/meetings/EventTemplateSelectionModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EVENT_TEMPLATES } from "@/constants/event-templates"
import { WIZARD_DRAFT_STORAGE_KEY, buildDraftFromWizardAnswers } from "@/lib/eventTypeWizard"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { eventTypeService } from '@/services/event-types'
import { EventType } from '@/types/events'
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from '@/lib/utils'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUser } from '@/contexts/UserContext'

const locationIcons = {
  video: { icon: Video, label: 'Video Call', color: 'text-primary', bg: 'bg-brand-soft ' },
  phone: { icon: Phone, label: 'Phone Call', color: 'text-success', bg: 'bg-success-bg ' },
 'in-person': { icon: MapPin, label: 'In Person', color: 'text-purple', bg: 'bg-purple-bg ' }
}

export default function EventTypesPage() {
  const router = useRouter()
  const { user } = useUser()
  const [eventTypes, setEventTypes] = useState<EventType[]>([])
  const [loading, setLoading] = useState(true)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [typeToDelete, setTypeToDelete] = useState<string | number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)

  useEffect(() => {
    const loadEventTypes = async () => {
      try {
        setLoading(true)
        const data = await eventTypeService.getAll()
        const processedData = (data || []).map(eventType => ({
          ...eventType,
          teamMembers: eventType.teamMembers || [],
          questions: eventType.questions || [],
          location: eventType.location || 'video'
        }))
        setEventTypes(processedData)
      } catch (error) {
        console.error('Error loading event types:', error)
        toast.error("Failed to load event types")
        setEventTypes([])
      } finally {
        setLoading(false)
      }
    }

    loadEventTypes()
  }, [])

  const getBookingUrl = (eventType: EventType) => {
    // If owner name exists, format it nicely, otherwise use the logged-in user's name
    // @ts-ignore - owner might not be strongly typed here
    const username = eventType.owner?.name?.toLowerCase().replace(/\s+/g, '-') || user?.name?.toLowerCase().replace(/\s+/g, '-');
    if (!username) return '#';
    
    const identifier = eventType.slug || eventType.id;
    return `${window.location.origin}/${username}/${identifier}`;
  };

  const copyBookingLink = (eventType: EventType) => {
    const bookingLink = getBookingUrl(eventType);
    navigator.clipboard.writeText(bookingLink)
    toast.success("Booking link copied to clipboard")
  }

  const openPreview = (eventType: EventType) => {
    // We can just use the absolute URL for window.open
    const url = getBookingUrl(eventType);
    // Convert to relative path for window.open so we don't have issues with base URL 
    const relativePath = url.replace(window.location.origin, '');
    window.open(relativePath, '_blank')
  }

  const deleteEventType = async () => {
    if (!typeToDelete) return
    try {
      setIsDeleting(true)
      await eventTypeService.delete(typeToDelete)
      setEventTypes(eventTypes.filter(et => et.id !== typeToDelete))
      toast.success("Event type deleted successfully")
      setShowDeleteDialog(false)
    } catch (error) {
      toast.error("Failed to delete event type")
    } finally {
      setIsDeleting(false)
      setTypeToDelete(null)
    }
  }

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden gap-4 sm:gap-5">

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <PageHeader
        title="Event Types"
        description="Configure your availability and booking page settings"
        icon={<Zap className="h-4 w-4 sm:h-5 sm:w-5 text-brand fill-[var(--crm-accent)]" />}
        breadcrumbs={
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.push('/meetings')} 
            className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 border-border bg-muted rounded-full hover:bg-secondary transition-all active:scale-95 text-text-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/api/auth/google'}
              className="flex-1 sm:flex-none h-9 border-border bg-muted text-foreground hover:bg-secondary gap-1.5 px-2 sm:px-4"
            >
              <Calendar className="h-4 w-4 text-text-secondary" />
              <span className="hidden sm:inline">Connect Google Calendar</span>
              <span className="sm:hidden">Calendar</span>
            </Button>
            <Button variant="ghost"
              onClick={() => {
                if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                setIsTemplateModalOpen(true)
              }}
              className="flex-1 sm:flex-none h-9 crm-gradient-brand hover:brightness-105 gap-1.5 shadow-sm px-3.5 sm:px-4 rounded-full font-extrabold border border-transparent hover:scale-[1.05] active:scale-[0.95] transition-all cursor-pointer flex items-center justify-center w-auto"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline ml-1.5">New Event Type</span>
              <span className="sm:hidden ml-1.5">New Event</span>
            </Button>
          </>
        }
      />

      {/* ── Content ──────────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-[var(--crm-border)] pb-10 px-1">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="border-border bg-card shadow-sm overflow-hidden animate-pulse">
                <CardHeader className="pb-3">
                  <Skeleton className="h-6 w-3/4 mb-2 bg-secondary" />
                  <Skeleton className="h-4 w-1/2 bg-secondary" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-4 w-full bg-secondary" />
                  <Skeleton className="h-4 w-2/3 bg-secondary" />
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-6 w-20 rounded-full bg-secondary" />
                    <Skeleton className="h-6 w-20 rounded-full bg-secondary" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : eventTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-muted rounded-2xl border-2 border-dashed border-border">
            <div className="h-16 w-16 rounded-2xl bg-card flex items-center justify-center mb-6 shadow-sm border border-border rotate-6">
              <CalendarCheck className="h-8 w-8 text-brand" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No event types yet</h3>
            <p className="text-sm text-text-secondary mt-2 max-w-xs mx-auto mb-8">
              Create your first event type to start scheduling meetings and automating your booking process.
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 crm-gradient-brand hover:brightness-105 gap-2 px-6 shadow-md rounded-full font-extrabold hover:scale-[1.05] active:scale-[0.95] transition-all cursor-pointer flex items-center justify-center w-auto">
                  <Plus className="h-4 w-4" />
                  Create your first event
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-64 bg-card">
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/wizard')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-brand" /><span className="font-medium">Guided Setup</span></div>
                  <span className="text-xs text-text-secondary">Answer a few questions and we'll set it up</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/new?type=one_on_one')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Users className="h-4 w-4" /><span className="font-medium">One-on-One Event</span></div>
                  <span className="text-xs text-text-secondary">Good for coffee chats, 1:1 interviews, etc.</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/new?type=group')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Video className="h-4 w-4" /><span className="font-medium">Group Event</span></div>
                  <span className="text-xs text-text-secondary">Good for webinars, online classes, etc.</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
            {eventTypes.map((eventType) => {
              const loc = locationIcons[eventType.location as keyof typeof locationIcons] || locationIcons.video
              return (
                <Card key={eventType.id} className="group relative border border-border shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-border transition-all duration-300 bg-card flex flex-col rounded-xl overflow-visible">
                  {/* Status Indicator (Top Bar) */}
                  <div 
                    className="h-1.5 w-full transition-all duration-300 rounded-t-xl opacity-80 group-hover:opacity-100" 
                    style={{ backgroundColor: eventType.color || 'var(--crm-accent)' }} 
                  />

                  <CardContent className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-3 relative z-50">
                      <div className={cn("p-1.5 rounded-lg border transition-all duration-300 group-hover:scale-110", loc.bg, "border-transparent group-hover:border-current shadow-sm")}>
                        <loc.icon className={cn("h-4 w-4", loc.color)} />
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-secondary rounded-md">
                            <MoreHorizontal className="h-4 w-4 text-text-tertiary" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-card shadow-xl border-border p-1.5 rounded-xl z-[9999] relative">
                          <DropdownMenuItem asChild className="rounded-lg focus:bg-secondary focus:text-[var(--crm-primary)] cursor-pointer">
                            <Link href={`/meetings/event-types/${eventType.id}`} className="flex items-center gap-2 w-full text-text-secondary">
                              <Edit2 className="h-4 w-4" /> Edit Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setSelectedEventType(eventType); setShowShareDialog(true); }} className="rounded-lg focus:bg-secondary focus:text-[var(--crm-primary)] cursor-pointer flex items-center gap-2 text-text-secondary">
                            <LinkIcon className="h-4 w-4" /> Share Link
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openPreview(eventType)} className="rounded-lg focus:bg-secondary focus:text-[var(--crm-primary)] cursor-pointer flex items-center gap-2 text-text-secondary">
                            <ExternalLink className="h-4 w-4" /> Preview Live
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[var(--crm-border)] mx-1" />
                          <DropdownMenuItem onClick={() => { setTypeToDelete(eventType.id); setShowDeleteDialog(true); }} className="rounded-lg focus:bg-destructive-bg focus:text-destructive cursor-pointer flex items-center gap-2 text-destructive ">
                             <Trash2 className="h-4 w-4" /> Delete Event
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex-1 mt-1 relative z-10">
                      <h3 className="font-bold text-base text-foreground line-clamp-1 group-hover:text-text-tertiary transition-colors">
                        {eventType.title}
                      </h3>
                      <p className="text-xs text-text-secondary mt-1 line-clamp-1 font-medium">
                        {eventType.description || "No description provided."}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="flex items-center text-[11px] font-bold text-text-tertiary gap-1 px-2.5 py-0.5 rounded-full bg-muted shadow-sm">
                          <Clock className="h-3 w-3 text-text-tertiary" />
                          {eventType.duration} Min
                        </div>
                        <div className="flex items-center text-[11px] font-bold text-text-tertiary gap-1 px-2.5 py-0.5 rounded-full bg-muted shadow-sm">
                          <Users className="h-3 w-3 text-text-tertiary" />
                          {eventType.type === 'group' ? 'Group Event' : '1-on-1'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border flex items-center justify-between relative z-10">
                      <Button variant="ghost"
                        onClick={() => { setSelectedEventType(eventType); setShowShareDialog(true); }}
                        className="text-xs font-extrabold text-brand flex items-center gap-1.5 hover:underline cursor-pointer p-0 h-auto w-auto"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share / Embed
                      </Button>

                      <Link href={`/meetings/event-types/${eventType.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 group/btn text-text-secondary hover:text-brand hover:bg-muted -mr-2 font-extrabold"
                        >
                          Modify <ArrowRight className="h-3.5 w-3.5 ml-1.5 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {/* Add New Card Slot */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="group h-full border-2 border-dashed border-border rounded-2xl p-4 flex flex-col items-center justify-center gap-3 hover:border-transparent hover:bg-muted transition-all duration-300 cursor-pointer min-h-[160px] bg-card shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-md">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <Plus className="h-5 w-5 text-text-secondary group-hover:text-white" />
                  </div>
                  <div className="text-center">
                    <p className="font-extrabold text-foreground ">Add Event Type</p>
                    <p className="text-xs text-text-secondary mt-1 font-medium">Create a new scheduling card</p>
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-64 bg-card">
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/wizard')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-brand" /><span className="font-medium">Guided Setup</span></div>
                  <span className="text-xs text-text-secondary">Answer a few questions and we'll set it up</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/new?type=one_on_one')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Users className="h-4 w-4" /><span className="font-medium">One-on-One Event</span></div>
                  <span className="text-xs text-text-secondary">Good for coffee chats, 1:1 interviews, etc.</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  if (!user?.name) { toast.error("User profile name is required to create an event type."); return; }
                  router.push('/meetings/event-types/new?type=group')
                }} className="cursor-pointer flex flex-col items-start py-2.5 gap-0.5">
                  <div className="flex items-center gap-2"><Video className="h-4 w-4" /><span className="font-medium">Group Event</span></div>
                  <span className="text-xs text-text-secondary font-medium">Good for webinars, online classes, etc.</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-xl w-full bg-card border border-border p-6 sm:p-8 rounded-[24px] shadow-2xl">
          <DialogHeader className="text-left space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-destructive-bg flex items-center justify-center border border-destructive shadow-sm">
              <Share2 className="h-5 w-5 text-brand" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground ">Share Booking Link</DialogTitle>
              <DialogDescription className="text-sm text-text-secondary mt-1.5 font-medium">
                Send this link to clients or colleagues to let them see your availability and book a slot instantly.
              </DialogDescription>
            </div>
          </DialogHeader>

          {selectedEventType && (
            <Tabs defaultValue="link" className="mt-8">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="link">Share Link</TabsTrigger>
                <TabsTrigger value="embed">Embed Code</TabsTrigger>
              </TabsList>
              
              <TabsContent value="link" className="space-y-6">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <LinkIcon className="h-4 w-4 text-text-tertiary group-focus-within:text-brand transition-colors" />
                  </div>
                  <div className="w-full text-sm font-semibold bg-muted border border-border rounded-2xl p-4 pl-11 pr-24 text-foreground break-all selection:bg-brand">
                    {getBookingUrl(selectedEventType)}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const bookingLink = getBookingUrl(selectedEventType);
                      navigator.clipboard.writeText(bookingLink)
                      toast.success("Link copied to clipboard.")
                    }}
                    className="absolute right-2 top-2 h-10 px-4 bg-card shadow-sm border border-border rounded-xl hover:bg-muted text-foreground font-extrabold"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button variant="ghost"
                    className="flex-1 crm-gradient-brand hover:brightness-105 rounded-2xl h-12 font-extrabold shadow-md border border-transparent hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer flex items-center justify-center gap-2 w-auto"
                    onClick={() => openPreview(selectedEventType)}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Preview Booking Page
                  </Button>
                  <Button
                    variant="outline"
                    className="h-12 w-12 rounded-2xl p-0 border-border bg-card hover:bg-muted text-foreground font-extrabold"
                    onClick={() => setShowShareDialog(false)}
                  >
                    <X className="h-5 w-5 text-text-secondary" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="embed" className="space-y-6 mt-0">
                <div className="relative group rounded-2xl overflow-hidden border border-border ">
                  <div className="w-full bg-muted p-5 text-foreground font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed break-words">
                    {`<div style="width: 100%; display: flex; justify-content: center;">
  <iframe 
    src="${getBookingUrl(selectedEventType)}?embed=true"
    width="100%"
    height="600"
    style="max-width: 820px; 
           min-height: 600px; 
           border: none; 
           background: transparent;"
    loading="lazy"
    title="LeadBajaar Booking Calendar"
  ></iframe>
</div>`}
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const embedCode = `<div style="width: 100%; display: flex; justify-content: center;">\n  <iframe \n    src="${getBookingUrl(selectedEventType)}?embed=true" \n    width="100%" \n    height="600" \n    style="max-width: 820px; min-height: 600px; border: none; background: transparent;" \n    loading="lazy"\n    title="LeadBajaar Booking Calendar"\n  ></iframe>\n</div>`
                        navigator.clipboard.writeText(embedCode)
                        toast.success("Embed code copied to clipboard.")
                      }}
                      className="h-8 px-3 bg-card shadow-sm border border-border rounded-lg hover:bg-muted text-foreground font-extrabold"
                    >
                      <Copy className="h-3.5 w-3.5 mr-1.5" />
                      Copy Code
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-text-secondary text-center pb-2 font-medium">
                  Copy and paste this HTML snippet into your website to embed the calendar directly onto your page.
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmationModal
        isOpen={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={deleteEventType}
        title="Delete Event Type"
        description="Are you sure you want to delete this event type? This action cannot be undone."
        isLoading={isDeleting}
      />

      <EventTemplateSelectionModal
        isOpen={isTemplateModalOpen}
        onOpenChange={setIsTemplateModalOpen}
        onSelectTemplate={(templateId) => {
          setIsTemplateModalOpen(false)
          if (templateId === 'scratch') {
            router.push('/meetings/event-types/wizard')
          } else {
            const template = EVENT_TEMPLATES.find(t => t.id === templateId)
            if (template?.fullPayload) {
                const templateName = template.name.replace('{{userName}}', user?.name || 'Your Name');
                const draft = {
                    ...template.fullPayload,
                    title: templateName,
                    description: template.description
                }
                sessionStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify(draft))
                router.push(`/meetings/event-types/new?type=${template.fullPayload.type || 'one_on_one'}`)
            } else {
                router.push(`/meetings/event-types/wizard?templateId=${templateId}`)
            }
          }
        }}
      />
    </div>
  )
}
