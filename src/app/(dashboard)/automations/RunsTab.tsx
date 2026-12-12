'use client'

/* Who went through the workflow, and what happened at each step. */
import { useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { RefreshCw } from 'lucide-react'
import { Badge, Button, Panel, ScreenState, SidePanel } from '@/components/ds'
import { workflowsApi, type WorkflowRun } from '@/lib/api/workflows.api'
import { RUN_STATUS, STEPS } from './workflows'

const when = (value: string) => format(new Date(value), 'd MMM, h:mm a')
const LOG_TONE = { ok: 'success', skipped: 'warning', failed: 'danger' } as const

export function RunsTab({ workflowId }: { workflowId: number }) {
  const [runs, setRuns] = useState<WorkflowRun[] | null>(null)
  const [page, setPage] = useState({ current: 1, last: 1 })
  const [error, setError] = useState(false)
  const [open, setOpen] = useState<WorkflowRun | null>(null)

  const load = useCallback(async (n: number) => {
    try {
      const res = await workflowsApi.runs(workflowId, n)
      setRuns((old) => (n === 1 ? res.data : [...(old ?? []), ...res.data]))
      setPage({ current: res.current_page, last: res.last_page })
      setError(false)
    } catch {
      setError(true)
    }
  }, [workflowId])

  useEffect(() => { load(1) }, [load])

  const show = async (run: WorkflowRun) => {
    setOpen(run)
    try {
      setOpen(await workflowsApi.run(workflowId, run.id))
    } catch {
      setOpen({ ...run, logs: [] })
    }
  }

  if (error && !runs) return <ScreenState kind="error" title="Could not load the runs" onAction={() => load(1)} />
  if (!runs) return <ScreenState kind="loading" />

  return (
    <Panel aria-label="Runs">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="text-xs text-text-secondary">Newest first</span>
        <Button variant="text" size="sm" onClick={() => load(1)}><RefreshCw aria-hidden="true" />Refresh</Button>
      </div>
      {runs.length === 0 && <ScreenState bare kind="empty" title="No runs yet" text="Leads appear here once the workflow starts for them." actionLabel="Refresh" onAction={() => load(1)} />}
      <ul className="divide-y divide-border">
        {runs.map((run) => (
          <li key={run.id}>
            <button type="button" onClick={() => show(run)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-left hover:bg-secondary crm-focus-ring">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{run.lead?.name ?? 'Deleted lead'}</span>
                <span className="block text-xs text-text-secondary">
                  Started {when(run.created_at)}{run.status === 'waiting' && run.wake_at ? ` · continues ${when(run.wake_at)}` : ''}
                </span>
              </span>
              {run.context?.test && <Badge>Test</Badge>}
              <Badge tone={RUN_STATUS[run.status].tone}>{RUN_STATUS[run.status].label}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {page.current < page.last && (
        <div className="border-t border-border p-3 text-center">
          <Button variant="outline" onClick={() => load(page.current + 1)}>Show more</Button>
        </div>
      )}

      <SidePanel open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.lead?.name ?? 'Run'}>
        {!open?.logs ? <ScreenState bare kind="loading" />
          : open.logs.length === 0 ? <p className="text-sm text-text-secondary">No steps have run yet.</p>
          : (
            <ol className="space-y-3">
              {open.logs.map((log) => (
                <li key={log.id} className="space-y-1 rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{STEPS[log.type]?.label ?? log.type}</span>
                    <Badge tone={LOG_TONE[log.status]}>{log.status === 'ok' ? 'Done' : log.status === 'skipped' ? 'Skipped' : 'Failed'}</Badge>
                  </div>
                  <p className="break-words text-sm text-text-secondary">{log.message}</p>
                  <p className="text-xs text-text-secondary">{when(log.created_at)}</p>
                </li>
              ))}
            </ol>
          )}
      </SidePanel>
    </Panel>
  )
}
