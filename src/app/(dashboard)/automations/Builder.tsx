'use client'

/* The workflow editor. It fills the page area; the app's sidebar and top bar stay. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, FlaskConical, Pencil, Redo2, Trash2, Undo2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button, ConfirmDialog, Field, InlineError, Panel, ScreenState, Tabs, TextInput, Toggle } from '@/components/ds'
import { Switch } from '@/components/ui/switch'
import { workflowsApi, type Workflow } from '@/lib/api/workflows.api'
import { FlowCanvas } from './FlowCanvas'
import { type MeetingMessages, meetingMessagesApi } from '@/lib/api/meetingMessages.api'
import { LeadPicker } from './LeadPicker'
import { EnrollmentHistory, ExecutionLogs } from './RunsTab'
import { TestBar, useTestRun } from './TestRun'
import { useOptions } from './useOptions'
import { fingerprint, hasUnpublishedChanges, toDefinition, toFlow, type Flow, standardOverlap } from './workflows'

type Tab = 'builder' | 'settings' | 'enrollment' | 'logs'
const TABS: { value: Tab; label: string }[] = [
  { value: 'builder', label: 'Builder' },
  { value: 'settings', label: 'Settings' },
  { value: 'enrollment', label: 'Enrollment history' },
  { value: 'logs', label: 'Execution logs' },
]

/** Server validation messages, or the general one. */
const reasons = (err: any): string[] => {
  const list = Object.values(err?.errors ?? {}).flat() as string[]
  return list.length ? list : [err?.message ?? 'Something went wrong']
}

/** Undo and redo for the drawing. Quick successive edits (typing) count as one. */
function useHistory() {
  const [state, setState] = useState<{ past: Flow[]; present: Flow | null; future: Flow[] }>({ past: [], present: null, future: [] })
  const lastEdit = useRef(0)

  const reset = useCallback((present: Flow) => setState({ past: [], present, future: [] }), [])
  const change = (next: Flow) => {
    const merge = Date.now() - lastEdit.current < 800
    lastEdit.current = Date.now()
    setState((s) => ({ past: merge || !s.present ? s.past : [...s.past, s.present].slice(-50), present: next, future: [] }))
  }
  const undo = () => {
    lastEdit.current = 0
    setState((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present!, ...s.future] } : s))
  }
  const redo = () => {
    lastEdit.current = 0
    setState((s) => (s.future.length ? { past: [...s.past, s.present!], present: s.future[0], future: s.future.slice(1) } : s))
  }

  return { flow: state.present, reset, change, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 }
}

/** Fills <main> (the nearest positioned parent) without its padding. */
function EditorFrame({ children }: { children: React.ReactNode }) {
  return <div className="absolute inset-0 z-10 flex flex-col overflow-hidden bg-background lg:rounded-tl-[var(--r-shell)]">{children}</div>
}

export function Builder({ id, onBack }: { id: number; onBack: () => void }) {
  const options = useOptions()
  const [standard, setStandard] = useState<MeetingMessages | null>(null)
  useEffect(() => { meetingMessagesApi.get().then(setStandard).catch(() => {}) }, [])
  const { flow, reset, change, undo, redo, canUndo, canRedo } = useHistory()
  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [name, setName] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [tab, setTab] = useState<Tab>('builder')
  const [busy, setBusy] = useState<'save' | 'publish' | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const [loadError, setLoadError] = useState(false)
  const [picker, setPicker] = useState<'test' | 'enroll' | null>(null)
  const [confirm, setConfirm] = useState<'leave' | 'off' | 'delete' | null>(null)
  const [runsKey, setRunsKey] = useState(0)
  const testRun = useTestRun(id)

  const apply = useCallback((w: Workflow) => {
    setWorkflow(w)
    setName(w.name)
    reset(toFlow(w.draft_definition))
  }, [reset])

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      apply(await workflowsApi.get(id))
    } catch {
      setLoadError(true)
    }
  }, [id, apply])

  useEffect(() => { load() }, [load])

  const dirty = !!workflow && !!flow && (name !== workflow.name || fingerprint(toDefinition(flow)) !== fingerprint(workflow.draft_definition))

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const leave = () => (dirty ? setConfirm('leave') : onBack())

  if (!workflow || !flow) {
    return (
      <EditorFrame>
        <div className="p-4">
          <Button variant="text" onClick={onBack}><ArrowLeft aria-hidden="true" />Workflows list</Button>
          {loadError ? <ScreenState kind="error" title="Could not load this workflow" onAction={load} /> : <ScreenState kind="loading" />}
        </div>
      </EditorFrame>
    )
  }

  const published = workflow.status === 'published'
  const changed = hasUnpublishedChanges(workflow) || (published && dirty)

  /** Shows why if it could not be done. */
  const attempt = async (work: () => Promise<void>) => {
    setProblems([])
    try {
      await work()
      return true
    } catch (err: any) {
      setProblems(reasons(err))
      return false
    }
  }

  const save = async () => {
    const saved = await workflowsApi.save(id, { name: name.trim() || workflow.name, definition: toDefinition(flow) })
    setWorkflow((w) => ({ ...w!, ...saved }))
    setName(saved.name)
  }

  const saveDraft = async () => {
    setBusy('save')
    if (await attempt(save)) toast.success('Saved')
    setBusy(null)
  }

  const publish = async () => {
    if (flow.triggers.length === 0) return setProblems(['Add a trigger before publishing.'])
    if (flow.steps.length === 0) return setProblems(['Add at least one step before publishing.'])
    setBusy('publish')
    const ok = await attempt(async () => {
      await save()
      const next = await workflowsApi.publish(id)
      setWorkflow(next)
    })
    if (ok) toast.success('Workflow published')
    setBusy(null)
  }

  const showRuns = () => {
    setRunsKey((k) => k + 1)
    setTab('enrollment')
  }

  const test = async (lead: { id: number; name: string }) => {
    setTab('builder')
    const key = testRun.begin(lead.name, flow.steps)
    const ok = await attempt(async () => {
      await save()
      const { run_id } = await workflowsApi.test(id, lead.id)
      testRun.follow(key, run_id)
      setRunsKey((k) => k + 1)
    })
    if (!ok) testRun.clear()
  }

  const enroll = (leadId: number) => attempt(async () => {
    const { added } = await workflowsApi.enroll(id, [leadId])
    showRuns()
    toast[added ? 'success' : 'info'](added ? 'Lead added' : 'That lead is already in this workflow')
  })

  const turnOff = () => attempt(async () => {
    const off = await workflowsApi.turnOff(id)
    setWorkflow((w) => ({ ...w!, status: off.status }))
    setRunsKey((k) => k + 1)
    toast.success('Workflow turned off')
  })

  const remove = () => attempt(async () => {
    await workflowsApi.remove(id)
    toast.success('Workflow deleted')
    onBack()
  })

  return (
    <EditorFrame>
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border bg-card px-2 py-2 sm:grid-cols-[1fr_auto_1fr] sm:px-4">
        <div>
          <Button variant="text" aria-label="Back to workflows" onClick={leave}><ArrowLeft aria-hidden="true" /><span className="max-md:hidden">Workflows list</span></Button>
        </div>
        <div className="flex min-w-0 items-center justify-center gap-1">
          {renaming ? (
            <TextInput autoFocus aria-label="Workflow name" className="sm:w-80" value={name} maxLength={255}
              onChange={(e) => setName(e.target.value)} onBlur={() => setRenaming(false)} onKeyDown={(e) => e.key === 'Enter' && setRenaming(false)} />
          ) : (
            <>
              <h1 className="truncate text-base font-semibold text-foreground">{name || 'Untitled workflow'}</h1>
              <Button variant="text" size="icon" aria-label="Rename workflow" onClick={() => setRenaming(true)}><Pencil aria-hidden="true" /></Button>
            </>
          )}
        </div>
        <div className="flex items-center justify-end gap-1">
          <Button variant="outline" size="icon" className="max-sm:hidden" aria-label="Undo" disabled={!canUndo} onClick={undo}><Undo2 aria-hidden="true" /></Button>
          <Button variant="outline" size="icon" className="max-sm:hidden" aria-label="Redo" disabled={!canRedo} onClick={redo}><Redo2 aria-hidden="true" /></Button>
          <Button variant="outline" onClick={saveDraft} loading={busy === 'save'} disabled={!dirty}>
            {!dirty && <Check aria-hidden="true" />}{dirty ? 'Save' : 'Saved'}
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-border bg-card px-2 sm:px-4">
        <Tabs className="no-scrollbar flex-1 flex-nowrap overflow-x-auto border-b-0 max-lg:w-full lg:justify-center [&>button]:mb-0" value={tab} onChange={setTab} tabs={TABS} />
        <div className="flex flex-wrap items-center justify-end gap-2 py-1.5 max-lg:w-full">
          {changed && <Button onClick={publish} loading={busy === 'publish'}>Publish changes</Button>}
          <Button variant="outline" onClick={() => setPicker('test')}><FlaskConical aria-hidden="true" />Test workflow</Button>
          <label className="flex min-h-11 items-center gap-2 text-sm text-foreground">
            <span className={published ? 'text-text-secondary' : 'font-semibold'}>Draft</span>
            <Switch aria-label="Published" checked={published} disabled={busy === 'publish'} onCheckedChange={(on) => (on ? publish() : setConfirm('off'))} />
            <span className={published ? 'font-semibold' : 'text-text-secondary'}>Publish</span>
          </label>
        </div>
      </div>

      {problems.length > 0 && <div className="p-2"><InlineError>{problems.join(' ')}</InlineError></div>}
      {standard && standardOverlap(flow, standard).map((warning) => (
        <p key={warning} role="status" className="border-b border-border bg-warning-bg px-4 py-2 text-sm text-warning">{warning}</p>
      ))}

      {tab === 'builder' && testRun.view && <TestBar test={testRun.view} onHistory={showRuns} onClose={testRun.clear} />}

      <div className="min-h-0 flex-1">
        {tab === 'builder' ? (
          <FlowCanvas flow={flow} onChange={(next) => { setProblems([]); testRun.clear(); change({ ...flow, ...next }) }} options={options} test={testRun.view} />
        ) : (
          <div className="custom-scrollbar h-full overflow-y-auto p-3 sm:p-6">
            <div className="mx-auto max-w-3xl space-y-3">
              {tab === 'enrollment' && <EnrollmentHistory key={runsKey} workflowId={id} options={options} />}
              {tab === 'logs' && <ExecutionLogs key={runsKey} workflowId={id} />}
              {tab === 'settings' && (
                <Panel title="Settings">
                  <div className="space-y-4 p-4">
                    <Field label="Workflow name">
                      {(ids) => <TextInput {...ids} value={name} maxLength={255} onChange={(e) => setName(e.target.value)} />}
                    </Field>
                    <div>
                      <Toggle label="Stop when the lead replies" checked={!!flow.stopOnReply} onCheckedChange={(on) => change({ ...flow, stopOnReply: on })} />
                      <p className="text-sm text-text-secondary">A WhatsApp reply after a message from this workflow ends it for that lead. Publish to apply.</p>
                    </div>
                    <div>
                      <Toggle label="Stop when the lead moves to another stage" checked={!!flow.stopOnStageChange} onCheckedChange={(on) => change({ ...flow, stopOnStageChange: on })} />
                      <p className="text-sm text-text-secondary">If the lead&apos;s stage changes while they wait here, this workflow ends for them. A change made by this workflow itself does not count. Publish to apply.</p>
                    </div>
                    <div>
                      <Toggle label="Also apply to leads already in this workflow" checked={!!flow.stopsApplyToQueued} disabled={!flow.stopOnReply && !flow.stopOnStageChange} onCheckedChange={(on) => change({ ...flow, stopsApplyToQueued: on })} />
                      <p className="text-sm text-text-secondary">Leads who entered before these stops were turned on keep their old rules unless this is on. With it on, they are stopped too. Publish to apply.</p>
                    </div>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-text-secondary">
                      <li>If a lead replies STOP on WhatsApp, no more WhatsApp messages from workflows are sent to them (START allows them again).</li>
                      <li>A lead cannot be in this workflow twice at the same time, except once for each of their meetings.</li>
                      <li>If a message cannot be sent, the log says why and the next steps still run.</li>
                      <li>Editing does not change the path of leads already inside.</li>
                      <li>Turning it off removes the leads waiting in it.</li>
                    </ul>
                    <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                      <Button variant="outline" disabled={!published} onClick={() => setPicker('enroll')}><UserPlus aria-hidden="true" />Add a lead</Button>
                      <Button variant="danger" onClick={() => setConfirm('delete')}><Trash2 aria-hidden="true" />Delete workflow</Button>
                    </div>
                  </div>
                </Panel>
              )}
            </div>
          </div>
        )}
      </div>

      <LeadPicker
        open={!!picker}
        onOpenChange={(o) => !o && setPicker(null)}
        title={picker === 'test' ? 'Test on a lead' : 'Add a lead'}
        description={picker === 'test' ? 'Messages are really sent to this lead. Waits are skipped.' : 'The lead starts at the first step.'}
        onPick={(lead) => (picker === 'test' ? test(lead) : enroll(lead.id))}
      />
      <ConfirmDialog open={confirm === 'leave'} onOpenChange={() => setConfirm(null)} title="Leave without saving?" description="Your changes to this workflow will be lost." confirmLabel="Leave" onConfirm={onBack} />
      <ConfirmDialog open={confirm === 'off'} onOpenChange={() => setConfirm(null)} title="Turn this workflow off?" description="Leads waiting in it are removed and will not get the remaining steps." confirmLabel="Turn off" onConfirm={turnOff} />
      <ConfirmDialog open={confirm === 'delete'} onOpenChange={() => setConfirm(null)} title={`Delete ${workflow.name}?`} description="This removes the workflow and its run history." confirmLabel="Delete workflow" onConfirm={remove} />
    </EditorFrame>
  )
}
