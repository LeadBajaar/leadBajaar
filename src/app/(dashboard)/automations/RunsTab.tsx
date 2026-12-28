'use client'

/* Enrollment history (who went in) and execution logs (every step that ran). */
import { useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { RefreshCw } from 'lucide-react'
import { Badge, Button, Panel, ScreenState, SidePanel } from '@/components/ds'
import { workflowsApi, type WorkflowLog, type WorkflowRun } from '@/lib/api/workflows.api'
import { type Options, RUN_STATUS, STEPS, stepSummary } from './workflows'
import { upcomingSteps, type Upcoming } from './upcoming'

const when = (value: string) => format(new Date(value), 'd MMM, h:mm a')
const LOG = {
  ok: { tone: 'success', label: 'Done' },
  skipped: { tone: 'warning', label: 'Skipped' },
  failed: { tone: 'danger', label: 'Failed' },
} as const

/** A newest-first list that loads page by page, with its loading, error and empty states. */
function PagedList<T extends { id: number }>({ fetch, empty, row }: {
  fetch: (page: number) => Promise<{ data: T[]; current_page: number; last_page: number }>
  empty: { title: string; text: string }
  row: (item: T) => React.ReactNode
}) {
  const [items, setItems] = useState<T[] | null>(null)
  const [page, setPage] = useState({ current: 1, last: 1 })
  const [error, setError] = useState(false)

  const load = useCallback(async (n: number) => {
    try {
      const res = await fetch(n)
      setItems((old) => (n === 1 ? res.data : [...(old ?? []), ...res.data]))
      setPage({ current: res.current_page, last: res.last_page })
      setError(false)
    } catch {
      setError(true)
    }
  }, [fetch])

  useEffect(() => { load(1) }, [load])

  if (error && !items) return <ScreenState kind="error" title="Could not load this list" onAction={() => load(1)} />
  if (!items) return <ScreenState kind="loading" />

  return (
    <Panel>
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="text-xs text-text-secondary">Newest first</span>
        <Button variant="text" size="sm" onClick={() => load(1)}><RefreshCw aria-hidden="true" />Refresh</Button>
      </div>
      {items.length === 0 && <ScreenState bare kind="empty" title={empty.title} text={empty.text} actionLabel="Refresh" onAction={() => load(1)} />}
      <ul className="divide-y divide-border">{items.map((item) => <li key={item.id}>{row(item)}</li>)}</ul>
      {page.current < page.last && (
        <div className="border-t border-border p-3 text-center">
          <Button variant="outline" onClick={() => load(page.current + 1)}>Show more</Button>
        </div>
      )}
    </Panel>
  )
}

/** What a step will send or do, in a few words. */
function detail(step: Upcoming, options: Options): string {
  const { config, type } = step
  if (type === 'send_whatsapp') {
    if (config.provider === 'cloud') return options.cloudTemplates.find((t) => t.value === String(config.template_id))?.label ?? 'Template message'
    if (config.provider === 'payperwa') return config.template_name || 'Template message'
    return String(config.message ?? '').slice(0, 60)
  }
  return stepSummary({ id: step.id, type, config }, options)
}

function Upcoming({ run, options }: { run: WorkflowRun; options: Options }) {
  const { steps, split } = upcomingSteps(run, run.version?.definition)
  if (!steps.length && !split) return null

  return (
    <div className="mt-5 space-y-2">
      <h4 className="text-sm font-semibold text-foreground">Coming up</h4>
      <ol className="space-y-2">
        {steps.map((step) => (
          <li key={step.id} className="space-y-0.5 rounded-lg border border-dashed border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">{STEPS[step.type]?.label ?? step.type}</span>
              <span className="text-xs text-text-secondary">
                {step.at ? when(step.at.toISOString()) : step.waitingFor ? `After: ${stepSummary({ id: 'w', type: 'wait', config: step.waitingFor }, options)}` : 'After the wait'}
              </span>
            </div>
            {detail(step, options) && <p className="break-words text-sm text-text-secondary">{detail(step, options)}</p>}
          </li>
        ))}
      </ol>
      {split && <p className="text-xs text-text-secondary">What follows depends on the condition, so it is not listed.</p>}
    </div>
  )
}

export function EnrollmentHistory({ workflowId, options }: { workflowId: number; options: Options }) {
  const [open, setOpen] = useState<WorkflowRun | null>(null)
  const fetch = useCallback((page: number) => workflowsApi.runs(workflowId, page), [workflowId])

  const show = async (run: WorkflowRun) => {
    setOpen(run)
    try {
      setOpen(await workflowsApi.run(workflowId, run.id))
    } catch {
      setOpen({ ...run, logs: [] })
    }
  }

  return (
    <>
      <PagedList
        fetch={fetch}
        empty={{ title: 'Nobody has entered yet', text: 'Leads appear here once the workflow starts for them.' }}
        row={(run: WorkflowRun) => (
          <button type="button" onClick={() => show(run)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-left hover:bg-secondary crm-focus-ring">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">{run.lead?.name ?? 'Deleted lead'}</span>
              <span className="block text-xs text-text-secondary">
                Started {when(run.created_at)}{run.status === 'waiting' && run.wake_at ? ` · continues ${when(run.wake_at)}` : ''}
              </span>
            </span>
            {run.context?.test && <Badge>Test</Badge>}
            {!!run.skipped_count && <Badge tone="warning">{run.skipped_count} skipped</Badge>}
            <Badge tone={RUN_STATUS[run.status].tone}>{RUN_STATUS[run.status].label}</Badge>
          </button>
        )}
      />
      <SidePanel open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.lead?.name ?? 'Run'}>
        {!open?.logs ? <ScreenState bare kind="loading" />
          : open.logs.length === 0 ? <p className="text-sm text-text-secondary">No steps have run yet.</p>
          : (
            <ol className="space-y-3">
              {open.logs.map((log) => (
                <li key={log.id} className="space-y-1 rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{STEPS[log.type]?.label ?? log.type}</span>
                    <Badge tone={LOG[log.status].tone}>{LOG[log.status].label}</Badge>
                  </div>
                  <p className="break-words text-sm text-text-secondary">{log.message}</p>
                  <p className="text-xs text-text-secondary">{when(log.created_at)}</p>
                </li>
              ))}
            </ol>
          )}
        {open?.logs && <Upcoming run={open} options={options} />}
      </SidePanel>
    </>
  )
}

export function ExecutionLogs({ workflowId }: { workflowId: number }) {
  const fetch = useCallback((page: number) => workflowsApi.logs(workflowId, page), [workflowId])

  return (
    <PagedList
      fetch={fetch}
      empty={{ title: 'Nothing has run yet', text: 'Each step a lead goes through is recorded here.' }}
      row={(log: WorkflowLog) => (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-foreground">{log.run?.lead?.name ?? 'Deleted lead'} · {STEPS[log.type]?.label ?? log.type}</span>
            <span className="block break-words text-xs text-text-secondary">{log.message}</span>
          </span>
          <span className="text-xs text-text-secondary">{when(log.created_at)}</span>
          <Badge tone={LOG[log.status].tone}>{LOG[log.status].label}</Badge>
        </div>
      )}
    />
  )
}
