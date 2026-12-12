'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, FlaskConical, Power, Trash2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { ActionMenu, Badge, Button, ConfirmDialog, InlineError, ScreenState, Tabs, TextInput, type MenuItem } from '@/components/ds'
import { workflowsApi, type Workflow } from '@/lib/api/workflows.api'
import { FlowCanvas } from './FlowCanvas'
import { LeadPicker } from './LeadPicker'
import { RunsTab } from './RunsTab'
import { useOptions } from './useOptions'
import { STATUS, fingerprint, hasUnpublishedChanges, toDefinition, toFlow, type Flow } from './workflows'

/** Server validation messages, or the general one. */
const reasons = (err: any): string[] => {
  const list = Object.values(err?.errors ?? {}).flat() as string[]
  return list.length ? list : [err?.message ?? 'Something went wrong']
}

export function Builder({ id, onBack }: { id: number; onBack: () => void }) {
  const options = useOptions()
  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [flow, setFlow] = useState<Flow | null>(null)
  const [name, setName] = useState('')
  const [tab, setTab] = useState<'steps' | 'runs'>('steps')
  const [busy, setBusy] = useState<'save' | 'publish' | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const [loadError, setLoadError] = useState(false)
  const [picker, setPicker] = useState<'test' | 'enroll' | null>(null)
  const [confirm, setConfirm] = useState<'leave' | 'off' | 'delete' | null>(null)
  const [runsKey, setRunsKey] = useState(0)

  const apply = (w: Workflow) => {
    setWorkflow(w)
    setName(w.name)
    setFlow(toFlow(w.draft_definition))
  }

  const load = useCallback(async () => {
    setLoadError(false)
    try {
      apply(await workflowsApi.get(id))
    } catch {
      setLoadError(true)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  const dirty = !!workflow && !!flow && (name !== workflow.name || fingerprint(toDefinition(flow)) !== fingerprint(workflow.draft_definition))

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  if (loadError) return <ScreenState kind="error" title="Could not load this workflow" onAction={load} />
  if (!workflow || !flow) return <ScreenState kind="loading" />

  /** Returns false (and shows why) if it could not be done. */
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
    if (await attempt(save)) toast.success('Draft saved')
    setBusy(null)
  }

  const publish = async () => {
    if (flow.steps.length === 0) return setProblems(['Add at least one step before publishing.'])
    setBusy('publish')
    const ok = await attempt(async () => {
      await save()
      apply(await workflowsApi.publish(id))
    })
    if (ok) toast.success('Workflow published')
    setBusy(null)
  }

  const test = (leadId: number) => attempt(async () => {
    await save()
    await workflowsApi.test(id, leadId)
    setRunsKey((k) => k + 1)
    setTab('runs')
    toast.success('Test started')
  })

  const enroll = (leadId: number) => attempt(async () => {
    const { added } = await workflowsApi.enroll(id, [leadId])
    setRunsKey((k) => k + 1)
    setTab('runs')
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

  const menu: MenuItem[] = [
    { label: 'Test on a lead', icon: FlaskConical, onSelect: () => setPicker('test') },
    ...(workflow.status === 'published' ? [
      { label: 'Add a lead', icon: UserPlus, onSelect: () => setPicker('enroll') },
      { label: 'Turn off', icon: Power, onSelect: () => setConfirm('off') },
    ] : []),
    { label: 'Delete workflow', icon: Trash2, danger: true, onSelect: () => setConfirm('delete') },
  ]
  const changed = hasUnpublishedChanges(workflow)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="text" size="icon" aria-label="Back to workflows" onClick={() => (dirty ? setConfirm('leave') : onBack())}><ArrowLeft aria-hidden="true" /></Button>
        <div className="min-w-0 flex-1 sm:max-w-sm"><TextInput aria-label="Workflow name" value={name} maxLength={255} onChange={(e) => setName(e.target.value)} /></div>
        <Badge tone={STATUS[workflow.status].tone}>{STATUS[workflow.status].label}</Badge>
        {(changed || dirty) && <span className="text-xs text-warning">{dirty ? 'Not saved' : 'Changes not published'}</span>}
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" onClick={saveDraft} loading={busy === 'save'} disabled={!dirty}>Save</Button>
          <Button onClick={publish} loading={busy === 'publish'} disabled={workflow.status === 'published' && !changed && !dirty}>Publish</Button>
          <ActionMenu label="More workflow actions" items={menu} />
        </div>
      </div>

      {problems.length > 0 && <InlineError>{problems.join(' ')}</InlineError>}

      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'steps', label: 'Builder' }, { value: 'runs', label: 'Runs' }]} />

      {tab === 'steps' ? <FlowCanvas flow={flow} onChange={setFlow} options={options} /> : <RunsTab key={runsKey} workflowId={id} />}

      <LeadPicker
        open={!!picker}
        onOpenChange={(o) => !o && setPicker(null)}
        title={picker === 'test' ? 'Test on a lead' : 'Add a lead'}
        description={picker === 'test' ? 'Messages are really sent to this lead. Waits are skipped.' : 'The lead starts at the first step.'}
        onPick={(lead) => (picker === 'test' ? test(lead.id) : enroll(lead.id))}
      />
      <ConfirmDialog open={confirm === 'leave'} onOpenChange={() => setConfirm(null)} title="Leave without saving?" description="Your changes to this workflow will be lost." confirmLabel="Leave" onConfirm={onBack} />
      <ConfirmDialog open={confirm === 'off'} onOpenChange={() => setConfirm(null)} title="Turn this workflow off?" description="Leads waiting in it are removed and will not get the remaining steps." confirmLabel="Turn off" onConfirm={turnOff} />
      <ConfirmDialog open={confirm === 'delete'} onOpenChange={() => setConfirm(null)} title={`Delete ${workflow.name}?`} description="This removes the workflow and its run history." confirmLabel="Delete workflow" onConfirm={remove} />
    </div>
  )
}
