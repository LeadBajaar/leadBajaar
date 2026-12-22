'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Loader2, CheckCircle2, AlertCircle, Send, Copy, Zap,
    Terminal, RefreshCw, Info, Play, Globe, User, ShoppingCart, Eye, Plus,
    Database, Activity
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { integrationApi } from '@/lib/api'
import { CreatePixelModal } from './CreatePixelModal'
import { PUBLIC_API_BASE_URL } from '@/lib/config'

interface Pixel {
    id: number
    pixel_id: string
    name: string
    ad_account_id: string
    is_active: boolean
}

interface TestLog {
    id: string
    timestamp: string
    event_name: string
    pixel_id: string
    status: 'success' | 'failed' | 'pending'
    event_id: string
    meta_response?: any
    error?: string
    is_browser?: boolean
    is_capi?: boolean
}

/** Events Meta understands, grouped so the list stays short to scan. `value` events carry an amount. */
const EVENT_GROUPS: { title: string; events: { value: string; label: string; hint: string; amount?: boolean; source?: string }[] }[] = [
    {
        title: 'Your CRM funnel',
        events: [
            { value: 'Lead', label: 'Lead', hint: 'A new lead was added' },
            { value: 'LeadQualified', label: 'Qualified', hint: 'A meeting was booked', source: 'system_generated' },
            { value: 'Purchase', label: 'Purchase', hint: 'A deal was won', amount: true, source: 'system_generated' },
        ],
    },
    {
        title: 'Forms and contact',
        events: [
            { value: 'Contact', label: 'Contact', hint: 'Someone got in touch' },
            { value: 'Schedule', label: 'Schedule', hint: 'A meeting or visit was booked' },
            { value: 'SubmitApplication', label: 'Submit application', hint: 'An application was sent' },
            { value: 'CompleteRegistration', label: 'Registration', hint: 'Someone signed up' },
        ],
    },
    {
        title: 'Website and store',
        events: [
            { value: 'PageView', label: 'Page view', hint: 'A page was opened' },
            { value: 'ViewContent', label: 'View content', hint: 'A product or page was viewed' },
            { value: 'Search', label: 'Search', hint: 'Something was searched' },
            { value: 'FindLocation', label: 'Find location', hint: 'A store or branch was looked up' },
            { value: 'CustomizeProduct', label: 'Customize product', hint: 'A product was customized' },
            { value: 'AddToWishlist', label: 'Add to wishlist', hint: 'An item was saved', amount: true },
            { value: 'AddToCart', label: 'Add to cart', hint: 'An item was added to the cart', amount: true },
            { value: 'InitiateCheckout', label: 'Start checkout', hint: 'Checkout was started', amount: true },
            { value: 'AddPaymentInfo', label: 'Add payment info', hint: 'Payment details were entered', amount: true },
        ],
    },
    {
        title: 'Plans and giving',
        events: [
            { value: 'Subscribe', label: 'Subscribe', hint: 'A paid plan was started', amount: true },
            { value: 'StartTrial', label: 'Start trial', hint: 'A free trial began', amount: true },
            { value: 'Donate', label: 'Donate', hint: 'A donation was made', amount: true },
        ],
    },
]
const EVENT_LIST = EVENT_GROUPS.flatMap(g => g.events)

const ACTION_SOURCES = [
    { value: 'website', label: 'Website' },
    { value: 'system_generated', label: 'CRM (system generated)' },
    { value: 'email', label: 'Email' },
    { value: 'chat', label: 'Chat' },
    { value: 'phone_call', label: 'Phone call' },
    { value: 'physical_store', label: 'Store' },
    { value: 'app', label: 'App' },
    { value: 'other', label: 'Other' },
]

interface PixelTestConsoleProps {
    pixels: Pixel[]
    adAccounts: { id: string; name: string; account_id: string }[]  // for Create Pixel wizard
    onRefreshPixels: () => void
    isSyncingPixels: boolean
}

export function PixelTestConsole({ pixels, adAccounts, onRefreshPixels, isSyncingPixels }: PixelTestConsoleProps) {
    const { toast } = useToast()
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [selectedPixelId, setSelectedPixelId] = useState<string>('')
    const [selectedEvent, setSelectedEvent] = useState<string>('Lead')
    const [customEvent, setCustomEvent] = useState('')
    const [actionSource, setActionSource] = useState<string>('website')
    const [testEmail, setTestEmail] = useState<string>('test@example.com')
    const [testPhone, setTestPhone] = useState('+919876543210')
    const [testFirstName, setTestFirstName] = useState('Test')
    const [testValue, setTestValue] = useState('100')
    const [testCurrency, setTestCurrency] = useState('INR')
    const [testEventCode, setTestEventCode] = useState('')
    const [isTesting, setIsTesting] = useState(false)
    const [logs, setLogs] = useState<TestLog[]>([])
    const logsEndRef = useRef<HTMLDivElement>(null)

    // Script display state
    const [selectedPixelForScript, setSelectedPixelForScript] = useState<Pixel | null>(null)
    const [scriptCopied, setScriptCopied] = useState(false)

    useEffect(() => {
        if (pixels.length > 0 && !selectedPixelId) {
            setSelectedPixelId(pixels[0].pixel_id)
            setSelectedPixelForScript(pixels[0])
        }
    }, [pixels])

    useEffect(() => {
        if (logs.length > 0) {
            logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
    }, [logs])

    const handlePixelSelect = (pixelId: string) => {
        setSelectedPixelId(pixelId)
        const px = pixels.find(p => p.pixel_id === pixelId)
        setSelectedPixelForScript(px || null)
    }

    const addLog = (log: Omit<TestLog, 'id' | 'timestamp'>) => {
        const newLog: TestLog = {
            ...log,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false })
        }
        setLogs(prev => [...prev.slice(-49), newLog]) // Keep last 50 logs
        return newLog.id
    }

    const updateLog = (id: string, updates: Partial<TestLog>) => {
        setLogs(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l))
    }

    const eventName = customEvent || selectedEvent
    const showAmount = !customEvent && !!EVENT_LIST.find(e => e.value === selectedEvent)?.amount

    const handleSendTestEvent = async () => {
        if (!selectedPixelId) {
            toast({ title: 'No Pixel Selected', description: 'Please select or sync a pixel first.', variant: 'destructive' })
            return
        }

        const eventId = `test_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`
        setIsTesting(true)

        // 1. Log the CAPI attempt
        const logId = addLog({
            event_name: eventName,
            pixel_id: selectedPixelId,
            status: 'pending',
            event_id: eventId,
            is_capi: true,
        })

        try {
            const userData = {
                email: testEmail,
                phone: testPhone,
                first_name: testFirstName,
            }

            const customData: Record<string, any> = {
                event_source_url: 'https://leadbajaar.com/test-console',
                content_name: `Test ${eventName} from LeadBajaar Console`,
                ...(showAmount ? { currency: testCurrency, value: parseFloat(testValue) || 0 } : {}),
            }

            // Call our backend tracking endpoint (which forwards to CAPI)
            const result = await integrationApi.sendTestConversionEvent({
                pixel_id: selectedPixelId,
                test_event_code: testEventCode || 'TEST12345',
                event_name: eventName,
                event_data: {
                    ...customData,
                    action_source: actionSource
                },
                user_data: userData,
                event_id: eventId,
            })

            if (result.success) {
                updateLog(logId, {
                    status: 'success',
                    meta_response: result,
                })
                toast({
                    title: '✅ CAPI Event Sent!',
                    description: `"${eventName}" event sent to Meta. Events received: ${result.events_received ?? 1}`,
                })
            } else {
                updateLog(logId, {
                    status: 'failed',
                    error: result.error || 'Unknown error from Meta',
                    meta_response: result,
                })
                toast({
                    title: 'Event Failed',
                    description: result.error || 'Unknown error',
                    variant: 'destructive',
                })
            }
        } catch (error: any) {
            updateLog(logId, {
                status: 'failed',
                error: error.message,
            })
            toast({
                title: 'Request Failed',
                description: error.message,
                variant: 'destructive',
            })
        } finally {
            setIsTesting(false)
        }
    }

    const getTrackingScript = (pixel: Pixel | null) => {
        if (!pixel) return '// Select a pixel to generate script'
        return `<!-- LeadBajaar Meta Pixel + CAPI Bridge for: ${pixel.name} -->
<script>
  // =====================================================
  // Step 1: Standard Meta Pixel Base Code
  // =====================================================
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
 'https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', '${pixel.pixel_id}');
  fbq('track', 'PageView');

  // =====================================================
  // Step 2: LeadBajaar CAPI Bridge (Server-Side)
  // The bridge automatically fires a server-side event
  // alongside every browser pixel event for accuracy.
  // =====================================================
  window.lbTrack = function(eventName, userData, customData) {
    userData = userData || {};
    customData = customData || {};
    
    // Generate a shared event_id for deduplication
    var eventId = 'lb_' + Math.random().toString(36).substr(2,9) + '_' + Date.now();
    
    // Fire browser-side Pixel event
    fbq('track', eventName, Object.assign({}, customData, { event_id: eventId }));
    
    // Fire server-side CAPI event via LeadBajaar
    fetch('${PUBLIC_API_BASE_URL}/tracking/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pixel_id: '${pixel.pixel_id}',
        event_name: eventName,
        event_id: eventId,
        user_data: userData,
        custom_data: customData,
        source_url: window.location.href
      })
    }).catch(function(e) { console.warn('LB CAPI error:', e); });
    
    return eventId; // Return event_id for reference
  };

  // =====================================================
  // Step 3: Usage Examples
  // =====================================================
  // Track a Lead (e.g. on form submit):
  // lbTrack('Lead', { email: 'user@email.com', phone: '+919876543210' });
  //
  // Track a Purchase:
  // lbTrack('Purchase', { email: 'user@email.com' }, { value: 999, currency: 'INR' });
  //
  // Track Page View (already tracked above automatically)
</script>
<noscript>
  <img height="1" width="1" style="display:none" 
    src="https://www.facebook.com/tr?id=${pixel.pixel_id}&ev=PageView&noscript=1"/>
</noscript>`
    }

    const copyScript = () => {
        const script = getTrackingScript(selectedPixelForScript)
        navigator.clipboard.writeText(script).then(() => {
            setScriptCopied(true)
            toast({ title: '📋 Copied!', description: 'Tracking script copied to clipboard.' })
            setTimeout(() => setScriptCopied(false), 3000)
        })
    }

    const clearLogs = () => setLogs([])

    return (
        <div className="space-y-5 p-5">
            {/* ─── Top action bar ───────────────────────────────── */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-bold">Test console</h3>
                    <p className="text-xs text-text-secondary">Send an event to a pixel and see what Meta says. {pixels.length} pixel{pixels.length !== 1 ? 's' : ''} connected.</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onRefreshPixels}
                        disabled={isSyncingPixels}
                        className="h-8 text-xs"
                    >
                        {isSyncingPixels
                            ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            : <RefreshCw className="h-3.5 w-3.5 mr-1.5" />}
                        Sync from Meta
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => setShowCreateModal(true)}
                        className="h-8 text-xs bg-primary hover:bg-brand-hover text-white"
                    >
                        <Plus className="h-3.5 w-3.5 mr-1.5" /> Create Pixel
                    </Button>
                </div>
            </div>

            {/* ─── Create Pixel Modal ───────────────────────────── */}
            <CreatePixelModal
                open={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                adAccounts={adAccounts}
                onPixelCreated={() => {
                    setShowCreateModal(false)
                    onRefreshPixels() // Refresh pixel list after creation
                }}
            />

            <Tabs defaultValue="tester">
                <TabsList className="grid grid-cols-2 max-w-sm">
                    <TabsTrigger value="tester" className="flex items-center gap-2">
                        <Terminal className="h-4 w-4" /> Test Console
                    </TabsTrigger>
                    <TabsTrigger value="script" className="flex items-center gap-2">
                        <Zap className="h-4 w-4" /> Get Script
                    </TabsTrigger>
                </TabsList>

                {/* ============ TEST CONSOLE TAB ============ */}
                <TabsContent value="tester" className="mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left: Config Panel */}
                        <div className="space-y-4 min-w-0">
                            <Card className="border-none shadow-md bg-card overflow-hidden min-w-0">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-text-secondary flex items-center gap-2">
                                        <Terminal className="h-4 w-4" /> Event Configuration
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Pixel Selector */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-text-secondary">Target Pixel</Label>
                                        {pixels.length > 0 ? (
                                            <Select value={selectedPixelId} onValueChange={handlePixelSelect}>
                                                <SelectTrigger className="bg-muted border-border ">
                                                    <SelectValue placeholder="Select pixel..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {pixels.map(px => (
                                                        <SelectItem key={px.id} value={px.pixel_id}>
                                                            <div className="flex items-center gap-2">
                                                                <div className={`h-2 w-2 rounded-full ${px.is_active ? 'bg-success' : 'bg-muted'}`} />
                                                                <span className="font-medium">{px.name}</span>
                                                                <span className="text-xs text-text-secondary font-mono">{px.pixel_id}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <div className="flex items-center gap-2 p-3 bg-warning-bg rounded-lg border border-warning-border">
                                                <AlertCircle className="h-4 w-4 text-warning shrink-0" />
                                                <p className="text-xs text-warning">No pixels synced yet. Use "Sync from Meta" above.</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Event Type */}
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold text-text-secondary">Event</Label>
                                        {EVENT_GROUPS.map(group => (
                                            <div key={group.title}>
                                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{group.title}</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {group.events.map(evt => (
                                                        <button
                                                            key={evt.value}
                                                            type="button"
                                                            title={evt.hint}
                                                            aria-pressed={!customEvent && selectedEvent === evt.value}
                                                            onClick={() => { setSelectedEvent(evt.value); setCustomEvent(''); if (evt.source) setActionSource(evt.source) }}
                                                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${!customEvent && selectedEvent === evt.value
                                                                ? 'border-foreground bg-foreground text-background'
                                                                : 'border-border text-text-secondary hover:text-foreground'}`}
                                                        >
                                                            {evt.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                        <div>
                                            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">Custom</p>
                                            <Input
                                                placeholder="Your own event name, e.g. DemoAttended"
                                                value={customEvent}
                                                onChange={e => setCustomEvent(e.target.value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 40))}
                                                className="h-8 text-xs font-mono"
                                            />
                                        </div>
                                    </div>

                                    {/* Action Source */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-text-secondary">Where it happened</Label>
                                        <Select value={actionSource} onValueChange={setActionSource}>
                                            <SelectTrigger className="h-8 bg-muted border-border text-xs"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {ACTION_SOURCES.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* User Data */}
                                    <div className="space-y-3 p-3 bg-accent/50 rounded-xl">
                                        <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">User Data (will be hashed)</p>
                                        <div className="space-y-2">
                                            <Input
                                                placeholder="Email"
                                                value={testEmail}
                                                onChange={e => setTestEmail(e.target.value)}
                                                className="h-8 text-xs bg-background"
                                            />
                                            <Input
                                                placeholder="Phone (e.g. +919876543210)"
                                                value={testPhone}
                                                onChange={e => setTestPhone(e.target.value)}
                                                className="h-8 text-xs bg-background"
                                            />
                                            <Input
                                                placeholder="First Name"
                                                value={testFirstName}
                                                onChange={e => setTestFirstName(e.target.value)}
                                                className="h-8 text-xs bg-background"
                                            />
                                        </div>
                                    </div>

                                    {/* Custom Data */}
                                    {showAmount && (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs text-text-secondary">Value</Label>
                                            <Input
                                                type="number"
                                                value={testValue}
                                                onChange={e => setTestValue(e.target.value)}
                                                className="h-8 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs text-text-secondary">Currency</Label>
                                            <Select value={testCurrency} onValueChange={setTestCurrency}>
                                                <SelectTrigger className="h-8 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="INR">INR</SelectItem>
                                                    <SelectItem value="USD">USD</SelectItem>
                                                    <SelectItem value="EUR">EUR</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    )}

                                    {/* Test Event Code */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-text-secondary">Meta Test Event Code</Label>
                                        <Input
                                            placeholder="e.g. TEST12345"
                                            value={testEventCode}
                                            onChange={e => setTestEventCode(e.target.value)}
                                            className="h-8 text-xs font-mono"
                                        />
                                    </div>

                                    <Button
                                        className="w-full bg-primary hover:bg-brand-hover text-white font-bold shadow-md"
                                        onClick={handleSendTestEvent}
                                        disabled={isTesting || !selectedPixelId}
                                    >
                                        {isTesting ? (
                                            <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Sending to Meta...</>
                                        ) : (
                                            <><Send className="h-4 w-4 mr-2" /> Fire Test Event</>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right: Live Log Panel */}
                        <div className="space-y-3 min-w-0">
                            <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-text-secondary">Live Event Log</h4>
                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={clearLogs}>
                                    Clear
                                </Button>
                            </div>

                            <div className="bg-shell-bg rounded-2xl p-4 h-[480px] overflow-x-hidden overflow-y-auto font-mono text-xs space-y-2 border border-border theme-scrollbar break-all">
                                {logs.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-text-secondary">
                                        <Terminal className="h-8 w-8 mb-3 opacity-30" />
                                        <p className="text-center opacity-50">Configure and fire an event to see live results here.</p>
                                    </div>
                                ) : (
                                    logs.map(log => (
                                        <div key={log.id} className={`p-2.5 rounded-lg border ${log.status === 'pending' ? 'border-border bg-shell-bg' :
                                            log.status === 'success' ? 'border-success bg-success-bg' :
 'border-destructive bg-destructive-bg'
                                            }`}>
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex items-center gap-2">
                                                    {log.status === 'pending' && <Loader2 className="h-3 w-3 animate-spin text-info" />}
                                                    {log.status === 'success' && <CheckCircle2 className="h-3 w-3 text-success" />}
                                                    {log.status === 'failed' && <AlertCircle className="h-3 w-3 text-destructive" />}
                                                    <span className={`font-bold ${log.status === 'success' ? 'text-success' :
                                                        log.status === 'failed' ? 'text-destructive' : 'text-info'
                                                        }`}>{log.event_name}</span>
                                                    <span className="text-text-secondary">[CAPI]</span>
                                                </div>
                                                <span className="text-text-secondary text-xs">{log.timestamp}</span>
                                            </div>
                                            <div className="text-text-secondary space-y-0.5 pl-5">
                                                <div>pixel: <span className="text-text-tertiary">{log.pixel_id}</span></div>
                                                <div>event_id: <span className="text-text-tertiary">{log.event_id}</span></div>
                                                {log.status === 'success' && log.meta_response && (
                                                    <div className="text-success mt-1">
                                                        ✓ Meta received: {log.meta_response.events_received ?? 1} event(s)
                                                        {log.meta_response.fbtrace_id && <span className="text-text-secondary"> · fbtrace: {log.meta_response.fbtrace_id}</span>}
                                                    </div>
                                                )}
                                                {log.status === 'failed' && log.error && (
                                                    <div className="text-destructive mt-1">✗ {log.error}</div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={logsEndRef} />
                            </div>

                            {/* How it works */}
                            <Alert className="bg-info-bg border-info-border ">
                                <Info className="h-4 w-4 text-primary" />
                                <AlertTitle className="text-info font-bold text-xs">Test events stay out of your real data</AlertTitle>
                                <AlertDescription className="text-xs text-brand mt-1">
                                    <p>Paste the code from Events Manager → Test events. The event is sent server-side with contact details hashed, and shows there within about 30 seconds.</p>
                                </AlertDescription>
                            </Alert>
                        </div>
                    </div>
                </TabsContent>

                {/* ============ SCRIPT TAB ============ */}
                <TabsContent value="script" className="mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Pixel Selector */}
                        <div className="lg:col-span-1 min-w-0">
                            <Card className="border-none shadow-md bg-card overflow-hidden min-w-0">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-text-secondary">
                                        Select Pixel
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {pixels.length === 0 ? (
                                        <div className="p-4 text-center text-sm text-text-tertiary">
                                            No pixels synced. Sync from Meta first.
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-border">
                                            {pixels.map(px => (
                                                <button
                                                    key={px.id}
                                                    onClick={() => { setSelectedPixelForScript(px); setSelectedPixelId(px.pixel_id); }}
                                                    className={`w-full p-3 text-left hover:bg-accent/50 transition-all ${selectedPixelForScript?.id === px.id ? 'bg-brand-soft border-r-2 border-primary' : ''
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <div className={`h-2 w-2 rounded-full shrink-0 ${px.is_active ? 'bg-success' : 'bg-muted'}`} />
                                                        <p className="font-bold text-sm truncate">{px.name}</p>
                                                    </div>
                                                    <p className="text-xs text-text-secondary font-mono pl-4">{px.pixel_id}</p>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <div className="mt-4 space-y-3 p-4 bg-accent rounded-2xl text-text-secondary text-xs leading-relaxed">
                                <p className="text-foreground font-bold uppercase tracking-wider text-xs">Installation Steps</p>
                                <div className="space-y-2">
                                    {['Copy the script on the right', 'Paste it inside <head> on every page', 'Call lbTrack() on form submits', 'Check Meta Events Manager → Test Events'].map((step, i) => (
                                        <div key={i} className="flex items-start gap-2">
                                            <span className="h-4 w-4 rounded-full bg-primary text-white text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</span>
                                            <span>{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Script Panel */}
                        <div className="lg:col-span-2 min-w-0">
                            <Card className="border-none shadow-md bg-card h-full flex flex-col overflow-hidden min-w-0">
                                <CardHeader className="border-b pb-3">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-base">Tracking Script</CardTitle>
                                            <CardDescription className="text-xs mt-0.5">
                                                {selectedPixelForScript
                                                    ? `For pixel: ${selectedPixelForScript.name} (${selectedPixelForScript.pixel_id})`
                                                    : 'Select a pixel to generate your script'}
                                            </CardDescription>
                                        </div>
                                        <Button
                                            onClick={copyScript}
                                            disabled={!selectedPixelForScript}
                                            className={`transition-all ${scriptCopied ? 'bg-success hover:bg-success' : 'bg-shell-bg hover:bg-shell-bg dark:bg-primary dark:hover:bg-brand-hover'}`}
                                        >
                                            {scriptCopied ? (
                                                <><CheckCircle2 className="h-4 w-4 mr-2" /> Copied!</>
                                            ) : (
                                                <><Copy className="h-4 w-4 mr-2" /> Copy Script</>
                                            )}
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0 flex-1">
                                    <div className="relative h-full min-h-[520px] bg-shell-bg rounded-b-xl overflow-hidden">
                                        {/* Syntax-highlighted header bar */}
                                        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-shell-bg border-b border-border">
                                            <div className="h-3 w-3 rounded-full bg-destructive opacity-70" />
                                            <div className="h-3 w-3 rounded-full bg-warning opacity-70" />
                                            <div className="h-3 w-3 rounded-full bg-success opacity-70" />
                                            <span className="ml-2 text-text-secondary text-xs font-mono">tracking-script.html</span>
                                        </div>
                                        <pre className="p-5 text-xs font-mono leading-relaxed overflow-auto h-[calc(100%-36px)] text-text-tertiary theme-scrollbar">
                                            {getTrackingScript(selectedPixelForScript)
                                                .split('\n')
                                                .map((line, i) => {
                                                    // Simple syntax highlighting
                                                    let className = 'text-text-tertiary'
                                                    if (line.trimStart().startsWith('//')) className = 'text-text-secondary '
                                                    else if (line.includes('<!--') || line.includes('-->')) className = 'text-text-secondary'
                                                    else if (line.includes('<script') || line.includes('</script>') || line.includes('<noscript>') || line.includes('</noscript>')) className = 'text-info'
                                                    else if (line.includes('window.lbTrack') || line.includes('fbq(')) className = 'text-white/80'
                                                    else if (line.includes("'")) className = 'text-white/80'
                                                    else if (line.includes('fetch(') || line.includes('function') || line.includes('var ')) className = 'text-white/80'

                                                    return (
                                                        <div key={i} className={className}>
                                                            {line || ' '}
                                                        </div>
                                                    )
                                                })
                                            }
                                        </pre>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
