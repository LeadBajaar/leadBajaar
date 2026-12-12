'use client'

import * as React from 'react'
import { Archive, NotebookPen, Pencil, Phone, Trash2, UserPlus } from 'lucide-react'
import {
  ActionMenu, Avatar, Badge, Button, ChatBubble, Checkbox, ConfirmDialog, DatePicker, Dropdown, Field, FilterChip, Hint,
  InlineError, LeadTable, MessageBox, Pagination, SaveStatus, ScreenState, SearchInput, SidePanel, Skeleton, StageBadge,
  Tabs, Tag, TextInput, Toast, Toggle, notify, type ScreenKind,
} from '@/components/ds'
import { unplacedRoutes } from '@/components/ds/shell/nav'
import { rows, stages } from '../sample'

const colours = [
  ['Page', 'bg-background'], ['Panel', 'bg-card'], ['Text', 'bg-foreground'], ['Muted', 'bg-[var(--crm-text-secondary)]'], ['Border', 'bg-border'],
  ['Main button', 'bg-primary'], ['Coral 500', 'bg-coral-500'], ['Selected', 'bg-selected'], ['Focus', 'bg-[var(--crm-focus)]'],
  ['Success', 'bg-success'], ['Warning', 'bg-warning'], ['Danger', 'bg-destructive'], ['WhatsApp', 'bg-whatsapp'], ['Shell', 'bg-shell-bg'], ['Active menu', 'bg-shell-active'],
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}
const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>

const variants = [['Main', 'main', 'Save'], ['Outline', 'outline', 'Call'], ['Text', 'text', 'Cancel'], ['Danger', 'danger', 'Delete'], ['WhatsApp', 'whatsapp', 'Send']] as const

export function Gallery() {
  const [tab, setTab] = React.useState<'chat' | 'activity' | 'notes'>('chat')
  const [page, setPage] = React.useState(1)
  const [date, setDate] = React.useState<Date>()
  const [stage, setStage] = React.useState<string>()
  const [chip, setChip] = React.useState('All')
  const [tags, setTags] = React.useState(['Real estate', 'Lead gen'])
  const [confirm, setConfirm] = React.useState(false)
  const [panel, setPanel] = React.useState(false)
  const [status, setStatus] = React.useState<'ready' | 'loading' | 'empty' | 'error'>('ready')
  const [messages, setMessages] = React.useState(['Thanks for reaching out. What do you need help with?'])

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold">Design system</h1>
        <p className="text-sm text-text-secondary">Shared components with sample data.</p>
      </div>

      <Section title="Colours">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {colours.map(([name, cls]) => (
            <div key={name}><div className={`h-10 rounded-md border border-border ${cls}`} /><p className="mt-1 text-xs text-text-secondary">{name}</p></div>
          ))}
        </div>
      </Section>

      <Section title="Type">
        <p className="text-2xl font-semibold">Lead detail · 24</p>
        <p className="text-xl font-semibold">Contact information · 20</p>
        <p className="text-base font-semibold">Conversation · 16</p>
        <p className="text-sm">Body text · 14 · हिन्दी पाठ</p>
        <p className="text-xs text-text-secondary">Caption · 12</p>
      </Section>

      <Section title="Buttons">
        <div className="overflow-x-auto">
          <table className="text-left text-xs text-text-secondary">
            <thead><tr>{['', 'Default', 'Hover', 'Focus', 'Disabled', 'Loading'].map((h) => <th key={h} className="px-2 py-1 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {variants.map(([name, v, label]) => (
                <tr key={v}>
                  <th className="pr-2 font-medium">{name}</th>
                  <td className="p-2"><Button variant={v}>{label}</Button></td>
                  <td className="p-2"><Button variant={v} data-preview="hover">{label}</Button></td>
                  <td className="p-2"><Button variant={v} data-preview="focus">{label}</Button></td>
                  <td className="p-2"><Button variant={v} disabled>{label}</Button></td>
                  <td className="p-2"><Button variant={v} loading>{label}</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Row>
          <Button variant="outline" size="sm"><Phone aria-hidden="true" />Small</Button>
          <Hint text="Add a note to this lead"><Button variant="outline" size="icon" aria-label="Add note"><NotebookPen aria-hidden="true" /></Button></Hint>
          <span className="text-xs text-text-secondary">Hover or focus the icon for the tooltip.</span>
        </Row>
      </Section>

      <Section title="Fields">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Default">{(a) => <TextInput {...a} placeholder="Enter name" />}</Field>
          <Field label="Error" error="This field is required">{(a) => <TextInput {...a} placeholder="Enter name" />}</Field>
          <Field label="Disabled">{(a) => <TextInput {...a} placeholder="Enter name" disabled />}</Field>
          <Field label="Search">{() => <SearchInput placeholder="Search leads" />}</Field>
          <Field label="Stage">{(a) => <Dropdown id={a.id} value={stage} onChange={setStage} placeholder="Select stage" options={Object.entries(stages).map(([value, s]) => ({ value, label: s.label }))} />}</Field>
          <Field label="Date">{() => <DatePicker value={date} onChange={setDate} />}</Field>
        </div>
      </Section>

      <Section title="Selection">
        <Row>
          <Checkbox label="Default" /><Checkbox label="Checked" defaultChecked /><Checkbox label="Mixed" checked="indeterminate" /><Checkbox label="Disabled" disabled />
        </Row>
        <Row><Toggle label="Off" /><Toggle label="On" defaultChecked /><Toggle label="Disabled" disabled /></Row>
        <Row>
          {['All', 'Qualified', 'Follow up'].map((c) => <FilterChip key={c} selected={chip === c} onSelect={() => setChip(c)}>{c}</FilterChip>)}
          <FilterChip onRemove={() => undefined}>Website</FilterChip>
          <FilterChip add>Add filter</FilterChip>
        </Row>
        <Pagination page={page} pages={24} onChange={setPage} />
      </Section>

      <Section title="Tabs and menu">
        <Tabs value={tab} onChange={setTab} tabs={[{ value: 'chat', label: 'Conversation' }, { value: 'activity', label: 'Activity' }, { value: 'notes', label: 'Notes', count: 2 }]} />
        <Row>
          <ActionMenu label="Lead actions" items={[
            { label: 'Edit', icon: Pencil }, { label: 'Assign owner', icon: UserPlus }, { label: 'Add note', icon: NotebookPen }, { label: 'Archive', icon: Archive },
            { label: 'Delete', icon: Trash2, danger: true, onSelect: () => setConfirm(true) },
          ]} />
          <Button variant="outline" onClick={() => setPanel(true)}>Open side panel</Button>
          <Button variant="danger" onClick={() => setConfirm(true)}>Delete</Button>
        </Row>
      </Section>

      <Section title="Badges, tags and avatars">
        <Row>{Object.values(stages).map((s) => <StageBadge key={s.label} {...s} />)}<Badge>Chatbot</Badge><Badge tone="success">Active</Badge><Badge tone="warning">Paused</Badge><Badge tone="danger">Failed</Badge></Row>
        <Row>{tags.map((t) => <Tag key={t} onRemove={() => setTags((x) => x.filter((y) => y !== t))}>{t}</Tag>)}{!tags.length && <Button variant="text" size="sm" onClick={() => setTags(['Real estate', 'Lead gen'])}>Reset tags</Button>}</Row>
        <Row><Avatar name="Asha Example" src="/logo-sm.png" /><Avatar name="Imran Sample" /><Avatar name="Sales team" kind="group" /><Avatar name="Add person" kind="add" /></Row>
      </Section>

      <Section title="Lead table">
        <Row>{(['ready', 'loading', 'empty', 'error'] as const).map((s) => <FilterChip key={s} selected={status === s} onSelect={() => setStatus(s)}>{s}</FilterChip>)}</Row>
        <LeadTable rows={rows} status={status} onRetry={() => setStatus('ready')} onDelete={() => setConfirm(true)} />
      </Section>

      <Section title="Feedback">
        <Toast kind="success">Lead updated.</Toast>
        <Toast kind="warning">Follow-up is due tomorrow.</Toast>
        <Toast kind="error">Message was not sent.</Toast>
        <Button variant="outline" onClick={() => notify('success', 'Lead updated.')}>Show a toast</Button>
        <InlineError onRetry={() => undefined}>Something went wrong. Try again later.</InlineError>
        <Row><SaveStatus state="saving" /><SaveStatus state="saved" /><SaveStatus state="error" onRetry={() => undefined} /></Row>
        <div className="flex max-w-sm items-center gap-3"><Skeleton className="h-9 w-9 rounded-full" /><Skeleton className="h-3 flex-1" /></div>
      </Section>

      <Section title="Screen states">
        <div className="grid gap-3 sm:grid-cols-2">
          {(['loading', 'empty', 'error', 'no-permission', 'plan-locked'] as ScreenKind[]).map((k) => <ScreenState key={k} kind={k} />)}
        </div>
      </Section>

      <Section title="Conversation">
        <div className="space-y-2">
          <ChatBubble from="lead" time="10:24 AM">Hi, I am interested in your marketing service.</ChatBubble>
          {messages.map((m, i) => <ChatBubble key={i} from="me" time="10:27 AM">{m}</ChatBubble>)}
        </div>
        <MessageBox onSend={(t) => setMessages((m) => [...m, t])} />
      </Section>

      <Section title="Waiting for your decision">
        <p className="text-sm text-text-secondary">DESIGN.md does not say where these go, so they are not in the menu:</p>
        <Row>{unplacedRoutes.map((r) => <Badge key={r}>{r}</Badge>)}</Row>
      </Section>

      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Delete lead?" description="This cannot be undone." onConfirm={() => notify('success', 'Sample lead deleted.')} />
      <SidePanel open={panel} onOpenChange={setPanel} title="Lead details">
        <div className="space-y-3">
          <Field label="Name">{(a) => <TextInput {...a} defaultValue="Asha Example" />}</Field>
          <SaveStatus state="saved" />
        </div>
      </SidePanel>
    </div>
  )
}
