'use client'

/*
 * The workflow drawn on a pannable, zoomable canvas. Positions are worked out here, so cards
 * cannot be dragged: triggers in a row on top, then the steps in one column.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Background, BackgroundVariant, Handle, MiniMap, Panel, Position, ReactFlow, ReactFlowProvider,
  useNodesState, useReactFlow, useStore, type Edge, type Node, type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Maximize, Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ds'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { StepType, TriggerType } from '@/lib/api/workflows.api'
import { cn } from '@/lib/utils'
import { StepPanel, TriggerPanel } from './StepPanel'
import { STEPS, TRIGGERS, newStep, stepSummary, triggerSummary, type Flow, type Options } from './workflows'

const CARD = 300
const CARD_HEIGHT = 72
const GAP = 24
const DOT = 32

/* ---- menus ---- */

interface Choice { key: string; label: string; icon: React.ElementType; onSelect: () => void }

const stepChoices = (add: (type: StepType) => void): Choice[] =>
  (Object.keys(STEPS) as StepType[]).map((type) => ({ key: type, label: STEPS[type].label, icon: STEPS[type].icon, onSelect: () => add(type) }))

const triggerChoices = (add: (type: TriggerType) => void): Choice[] =>
  (Object.keys(TRIGGERS) as TriggerType[]).map((type) => ({ key: type, label: TRIGGERS[type].label, icon: TRIGGERS[type].icon, onSelect: () => add(type) }))

function Menu({ groups, children }: { groups: { title: string; choices: Choice[] }[]; children: React.ReactNode }) {
  return (
    // Not modal: a modal menu that opens a side panel leaves the page unclickable.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-52">
        {groups.map((g) => (
          <div key={g.title}>
            <DropdownMenuLabel className="text-xs text-text-secondary">{g.title}</DropdownMenuLabel>
            {g.choices.map((c) => (
              <DropdownMenuItem key={c.key} onSelect={c.onSelect} className="min-h-11 gap-2 sm:min-h-8">
                <c.icon className="h-4 w-4" aria-hidden="true" />{c.label}
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ---- nodes ---- */

/* Edges need somewhere to attach; nothing can be connected by hand. */
const Ends = ({ top, bottom }: { top?: boolean; bottom?: boolean }) => (
  <>
    {top && <Handle type="target" position={Position.Top} isConnectable={false} className="!opacity-0" />}
    {bottom && <Handle type="source" position={Position.Bottom} isConnectable={false} className="!opacity-0" />}
  </>
)

type CardData = { icon: React.ElementType; title: string; summary: string; tone: string; top: boolean; onOpen: () => void; onRemove: () => void }

function CardNode({ data }: NodeProps<Node<CardData>>) {
  const Icon = data.icon
  return (
    <div className="nopan flex h-full w-full items-center gap-1 rounded-xl border border-border bg-card p-1 pr-2 shadow-sm">
      <Ends top={data.top} bottom />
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

function AddTriggerNode({ data }: NodeProps<Node<{ onAdd: (type: TriggerType) => void }>>) {
  return (
    <div className="nopan h-full w-full">
      <Ends bottom />
      <Menu groups={[{ title: 'Start when', choices: triggerChoices(data.onAdd) }]}>
        <button type="button" className="flex h-full w-full items-center gap-3 rounded-xl border border-dashed border-info-border bg-info-bg px-3 text-sm font-semibold text-info crm-focus-ring">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-card"><Plus className="h-4 w-4" aria-hidden="true" /></span>
          Add new trigger
        </button>
      </Menu>
    </div>
  )
}

function PlusNode({ data }: NodeProps<Node<{ label: string; onAdd: (type: StepType) => void }>>) {
  return (
    <div className="nopan">
      <Ends top bottom />
      <Menu groups={[{ title: 'Then', choices: stepChoices(data.onAdd) }]}>
        <button type="button" aria-label={data.label} className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-border bg-card text-foreground hover:bg-secondary crm-focus-ring">
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </Menu>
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
    <Panel position="bottom-left" className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <Button variant="text" size="icon" aria-label="Zoom in" onClick={() => zoomIn()}><Plus aria-hidden="true" /></Button>
      <button type="button" aria-label="Actual size" onClick={() => zoomTo(1)} className="border-y border-border py-1.5 text-xs font-medium text-foreground hover:bg-secondary crm-focus-ring">
        {Math.round(zoom * 100)}%
      </button>
      <Button variant="text" size="icon" aria-label="Zoom out" onClick={() => zoomOut()}><Minus aria-hidden="true" /></Button>
      <Button variant="text" size="icon" className="border-t border-border" aria-label="Fit to screen" onClick={() => fitView({ maxZoom: 1 })}><Maximize aria-hidden="true" /></Button>
    </Panel>
  )
}

/* ---- canvas ---- */

type Editing = { kind: 'trigger'; index: number } | { kind: 'step'; id: string } | null

function Canvas({ flow, onChange, options }: { flow: Flow; onChange: (f: Flow) => void; options: Options }) {
  const [editing, setEditing] = useState<Editing>(null)
  const [narrow, setNarrow] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const { triggers, steps } = flow

  useEffect(() => { setNarrow((frame.current?.clientWidth ?? 1000) < 640) }, [])

  const addTrigger = (type: TriggerType) => {
    onChange({ steps, triggers: [...triggers, { type, config: {} }] })
    setEditing({ kind: 'trigger', index: triggers.length })
  }
  const insert = (at: number, type: StepType) => {
    const step = newStep(type)
    onChange({ triggers, steps: [...steps.slice(0, at), step, ...steps.slice(at)] })
    setEditing({ kind: 'step', id: step.id })
  }

  const layout = useMemo(() => {
    const nodes: Node[] = []
    const edges: Edge[] = []
    const add = (id: string, type: keyof typeof nodeTypes, x: number, y: number, width: number, height: number, data: Record<string, unknown>) =>
      nodes.push({ id, type, position: { x, y }, width, height, data, style: { width, height, pointerEvents: 'all' } })
    const link = (source: string, target: string) =>
      edges.push({ id: `${source}-${target}`, source, target, type: 'smoothstep', style: { stroke: 'var(--border)', strokeWidth: 2 } })

    // Triggers sit side by side, or stacked on a phone, with "Add new trigger" last.
    const count = triggers.length + 1
    const rowWidth = count * CARD + (count - 1) * GAP
    const place = (i: number) => (narrow ? { x: -CARD / 2, y: i * (CARD_HEIGHT + 12) } : { x: -rowWidth / 2 + i * (CARD + GAP), y: 0 })
    triggers.forEach((t, i) => add(`t${i}`, 'card', place(i).x, place(i).y, CARD, CARD_HEIGHT, {
      icon: TRIGGERS[t.type].icon, title: TRIGGERS[t.type].label, summary: triggerSummary(t, options), tone: 'bg-purple-bg text-purple', top: false,
      onOpen: () => setEditing({ kind: 'trigger', index: i }),
      onRemove: () => onChange({ steps, triggers: triggers.filter((_, x) => x !== i) }),
    }))
    add('add', 'addTrigger', place(triggers.length).x, place(triggers.length).y, CARD, CARD_HEIGHT, { onAdd: addTrigger })

    let y = (narrow ? count * (CARD_HEIGHT + 12) : CARD_HEIGHT) + 56
    add('p0', 'plus', -DOT / 2, y, DOT, DOT, { label: 'Add first step', onAdd: (type: StepType) => insert(0, type) })
    ;(triggers.length ? triggers.map((_, i) => `t${i}`) : ['add']).forEach((id) => link(id, 'p0'))

    let previous = 'p0'
    steps.forEach((step, i) => {
      y += DOT + 36
      add(step.id, 'card', -CARD / 2, y, CARD, CARD_HEIGHT, {
        icon: STEPS[step.type].icon, title: STEPS[step.type].label, summary: stepSummary(step, options), tone: 'bg-info-bg text-info', top: true,
        onOpen: () => setEditing({ kind: 'step', id: step.id }),
        onRemove: () => onChange({ triggers, steps: steps.filter((s) => s.id !== step.id) }),
      })
      link(previous, step.id)
      y += CARD_HEIGHT + 36
      const plus = `p${i + 1}`
      add(plus, 'plus', -DOT / 2, y, DOT, DOT, { label: `Add step after step ${i + 1}`, onAdd: (type: StepType) => insert(i + 1, type) })
      link(step.id, plus)
      previous = plus
    })
    add('end', 'end', -40, y + DOT + 36, 80, 28, {})
    link(previous, 'end')

    return { nodes, edges }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow, options, narrow])

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  useEffect(() => { setNodes(layout.nodes) }, [layout.nodes, setNodes])

  return (
    <div ref={frame} className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={layout.edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onInit={(instance) => instance.setViewport({ x: (frame.current?.clientWidth ?? 0) / 2, y: 32, zoom: 1 })}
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
        <Panel position="top-right">
          <Menu groups={[{ title: 'Start when', choices: triggerChoices(addTrigger) }, { title: 'Add at the end', choices: stepChoices((type) => insert(steps.length, type)) }]}>
            <Button variant="outline"><Plus aria-hidden="true" />Add</Button>
          </Menu>
        </Panel>
      </ReactFlow>

      <TriggerPanel
        trigger={editing?.kind === 'trigger' ? triggers[editing.index] ?? null : null}
        onClose={() => setEditing(null)}
        options={options}
        onChange={(next) => editing?.kind === 'trigger' && onChange({ steps, triggers: triggers.map((t, i) => (i === editing.index ? next : t)) })}
      />
      <StepPanel
        step={editing?.kind === 'step' ? steps.find((s) => s.id === editing.id) ?? null : null}
        onClose={() => setEditing(null)}
        options={options}
        onChange={(next) => onChange({ triggers, steps: steps.map((s) => (s.id === next.id ? next : s)) })}
      />
    </div>
  )
}

export function FlowCanvas(props: { flow: Flow; onChange: (f: Flow) => void; options: Options }) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  )
}
