'use client'

/*
 * The workflow drawn on a pannable, zoomable canvas. Positions are worked out here, so cards
 * cannot be dragged: triggers in a row on top, then the steps in one column.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Background, BackgroundVariant, Handle, MiniMap, Panel as FlowPanel, Position, ReactFlow, ReactFlowProvider,
  useNodesState, useReactFlow, useStore, type Edge, type Node, type NodeProps, type ReactFlowInstance,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Check, Maximize, Minus, Plus, SkipForward, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ds'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { StepType, Trigger, TriggerType } from '@/lib/api/workflows.api'
import { cn } from '@/lib/utils'
import { DockPanel, Picker, type PickerItem } from './DockPanel'
import { StepFields, TriggerFields } from './StepPanel'
import { RunningBorder, type NodeState, type TestView } from './TestRun'
import { APPS, STEPS, TRIGGERS, missingFilter, newStep, newTrigger, stepSummary, triggerName, triggerSummary, type AppKey, type Flow, type Options, type Step } from './workflows'

const CARD = 300
const CARD_HEIGHT = 72
const GAP = 24
const DOT = 32

/* ---- what can be added ---- */

const triggerItem = (key: TriggerType): PickerItem => ({ key, label: TRIGGERS[key].label, icon: TRIGGERS[key].icon, keywords: TRIGGERS[key].hint })
const stepItem = (key: StepType): PickerItem => ({ key, label: STEPS[key].label, icon: STEPS[key].icon })

const TRIGGER_TYPES = Object.keys(TRIGGERS) as TriggerType[]
const TRIGGER_GROUPS = [...new Set(TRIGGER_TYPES.flatMap((t) => TRIGGERS[t].group ?? []))]
  .map((title) => ({ title, items: TRIGGER_TYPES.filter((t) => TRIGGERS[t].group === title).map(triggerItem) }))
const TRIGGER_APPS = (Object.keys(APPS) as AppKey[])
  .map((key) => ({ key, ...APPS[key], items: TRIGGER_TYPES.filter((t) => TRIGGERS[t].app === key).map(triggerItem) }))

/* The last few triggers this browser added, offered first. */
const RECENT = 'workflow.recentTriggers'
const recentTriggers = (): TriggerType[] => {
  try {
    return (JSON.parse(localStorage.getItem(RECENT) ?? '[]') as TriggerType[]).filter((t) => t in TRIGGERS)
  } catch {
    return []
  }
}
const remember = (type: TriggerType) => {
  try {
    localStorage.setItem(RECENT, JSON.stringify([type, ...recentTriggers().filter((t) => t !== type)].slice(0, 3)))
  } catch {
    // Storage is off: there are just no recent triggers.
  }
}

const STEP_GROUPS = [
  { title: 'Communication', items: (['send_whatsapp', 'send_email'] as const).map(stepItem) },
  { title: 'Contact', items: (['change_stage', 'assign_lead', 'update_tag', 'update_field', 'add_note'] as const).map(stepItem) },
  { title: 'Team', items: (['create_task', 'notify_team'] as const).map(stepItem) },
  { title: 'Connect', items: (['call_webhook'] as const).map(stepItem) },
  { title: 'Timing', items: (['wait'] as const).map(stepItem) },
]

/* ---- nodes ---- */

/* Edges need somewhere to attach; nothing can be connected by hand. */
const Ends = ({ top, bottom }: { top?: boolean; bottom?: boolean }) => (
  <>
    {top && <Handle type="target" position={Position.Top} isConnectable={false} className="!opacity-0" />}
    {bottom && <Handle type="source" position={Position.Bottom} isConnectable={false} className="!opacity-0" />}
  </>
)

type CardData = { icon: React.ElementType; title: string; summary: string; tone: string; top: boolean; active: boolean; state?: NodeState; onOpen: () => void; onRemove: () => void }

/* How a card looks while a test passes through it. */
const STATES: Record<Exclude<NodeState, 'running'>, { label: string; icon: React.ElementType; card: string; badge: string }> = {
  ok: { label: 'Done', icon: Check, card: 'border-success', badge: 'bg-success-bg text-success' },
  skipped: { label: 'Skipped', icon: SkipForward, card: 'border-border', badge: 'bg-warning-bg text-warning' },
  failed: { label: 'Failed', icon: X, card: 'border-destructive', badge: 'bg-destructive-bg text-destructive' },
}

function CardNode({ data }: NodeProps<Node<CardData>>) {
  const Icon = data.icon
  const running = data.state === 'running'
  const state = data.state && data.state !== 'running' ? STATES[data.state] : undefined
  return (
    <div className={cn('nopan relative flex h-full w-full items-center gap-1 rounded-xl border bg-card p-1 pr-2 shadow-sm transition-colors', running ? 'border-transparent' : state ? state.card : data.active ? 'border-info ring-2 ring-info-border' : 'border-border')}>
      <Ends top={data.top} bottom />
      {running && <RunningBorder />}
      {state && (
        <span role="img" aria-label={state.label} className={cn('absolute -right-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-current', state.badge)}>
          <state.icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      <button type="button" onClick={data.onOpen} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 text-left hover:bg-secondary crm-focus-ring">
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', data.tone)}><Icon className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">{data.title}</span>
          <span className="block truncate text-xs text-text-secondary">{data.summary}</span>
        </span>
      </button>
      <Button variant="text" size="icon" aria-label={`Remove ${data.title}`} onClick={data.onRemove}><Trash2 aria-hidden="true" /></Button>
    </div>
  )
}

function AddTriggerNode({ data }: NodeProps<Node<{ active: boolean; onAdd: () => void }>>) {
  return (
    <div className="nopan h-full w-full">
      <Ends bottom />
      <button type="button" onClick={data.onAdd}
        className={cn('flex h-full w-full items-center gap-3 rounded-xl border bg-info-bg px-3 text-sm font-semibold text-info crm-focus-ring', data.active ? 'border-2 border-info' : 'border-dashed border-info-border')}>
        {data.active
          ? <><span aria-hidden="true" className="ml-1 h-2.5 w-2.5 rounded-full bg-info" />New trigger</>
          : <><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-card"><Plus className="h-4 w-4" aria-hidden="true" /></span>Add new trigger</>}
      </button>
    </div>
  )
}

function PlusNode({ data }: NodeProps<Node<{ label: string; active: boolean; onAdd: () => void }>>) {
  return (
    <div className="nopan">
      <Ends top bottom />
      <button type="button" aria-label={data.label} onClick={data.onAdd}
        className={cn('flex h-8 w-8 items-center justify-center rounded-full border bg-card text-foreground hover:bg-secondary crm-focus-ring', data.active ? 'border-2 border-info text-info' : 'border-dashed border-border')}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

function EndNode() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-full bg-secondary text-xs font-semibold text-text-secondary">
      <Ends top />END
    </div>
  )
}

const nodeTypes = { card: CardNode, addTrigger: AddTriggerNode, plus: PlusNode, end: EndNode }

/* ---- controls ---- */

function ZoomControls() {
  const { zoomIn, zoomOut, zoomTo, fitView } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])
  return (
    <FlowPanel position="bottom-left" className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <Button variant="text" size="icon" aria-label="Zoom in" onClick={() => zoomIn()}><Plus aria-hidden="true" /></Button>
      <button type="button" aria-label="Actual size" onClick={() => zoomTo(1)} className="border-y border-border py-1.5 text-xs font-medium text-foreground hover:bg-secondary crm-focus-ring">
        {Math.round(zoom * 100)}%
      </button>
      <Button variant="text" size="icon" aria-label="Zoom out" onClick={() => zoomOut()}><Minus aria-hidden="true" /></Button>
      <Button variant="text" size="icon" className="border-t border-border" aria-label="Fit to screen" onClick={() => fitView({ maxZoom: 1 })}><Maximize aria-hidden="true" /></Button>
    </FlowPanel>
  )
}

/* ---- canvas ---- */

/** What the panel is showing. A trigger or step is edited as a copy until it is saved. */
type Editing =
  | { kind: 'pickTrigger' }
  | { kind: 'pickStep'; at: number }
  | { kind: 'trigger'; index: number | null; draft: Trigger }
  | { kind: 'step'; at: number; isNew: boolean; draft: Step }
  | null

type Props = { flow: Flow; onChange: (f: Flow) => void; options: Options; test?: TestView | null }

function Canvas({ flow, onChange, options, test }: Props) {
  const [editing, setEditing] = useState<Editing>(null)
  const [narrow, setNarrow] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const { triggers, steps } = flow

  const flowRef = useRef<ReactFlowInstance<Node, Edge> | null>(null)

  useEffect(() => {
    const el = frame.current
    if (!el) return
    let width = el.clientWidth
    setNarrow(width < 640)
    // Keep the drawing centred when the panel takes or gives back room.
    const observer = new ResizeObserver(() => {
      const view = flowRef.current?.getViewport()
      if (view && el.clientWidth) flowRef.current!.setViewport({ ...view, x: view.x + (el.clientWidth - width) / 2 })
      width = el.clientWidth
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const [problem, setProblem] = useState('')
  const open = (next: Editing) => { setProblem(''); setEditing(next) }
  const close = () => open(null)

  const layout = useMemo(() => {
    const nodes: Node[] = []
    const edges: Edge[] = []
    const add = (id: string, type: keyof typeof nodeTypes, x: number, y: number, width: number, height: number, data: Record<string, unknown>) =>
      nodes.push({ id, type, position: { x, y }, width, height, data, style: { width, height, pointerEvents: 'all' } })
    /* The state of the action step a line leads to; past the last one it is the end. */
    const reached = (i: number): NodeState | undefined =>
      i < steps.length ? test?.nodes[steps[i].id]?.state : test?.status === 'completed' ? 'ok' : undefined
    const link = (source: string, target: string, state?: NodeState) =>
      edges.push({
        id: `${source}-${target}`, source, target, type: 'smoothstep', animated: state === 'running',
        style: { stroke: state === 'running' ? 'var(--crm-blue)' : state === 'ok' || state === 'skipped' ? 'var(--crm-green)' : 'var(--border)', strokeWidth: 2 },
      })

    const addingAt = (at: number) => editing?.kind === 'pickStep' ? editing.at === at : editing?.kind === 'step' && editing.isNew && editing.at === at

    // Triggers sit side by side, or stacked on a phone, with "Add new trigger" last.
    const count = triggers.length + 1
    const rowWidth = count * CARD + (count - 1) * GAP
    const place = (i: number) => (narrow ? { x: -CARD / 2, y: i * (CARD_HEIGHT + 12) } : { x: -rowWidth / 2 + i * (CARD + GAP), y: 0 })
    triggers.forEach((t, i) => add(`t${i}`, 'card', place(i).x, place(i).y, CARD, CARD_HEIGHT, {
      active: editing?.kind === 'trigger' && editing.index === i,
      state: test ? (test.status === 'starting' ? 'running' : 'ok') : undefined,
      icon: TRIGGERS[t.type].icon, title: triggerName(t), summary: triggerSummary(t, options), tone: 'bg-purple-bg text-purple', top: false,
      onOpen: () => open({ kind: 'trigger', index: i, draft: t }),
      onRemove: () => { close(); onChange({ steps, triggers: triggers.filter((_, x) => x !== i) }) },
    }))
    add('add', 'addTrigger', place(triggers.length).x, place(triggers.length).y, CARD, CARD_HEIGHT, {
      active: editing?.kind === 'pickTrigger' || (editing?.kind === 'trigger' && editing.index === null),
      onAdd: () => open({ kind: 'pickTrigger' }),
    })

    let y = (narrow ? count * (CARD_HEIGHT + 12) : CARD_HEIGHT) + 56
    add('p0', 'plus', -DOT / 2, y, DOT, DOT, { label: 'Add first action step', active: addingAt(0), onAdd: () => open({ kind: 'pickStep', at: 0 }) })
    ;[...triggers.map((_, i) => `t${i}`), 'add'].forEach((id) => link(id, 'p0', id === 'add' ? undefined : reached(0)))

    let previous = 'p0'
    steps.forEach((step, i) => {
      y += DOT + 36
      add(step.id, 'card', -CARD / 2, y, CARD, CARD_HEIGHT, {
        active: editing?.kind === 'step' && !editing.isNew && editing.draft.id === step.id,
        icon: STEPS[step.type].icon, title: STEPS[step.type].label, summary: test?.nodes[step.id]?.message ?? stepSummary(step, options), tone: 'bg-info-bg text-info', top: true,
        state: test?.nodes[step.id]?.state,
        onOpen: () => open({ kind: 'step', at: i, isNew: false, draft: step }),
        onRemove: () => { close(); onChange({ triggers, steps: steps.filter((s) => s.id !== step.id) }) },
      })
      link(previous, step.id, reached(i))
      y += CARD_HEIGHT + 36
      const plus = `p${i + 1}`
      add(plus, 'plus', -DOT / 2, y, DOT, DOT, { label: `Add action step after step ${i + 1}`, active: addingAt(i + 1), onAdd: () => open({ kind: 'pickStep', at: i + 1 }) })
      link(step.id, plus, reached(i + 1))
      previous = plus
    })
    add('end', 'end', -40, y + DOT + 36, 80, 28, {})
    link(previous, 'end', reached(steps.length))

    return { nodes, edges }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow, options, narrow, editing, test])

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  useEffect(() => { setNodes(layout.nodes) }, [layout.nodes, setNodes])

  // A test starts at the top, then the view follows the step being run.
  useEffect(() => {
    const view = flowRef.current?.getViewport()
    if (test?.key && view) flowRef.current!.setViewport({ ...view, x: (frame.current?.clientWidth ?? 0) / 2, y: 32 })
  }, [test?.key])
  const running = Object.entries(test?.nodes ?? {}).find(([, n]) => n.state === 'running')?.[0]
  useEffect(() => {
    const view = flowRef.current?.getViewport()
    const node = layout.nodes.find((n) => n.id === running)
    const height = frame.current?.clientHeight
    if (!view || !node || !height) return
    const below = (node.position.y + CARD_HEIGHT) * view.zoom + view.y - (height - 24)
    if (below > 0) flowRef.current!.setViewport({ ...view, y: view.y - below - 72 }, { duration: 400 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const saveTrigger = (index: number | null, draft: Trigger) => {
    const missing = missingFilter(draft)
    if (missing) return setProblem(`Choose the ${missing.label.toLowerCase()} first.`)
    if (index === null) remember(draft.type)
    onChange({ steps, triggers: index === null ? [...triggers, draft] : triggers.map((t, i) => (i === index ? draft : t)) })
    close()
  }
  const saveStep = (at: number, isNew: boolean, draft: Step) => {
    onChange({ triggers, steps: isNew ? [...steps.slice(0, at), draft, ...steps.slice(at)] : steps.map((s) => (s.id === draft.id ? draft : s)) })
    close()
  }
  const footer = (save: string, onSave: () => void) => (
    <>
      {problem && <p role="alert" className="mr-auto text-xs text-destructive">{problem}</p>}
      <Button variant="outline" onClick={close}>Cancel</Button>
      <Button onClick={onSave}>{save}</Button>
    </>
  )

  const panel = () => {
    if (editing?.kind === 'pickTrigger') {
      const recent = recentTriggers()
      return (
        <DockPanel title="Add trigger" onClose={close}>
          <Picker search="Search triggers" apps={TRIGGER_APPS}
            groups={recent.length ? [{ title: 'Recent triggers', items: recent.map(triggerItem) }, ...TRIGGER_GROUPS] : TRIGGER_GROUPS}
            onPick={(key) => open({ kind: 'trigger', index: null, draft: newTrigger(key as TriggerType) })} />
        </DockPanel>
      )
    }
    if (editing?.kind === 'pickStep') {
      return (
        <DockPanel title="Add action step" onClose={close}>
          <Picker search="Search action steps" groups={STEP_GROUPS}
            onPick={(key) => open({ kind: 'step', at: editing.at, isNew: true, draft: newStep(key as StepType) })} />
        </DockPanel>
      )
    }
    if (editing?.kind === 'trigger') {
      const { index, draft } = editing
      // Undo can remove what was open; then nothing is shown.
      if (index !== null && !triggers[index]) return null
      const { icon, label, hint } = TRIGGERS[draft.type]
      return (
        <DockPanel title={label} description={`${hint}.`} icon={icon} onClose={close}
          onBack={index === null ? () => open({ kind: 'pickTrigger' }) : undefined}
          footer={footer('Save trigger', () => saveTrigger(index, draft))}>
          <TriggerFields trigger={draft} options={options} onChange={(next) => open({ kind: 'trigger', index, draft: next })} />
        </DockPanel>
      )
    }
    if (editing?.kind === 'step') {
      const { at, isNew, draft } = editing
      if (!isNew && !steps.some((s) => s.id === draft.id)) return null
      return (
        <DockPanel title={STEPS[draft.type].label} icon={STEPS[draft.type].icon} onClose={close}
          onBack={isNew ? () => open({ kind: 'pickStep', at }) : undefined}
          footer={footer('Save action step', () => saveStep(at, isNew, draft))}>
          <StepFields step={draft} options={options} onChange={(next) => open({ kind: 'step', at, isNew, draft: next })} />
        </DockPanel>
      )
    }
    return null
  }

  return (
    <div className="relative flex h-full w-full">
      <div ref={frame} className="h-full min-w-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={layout.edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onInit={(instance) => {
            flowRef.current = instance
            instance.setViewport({ x: (frame.current?.clientWidth ?? 0) / 2, y: 32, zoom: 1 })
          }}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          zoomOnDoubleClick={false}
          minZoom={0.3}
          maxZoom={1.5}
          attributionPosition="bottom-center"
        >
          <Background variant={BackgroundVariant.Lines} gap={24} color="var(--secondary)" />
          <ZoomControls />
          <MiniMap position="bottom-right" nodeColor="var(--border)" pannable zoomable className="!rounded-lg !border !border-border !bg-card max-sm:!hidden" />
          <FlowPanel position="top-right">
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline"><Plus aria-hidden="true" />Add</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem className="min-h-11 sm:min-h-8" onSelect={() => open({ kind: 'pickTrigger' })}>Add trigger</DropdownMenuItem>
                <DropdownMenuItem className="min-h-11 sm:min-h-8" onSelect={() => open({ kind: 'pickStep', at: steps.length })}>Add action step</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </FlowPanel>
        </ReactFlow>
      </div>
      {panel()}
    </div>
  )
}

export function FlowCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  )
}
