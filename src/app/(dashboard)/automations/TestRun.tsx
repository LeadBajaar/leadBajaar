'use client'

/*
 * A test run shown on the canvas. The server's real results are revealed one action step at a
 * time, so the path can be followed even when the server finishes in an instant.
 */
import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react'
import { Button } from '@/components/ds'
import { workflowsApi, type WorkflowRun } from '@/lib/api/workflows.api'
import { cn } from '@/lib/utils'
import { splitOf, type Step } from './workflows'

const PACE = 900
const POLL = 1000
const STALLED_AFTER = 10_000
const GIVE_UP_AFTER = 120_000
const FINISHED: WorkflowRun['status'][] = ['completed', 'failed', 'cancelled']

export type NodeState = 'running' | 'ok' | 'skipped' | 'failed'

export interface TestView {
  key: number
  lead: string
  status: 'starting' | 'running' | 'stalled' | 'completed' | 'failed' | 'cancelled'
  /** How many action steps have a result, out of `total`. */
  done: number
  total: number
  nodes: Record<string, { state: NodeState; message?: string }>
}

interface Test {
  key: number
  lead: string
  steps: Step[]
  runId: number | null
  run: WorkflowRun | null
  /** Results revealed so far; -1 while the triggers are still lit. */
  shown: number
  stalled: boolean
}

export function useTestRun(workflowId: number) {
  const [test, setTest] = useState<Test | null>(null)
  const { key, runId } = test ?? {}
  const logs = [...(test?.run?.logs ?? [])].sort((a, b) => a.id - b.id)

  const patch = (of: number, change: Partial<Test>) => setTest((t) => (t?.key === of ? { ...t, ...change } : t))

  useEffect(() => {
    if (!key || !runId) return
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    let count = 0
    let movedAt = Date.now()
    const startedAt = movedAt

    const poll = async () => {
      try {
        const run = await workflowsApi.run(workflowId, runId)
        if (stopped) return
        if ((run.logs?.length ?? 0) > count) {
          count = run.logs!.length
          movedAt = Date.now()
        }
        patch(key, { run, stalled: !FINISHED.includes(run.status) && Date.now() - movedAt > STALLED_AFTER })
        if (FINISHED.includes(run.status)) return
      } catch {
        // A missed poll is tried again.
      }
      if (!stopped && Date.now() - startedAt < GIVE_UP_AFTER) timer = setTimeout(poll, POLL)
    }
    poll()

    return () => { stopped = true; clearTimeout(timer) }
  }, [workflowId, key, runId])

  const waiting = !!test && (test.shown < 0 ? !!test.runId : test.shown < logs.length)

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setTest((t) => t && { ...t, shown: t.shown + 1 }), PACE)
    return () => clearTimeout(timer)
  }, [waiting, key, test?.shown])

  let view: TestView | null = null
  if (test) {
    const revealed = logs.slice(0, Math.max(test.shown, 0))
    const ended = !!test.run && FINISHED.includes(test.run.status) && test.shown >= logs.length
    const nodes: TestView['nodes'] = {}
    revealed.forEach((l) => { nodes[l.node_id] = { state: l.status, message: l.type === 'wait' ? `${l.message} (skipped in test)` : l.message } })
    // The steps being followed: the main line, then the path an If / else turned down.
    const split = splitOf(test.steps)
    const answer = split && nodes[split.id]?.message
    const order = [...test.steps, ...(answer ? (answer.startsWith('Yes') ? split.yes : split.no) ?? [] : [])]
    const next = order[revealed.length]?.id
    if (!ended && test.shown >= 0 && next) nodes[next] = { state: 'running' }

    view = {
      key: test.key,
      lead: test.lead,
      status: ended ? (test.run!.status as TestView['status']) : test.shown < 0 ? 'starting' : test.stalled ? 'stalled' : 'running',
      done: revealed.length,
      total: order.length,
      nodes,
    }
  }

  return {
    view,
    begin: (lead: string, steps: Step[]) => {
      const next = Date.now()
      setTest({ key: next, lead, steps, runId: null, run: null, shown: -1, stalled: false })
      return next
    },
    follow: (of: number, id: number) => patch(of, { runId: id }),
    clear: () => setTest(null),
  }
}

/** A glowing line that runs round a card from its top left corner, once per paced step. */
export function RunningBorder() {
  const rect = { width: '100%', height: '100%', rx: 14, fill: 'none', strokeWidth: 1.5 }
  return (
    <svg role="img" aria-label="Running" className="workflow-trace pointer-events-none absolute -inset-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)] overflow-visible">
      <rect {...rect} stroke="var(--crm-blue-border)" />
      <rect {...rect} stroke="var(--crm-blue)" strokeOpacity={0.55} strokeLinecap="round" pathLength={100} style={{ animationDuration: `${PACE}ms` }} />
    </svg>
  )
}

export function TestBar({ test, onHistory, onClose }: { test: TestView; onHistory: () => void; onClose: () => void }) {
  const problem = Object.values(test.nodes).find((n) => n.state === 'failed')?.message
  const text = {
    starting: `Starting test on ${test.lead}…`,
    running: `Running action step ${Math.min(test.done + 1, test.total)} of ${test.total} on ${test.lead}`,
    stalled: 'Still waiting for the server to run the next action step.',
    completed: `Test completed on ${test.lead}`,
    failed: `Test failed${problem ? `: ${problem}` : ''}`,
    cancelled: 'The test was cancelled',
  }[test.status]
  const failed = test.status === 'failed' || test.status === 'cancelled'
  const Icon = test.status === 'completed' ? CheckCircle2 : failed ? XCircle : Loader2

  return (
    <div role="status" className={cn(
      'flex flex-wrap items-center gap-2 border-b border-border px-3 py-1 text-sm font-medium sm:px-4',
      test.status === 'completed' ? 'bg-success-bg text-success' : failed ? 'bg-destructive-bg text-destructive' : 'bg-info-bg text-info'
    )}>
      <Icon className={cn('h-4 w-4 shrink-0', Icon === Loader2 && 'animate-spin motion-reduce:animate-none')} aria-hidden="true" />
      <span className="min-w-0 flex-1">{text}</span>
      <Button variant="text" size="sm" onClick={onHistory}>View history</Button>
      <Button variant="text" size="icon" aria-label="Close test view" onClick={onClose}><X aria-hidden="true" /></Button>
    </div>
  )
}
