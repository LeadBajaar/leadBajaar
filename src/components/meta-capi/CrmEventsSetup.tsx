'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { AlertCircle, ArrowRight, Check, CheckCircle2, ChevronDown, Loader2, Plug, Send, ShieldCheck, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { metaCrmApi, type CrmEventsOverview, type CrmTestResult } from '@/lib/api'
import { ManualPixelDialog } from './ManualPixelDialog'

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/** Numbered step with a done tick, so the order of the setup is plain. */
function Step({ n, done, title, hint, children }: {
  n: number; done: boolean; title: string; hint?: string; children: React.ReactNode
}) {
  return (
    <section className="flex gap-4">
      <div className="flex flex-col items-center">
        <span className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold',
          done ? 'border-success-border bg-success-bg text-success' : 'border-border bg-muted text-text-secondary',
        )}>
          {done ? <Check className="h-4 w-4" /> : n}
        </span>
        <span className="mt-2 w-px flex-1 bg-border" />
      </div>
      <div className="min-w-0 flex-1 pb-8">
        <h4 className="text-[15px] font-bold text-foreground">{title}</h4>
        {hint && <p className="mt-0.5 text-[13px] text-text-secondary">{hint}</p>}
        <div className="mt-3">{children}</div>
      </div>
    </section>
  )
}

export function CrmEventsSetup() {
  const [data, setData] = useState<CrmEventsOverview | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [dialog, setDialog] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [code, setCode] = useState('')
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<CrmTestResult | null>(null)
  const [showPayload, setShowPayload] = useState(false)
  const [saving, setSaving] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const next = await metaCrmApi.overview()
      setData(next)
      setCode(c => c || next.test_event_code || '')
      setLoadError(null)
    } catch (e: any) {
      setLoadError(e.message)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const changeMode = async (mode: 'focused' | 'all') => {
    setSaving('mode')
    try {
      setData(await metaCrmApi.settings({ mode }))
      toast.success(mode === 'focused' ? 'Only the funnel is sent' : 'Every stage is sent')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(null)
    }
  }

  const saveFilter = async (body: { sources?: string[]; event_types?: number[] }) => {
    setSaving('filter')
    try {
      setData(await metaCrmApi.settings(body))
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(null)
    }
  }

  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter(x => x !== item) : [...list, item])

  const change = async (key: 'enabled' | 'test_mode', value: boolean) => {
    setSaving(key)
    try {
      // A code typed but not yet saved is saved together with test mode.
      const next = await metaCrmApi.settings({ [key]: value, ...(key === 'test_mode' && code ? { test_event_code: code } : {}) })
      setData(next)
      toast.success(
        key === 'enabled'
          ? (value ? 'Events will be sent to Meta' : 'Events are paused')
          : (value ? 'Test mode on: events appear only in Test events' : 'Live: events now count in your dataset'),
      )
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(null)
    }
  }

  const sendTest = async () => {
    setTesting(true)
    setResult(null)
    try {
      const res = await metaCrmApi.test({ test_event_code: code.trim() || undefined })
      setResult(res)
      res.success ? toast.success('Test event sent') : toast.error(res.error || 'Meta did not accept the test event')
      load()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setTesting(false)
    }
  }

  if (loadError) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-destructive-border bg-destructive-bg p-5 text-sm text-destructive">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <span className="flex-1">{loadError}</span>
        <Button variant="outline" size="sm" onClick={load}>Try again</Button>
      </div>
    )
  }
  if (!data) {
    return <div className="flex h-40 items-center justify-center rounded-2xl border border-border bg-card"><Loader2 className="h-5 w-5 animate-spin text-text-secondary" /></div>
  }

  // An older server does not send the filter lists yet.
  const sources = data.sources ?? []
  const eventTypes = data.event_types ?? []
  // Tolerate an older server that listed sources as plain strings.
  const availableSources = (data.available_sources ?? []).map(o =>
    typeof o === 'string' ? { value: o, label: o, group: 'Sources' } : o).filter(o => o?.value)
  const calendars = data.available_calendars ?? []
  const live = data.connected && data.enabled && !data.test_mode
  const status = !data.connected ? 'Not connected' : !data.enabled ? 'Paused' : data.test_mode ? 'Test mode' : 'Live'

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-soft bg-brand-soft"><ShieldCheck className="h-5 w-5 text-brand" /></span>
          <div>
            <h3 className="text-[15px] font-bold text-foreground">Send your pipeline to Meta</h3>
            <p className="text-[13px] text-text-secondary">
              When a lead is added or moves to a new stage, Meta learns which ads bring real customers.
            </p>
          </div>
        </div>
        <span className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide',
          live ? 'border-success-border bg-success-bg text-success'
            : data.connected && data.enabled ? 'border-warning-border bg-warning-bg text-warning'
              : 'border-border bg-muted text-text-secondary',
        )}>
          <span className={cn('h-1.5 w-1.5 rounded-full', live ? 'bg-success' : data.connected && data.enabled ? 'bg-warning' : 'bg-text-secondary')} />
          {status}
        </span>
      </div>

      <div className="grid gap-8 p-5 pt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <Step n={1} done={data.connected} title="Connect your dataset" hint="From Events Manager: the Dataset ID, and a Conversions API access token.">
            {data.connected ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm font-semibold text-foreground">{data.dataset_id}</div>
                  <div className="text-xs text-text-secondary">Sent to Graph API {data.api_version}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setDialog(true)}>Change</Button>
              </div>
            ) : (
              <Button onClick={() => setDialog(true)} className="bg-primary text-white hover:bg-brand-hover">
                <Plug className="mr-2 h-4 w-4" />Connect dataset
              </Button>
            )}
          </Step>

          <Step n={2} done={data.connected && data.enabled} title="Choose what is sent" hint="A lead is qualified when a meeting is booked. Meta is told once, however many times it is moved or rebooked.">
            <div className="mb-3 flex items-center justify-between rounded-xl border border-border px-4 py-3">
              <span className="text-sm font-semibold text-foreground">Send lead and stage changes</span>
              <Switch
                checked={data.enabled}
                disabled={!data.connected || saving === 'enabled'}
                onCheckedChange={v => change('enabled', v)}
                aria-label="Send lead and stage changes to Meta"
              />
            </div>
            <div className={cn('mb-3 grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/40 p-1 text-sm font-semibold', !data.enabled && 'opacity-60')}>
              {([['focused', 'Funnel only'], ['all', 'Every stage']] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  disabled={!data.connected || saving === 'mode'}
                  onClick={() => data.mode !== value && changeMode(value)}
                  className={cn('rounded-lg px-3 py-2 transition-colors', data.mode === value ? 'bg-card text-foreground shadow-sm' : 'text-text-secondary hover:text-foreground')}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(v => !v)}
              aria-expanded={showFilters}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-border px-4 py-3 text-left hover:bg-muted/40"
            >
              <span>
                <span className="block text-sm font-semibold text-foreground">Limit to certain sources or calendars</span>
                <span className="block text-xs text-text-secondary">
                  {sources.length ? `${sources.length} source${sources.length > 1 ? 's' : ''}` : 'All sources'} · {eventTypes.length ? `${eventTypes.length} calendar${eventTypes.length > 1 ? 's' : ''}` : 'All calendars'}
                </span>
              </span>
              <ChevronDown className={cn('h-4 w-4 text-text-secondary transition-transform', showFilters && 'rotate-180')} />
            </button>
            {showFilters && (
            <div className={cn('mb-3 space-y-4 rounded-xl border border-border px-4 py-3', !data.enabled && 'opacity-60')}>
              <div>
                <p className="text-sm font-semibold text-foreground">Lead sources</p>
                <p className="mb-2 text-xs text-text-secondary">
                  {sources.length ? 'Only leads from the sources you pick are sent.' : 'Leads from every source are sent. Pick sources to limit this, such as your Meta ads.'}
                </p>
                <div className="space-y-2.5">
                  {[...new Set(availableSources.map(o => o.group))].map(group => (
                    <div key={group}>
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{group}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {availableSources.filter(o => o.group === group).map(opt => {
                          const on = sources.some(s => s.toLowerCase() === opt.value.toLowerCase())
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={on}
                              disabled={!data.connected || saving === 'filter'}
                              onClick={() => saveFilter({ sources: on ? sources.filter(s => s.toLowerCase() !== opt.value.toLowerCase()) : [...sources, opt.value] })}
                              className={cn('rounded-full border px-3 py-1 text-xs font-medium transition-colors', on ? 'border-foreground bg-foreground text-background' : 'border-border text-text-secondary hover:text-foreground')}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Booking calendars</p>
                <p className="mb-2 text-xs text-text-secondary">
                  {eventTypes.length ? 'Only a meeting booked on these calendars marks a lead as qualified.' : 'A meeting booked on any calendar marks a lead as qualified. Pick calendars to limit this.'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {calendars.map(cal => {
                    const on = eventTypes.includes(cal.id)
                    return (
                      <button
                        key={cal.id}
                        type="button"
                        aria-pressed={on}
                        disabled={!data.connected || saving === 'filter'}
                        onClick={() => saveFilter({ event_types: toggle(eventTypes, cal.id) })}
                        className={cn('rounded-full border px-3 py-1 text-xs font-medium transition-colors', on ? 'border-foreground bg-foreground text-background' : 'border-border text-text-secondary hover:text-foreground')}
                      >
                        {cal.title}
                      </button>
                    )
                  })}
                  {!calendars.length && <span className="text-xs text-text-secondary">No booking calendars yet.</span>}
                </div>
              </div>
            </div>
            )}
            <button
              type="button"
              onClick={() => setShowMap(v => !v)}
              aria-expanded={showMap}
              className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-3 text-left hover:bg-muted/40"
            >
              <span className="text-sm font-semibold text-foreground">What is sent for each stage</span>
              <ChevronDown className={cn('h-4 w-4 text-text-secondary transition-transform', showMap && 'rotate-180')} />
            </button>
            {showMap && (
            <div className={cn('mt-3 overflow-hidden rounded-xl border border-border', !data.enabled && 'opacity-60')}>
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-border">
                  <tr className="bg-muted/40">
                    <td className="px-4 py-2.5 text-text-secondary">New lead</td>
                    <td className="px-1"><ArrowRight className="h-3.5 w-3.5 text-text-secondary" /></td>
                    <td className="px-4 py-2.5 font-mono text-[13px] font-semibold">{data.first_stage_event}</td>
                  </tr>
                  <tr className="bg-muted/40">
                    <td className="px-4 py-2.5 text-text-secondary">Meeting booked</td>
                    <td className="px-1"><ArrowRight className="h-3.5 w-3.5 text-text-secondary" /></td>
                    <td className="px-4 py-2.5"><span className="font-mono text-[13px] font-semibold">{data.meeting_event}</span> <span className="text-xs text-text-secondary">qualified</span></td>
                  </tr>
                  {data.stages.map(s => (
                    <tr key={s.stage}>
                      <td className="px-4 py-2.5">{s.stage}</td>
                      <td className="px-1"><ArrowRight className="h-3.5 w-3.5 text-text-secondary" /></td>
                      <td className="px-4 py-2.5 font-mono text-[13px]">
                        {s.event ?? <span className="font-sans text-text-secondary">{s.type === 'lost' ? 'Not sent (lost)' : data.mode === 'focused' ? 'Not sent' : 'Not sent (first stage)'}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </Step>

          <Step n={3} done={!!result?.success} title="Send a test event" hint="Open Events Manager → your dataset → Test events, and copy the code shown there.">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input value={code} onChange={e => setCode(e.target.value)} placeholder="Test event code, e.g. TEST12345" className="font-mono" disabled={!data.connected} />
              <Button onClick={sendTest} disabled={!data.connected || !code.trim() || testing} className="shrink-0 bg-primary text-white hover:bg-brand-hover">
                {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send test event
              </Button>
            </div>
            <p className="mt-2 text-xs text-text-secondary">Sends your latest lead as a “Lead” event. It shows in Test events and does not count as real data.</p>

            {result && (
              <div className={cn('mt-3 rounded-xl border p-4 text-sm', result.success ? 'border-success-border bg-success-bg' : 'border-destructive-border bg-destructive-bg')}>
                <div className={cn('flex items-center gap-2 font-semibold', result.success ? 'text-success' : 'text-destructive')}>
                  {result.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {result.success ? `Meta received ${result.events_received} event. Look for it in Test events.` : (result.error || 'Meta did not accept it')}
                </div>
                {result.fbtrace_id && <div className="mt-1 text-xs text-text-secondary">Trace ID {result.fbtrace_id}</div>}
                <button onClick={() => setShowPayload(v => !v)} className="mt-2 flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-foreground">
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showPayload && 'rotate-180')} />
                  {showPayload ? 'Hide' : 'See'} what was sent
                </button>
                {showPayload && (
                  <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-card p-3 text-xs leading-relaxed text-foreground">{JSON.stringify(result.sent, null, 2)}</pre>
                )}
              </div>
            )}
          </Step>

          <section className="flex gap-4">
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold', live ? 'border-success-border bg-success-bg text-success' : 'border-border bg-muted text-text-secondary')}>
              {live ? <Check className="h-4 w-4" /> : 4}
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="text-[15px] font-bold text-foreground">Go live</h4>
              <p className="mt-0.5 text-[13px] text-text-secondary">In test mode every event goes to Test events only. Turn it off to send real data.</p>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-border px-4 py-3">
                <span className="text-sm font-semibold text-foreground">Test mode</span>
                <Switch
                  checked={data.test_mode}
                  disabled={!data.connected || saving === 'test_mode' || (!data.test_mode && !code.trim())}
                  onCheckedChange={v => change('test_mode', v)}
                  aria-label="Test mode"
                />
              </div>
              {data.connected && !data.test_mode && !code.trim() && (
                <p className="mt-2 text-xs text-text-secondary">To use test mode again, add a test event code in step 3.</p>
              )}
            </div>
          </section>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-end justify-between">
            <h4 className="text-[15px] font-bold text-foreground">Recent events</h4>
            <span className="text-xs text-text-secondary">
              Last 30 days: <b className="text-success">{data.counts.sent} sent</b>
              {data.counts.failed > 0 && <>, <b className="text-destructive">{data.counts.failed} failed</b></>}
            </span>
          </div>
          {data.recent.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-text-secondary">
              <Send className="mb-2 h-6 w-6 opacity-50" />
              Nothing sent yet.<br />Events appear here as leads move through your pipeline.
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {data.recent.map(e => (
                <li key={e.id} className="flex items-start gap-3 px-4 py-3">
                  {e.status === 'sent'
                    ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[13px] font-semibold text-foreground">{e.event_name}</span>
                      {e.is_test && <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase text-text-secondary">Test</span>}
                    </div>
                    <div className="truncate text-xs text-text-secondary">
                      {e.stage ? `Stage: ${e.stage}` : 'New lead'}{e.lead_id ? ` · Lead #${e.lead_id}` : ''}
                    </div>
                    {e.error && <div className="mt-0.5 text-xs text-destructive">{e.error}</div>}
                  </div>
                  <span className="shrink-0 text-xs text-text-secondary">{when(e.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ManualPixelDialog open={dialog} onClose={() => setDialog(false)} onSuccess={load} />
    </div>
  )
}
