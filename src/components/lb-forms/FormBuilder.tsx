'use client'

import * as React from 'react'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle, AlignLeft, ArrowLeft, Calendar, CheckSquare, CircleDot, Copy, Eye, GripVertical, Hash, Heading1,
  Heading2, List, Loader2, Mail, Minus, Pencil, Phone, Plus, Settings, Text, Type, X,
} from 'lucide-react'
import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { FormView } from '@/components/lb-forms/FormView'
import { FieldType, FormField, LBForm, LBFormInput, LeadField, isContent } from '@/lib/api/lbForms.api'

const QUESTIONS: { type: FieldType; icon: any; label: string }[] = [
  { type: 'text', icon: Type, label: 'Short text' },
  { type: 'textarea', icon: AlignLeft, label: 'Long text' },
  { type: 'email', icon: Mail, label: 'Email' },
  { type: 'phone', icon: Phone, label: 'Phone' },
  { type: 'number', icon: Hash, label: 'Number' },
  { type: 'date', icon: Calendar, label: 'Date' },
  { type: 'select', icon: List, label: 'Dropdown' },
  { type: 'radio', icon: CircleDot, label: 'Single choice' },
  { type: 'checkbox', icon: CheckSquare, label: 'Multiple choice' },
]

const CONTENT: { type: FieldType; icon: any; label: string; text: string }[] = [
  { type: 'heading', icon: Heading1, label: 'Heading', text: 'Heading' },
  { type: 'subheading', icon: Heading2, label: 'Subheading', text: 'Subheading' },
  { type: 'paragraph', icon: Text, label: 'Paragraph', text: 'Write a few words for your visitors here.' },
  { type: 'divider', icon: Minus, label: 'Divider', text: '' },
]

const SWATCHES = ['#3b82f6', '#6d4ae0', '#e5484d', '#16a34a', '#f59e0b', '#0f172a']
const LEAD_FIELDS: { value: '' | LeadField; label: string }[] = [
  { value: '', label: 'Work it out automatically' },
  { value: 'name', label: 'Name' },
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Email' },
  { value: 'company', label: 'Company' },
]

const uid = () => `field_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
const hasChoices = (t: FieldType) => ['select', 'radio', 'checkbox'].includes(t)
const labelOf = (t: FieldType) => [...QUESTIONS, ...CONTENT].find(x => x.type === t)?.label ?? 'Field'

const START: FormField[] = [
  { id: uid(), type: 'text', label: 'Name', required: true, placeholder: 'Your full name', maps_to: 'name' },
  { id: uid(), type: 'email', label: 'Email address', required: true, placeholder: 'you@example.com' },
  { id: uid(), type: 'phone', label: 'Phone', required: false, placeholder: '+91 98765 43210' },
]

/** Whether an answer from this form will have a way to reach the person. Mirrors what the server looks for. */
function canMakeLeads(fields: FormField[]) {
  return fields.some(f => !isContent(f) && (f.type === 'email' || f.type === 'phone' || f.maps_to === 'email' || f.maps_to === 'phone' || (!f.maps_to && /phone|mobile|whatsapp/i.test(f.label))))
}

function problems(title: string, fields: FormField[]): string | null {
  if (!title.trim()) return 'Give the form a title.'
  if (!fields.some(f => !isContent(f))) return 'Add at least one question.'
  for (const f of fields) {
    if (f.type !== 'divider' && !f.label.trim()) return isContent(f) ? `A ${labelOf(f.type).toLowerCase()} is empty.` : 'A question has no label.'
    if (hasChoices(f.type) && !(f.options ?? []).some(o => o.trim())) return `"${f.label}" needs at least one choice.`
  }
  return null
}

const FIELD_INPUT = 'h-8 text-[12px] bg-muted border-border'
const SECTION_LABEL = 'text-xs font-semibold text-text-secondary uppercase tracking-wider'
const TILE = 'flex flex-col items-center justify-center p-2.5 gap-1.5 bg-muted border border-border rounded-[8px] hover:border-[var(--crm-primary)]/50 hover:bg-secondary transition-colors text-foreground'

interface Props {
  /** The form being edited; leave out to start a new one. */
  form?: LBForm
  onSave: (input: LBFormInput) => Promise<void>
  onCancel?: () => void
}

export function FormBuilder({ form, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(form?.title ?? 'My new form')
  const [description, setDescription] = useState(form?.description ?? '')
  const [active, setActive] = useState(form?.active ?? true)
  const [autoCreateLead, setAutoCreateLead] = useState(form?.auto_create_lead ?? true)
  const [redirectUrl, setRedirectUrl] = useState(form?.redirect_url ?? '')
  const [themeColor, setThemeColor] = useState(form?.theme_color && form.theme_color !== '#000000' ? form.theme_color : SWATCHES[0])
  const [submitText, setSubmitText] = useState(form?.submit_text ?? '')
  const [successMessage, setSuccessMessage] = useState(form?.success_message ?? '')
  const [fields, setFields] = useState<FormField[]>(form?.fields ?? START)
  const [activeId, setActiveId] = useState<string | null>(null)

  const [saving, setSaving] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  // On a phone the three panels take turns.
  const [panel, setPanel] = useState<'add' | 'canvas' | 'settings'>('canvas')

  const snapshot = useMemo(
    () => JSON.stringify([title, description, active, autoCreateLead, redirectUrl, themeColor, submitText, successMessage, fields]),
    [title, description, active, autoCreateLead, redirectUrl, themeColor, submitText, successMessage, fields],
  )
  const [saved, setSaved] = useState(snapshot)
  const dirty = snapshot !== saved

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const current = fields.find(f => f.id === activeId)
  const leadsWarning = autoCreateLead && !canMakeLeads(fields)
  const hasName = fields.some(f => f.maps_to === 'name' || (!isContent(f) && !f.maps_to && /name/i.test(f.label) && !/company|business|organi[sz]ation/i.test(f.label)))

  const add = (type: FieldType) => {
    const content = CONTENT.find(c => c.type === type)
    const next: FormField = {
      id: uid(), type, label: content ? content.text : labelOf(type), required: false, placeholder: '',
      ...(hasChoices(type) ? { options: ['Option 1', 'Option 2'] } : {}),
      ...(content && type !== 'divider' ? { align: 'left' as const } : {}),
    }
    setFields(prev => {
      const at = prev.findIndex(f => f.id === activeId)
      return at === -1 ? [...prev, next] : [...prev.slice(0, at + 1), next, ...prev.slice(at + 1)]
    })
    setActiveId(next.id)
    setPanel('canvas')
  }

  const patch = (id: string, changes: Partial<FormField>) => setFields(prev => prev.map(f => (f.id === id ? { ...f, ...changes } : f)))
  const remove = (id: string) => { setFields(prev => prev.filter(f => f.id !== id)); if (activeId === id) setActiveId(null) }
  const copy = (id: string) => {
    const at = fields.findIndex(f => f.id === id)
    if (at === -1) return
    const twin = { ...fields[at], id: uid(), maps_to: null }
    setFields([...fields.slice(0, at + 1), twin, ...fields.slice(at + 1)])
    setActiveId(twin.id)
  }

  const reorder = (r: DropResult) => {
    if (!r.destination) return
    const items = Array.from(fields)
    const [moved] = items.splice(r.source.index, 1)
    items.splice(r.destination.index, 0, moved)
    setFields(items)
  }

  const save = async () => {
    const problem = problems(title, fields)
    if (problem) { toast.error(problem); return }
    setSaving(true)
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        active,
        auto_create_lead: autoCreateLead,
        redirect_url: redirectUrl.trim() || null,
        theme_color: themeColor,
        submit_text: submitText.trim() || null,
        success_message: successMessage.trim() || null,
        fields: fields.map(f => ({ ...f, label: f.label.trim(), options: hasChoices(f.type) ? (f.options ?? []).map(o => o.trim()).filter(Boolean) : undefined })),
      })
      setSaved(snapshot)
    } catch (err: any) {
      toast.error(err?.message || 'The form could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const preview = { id: form?.id ?? 0, title, description, fields, theme_color: themeColor, redirect_url: redirectUrl, submit_text: submitText, success_message: successMessage }

  const leave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm('You have changes that are not saved. Leave without saving?')) e.preventDefault()
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[var(--crm-bg)] overflow-hidden z-20">
      {/* Top bar */}
      <div className="shrink-0 h-[52px] border-b border-border bg-card flex items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/lb-forms" onClick={leave} aria-label="Back to forms">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-text-secondary"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <span className="font-semibold text-[13px] text-foreground truncate">{form ? title || 'Edit form' : 'New form'}</span>
          {dirty && <span className="shrink-0 text-xs text-text-tertiary">· Unsaved changes</span>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => setPreviewing(p => !p)} className="h-8 px-3 text-[12px] gap-1.5">
            {previewing ? <><Pencil className="h-3.5 w-3.5" />Edit</> : <><Eye className="h-3.5 w-3.5" />Preview</>}
          </Button>
          {onCancel && <Button variant="outline" onClick={onCancel} disabled={saving} className="hidden sm:inline-flex h-8 px-3 text-[12px]">Cancel</Button>}
          <Button onClick={save} disabled={saving || (!!form && !dirty)} className="bg-primary hover:opacity-90 text-white h-8 px-4 text-[12px] font-medium rounded-full shadow-sm">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : form ? 'Save changes' : 'Create form'}
          </Button>
        </div>
      </div>

      {/* Panel switch, phones only */}
      {!previewing && (
        <div className="lg:hidden shrink-0 grid grid-cols-3 border-b border-border bg-card text-[12px] font-medium" role="tablist">
          {([['add', 'Add'], ['canvas', 'Form'], ['settings', activeId ? 'Edit field' : 'Settings']] as const).map(([key, text]) => (
            <button key={key} role="tab" aria-selected={panel === key} onClick={() => setPanel(key)} className={`py-2.5 border-b-2 ${panel === key ? 'border-[var(--crm-primary)] text-foreground' : 'border-transparent text-text-secondary'}`}>{text}</button>
          ))}
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {previewing ? (
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            <p className="mx-auto mb-4 max-w-[500px] text-center text-xs text-text-tertiary">Preview. This is how visitors see it. Nothing you type here is sent.</p>
            <div className="mx-auto max-w-[500px] rounded-[20px] border border-border bg-card p-6 sm:p-8 shadow-lg">
              <FormView form={preview} preview />
            </div>
          </div>
        ) : (
          <>
            {/* Add */}
            <div className={`${panel === 'add' ? 'flex' : 'hidden'} lg:flex w-full lg:w-[260px] shrink-0 bg-card lg:border-r border-border flex-col overflow-hidden`}>
              <div className="hidden lg:flex p-3 font-semibold text-[13px] text-foreground border-b border-border items-center gap-2"><Plus className="h-3.5 w-3.5" /> Add to form</div>
              <div className="p-3 overflow-y-auto flex-1 space-y-5">
                <div>
                  <div className={`${SECTION_LABEL} mb-2 px-1`}>Content</div>
                  <div className="grid grid-cols-2 gap-2">
                    {CONTENT.map(c => (
                      <button key={c.type} onClick={() => add(c.type)} className={TILE}>
                        <c.icon className="h-4 w-4 text-text-secondary" /><span className="text-xs font-medium">{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className={`${SECTION_LABEL} mb-2 px-1`}>Questions</div>
                  <div className="grid grid-cols-2 gap-2">
                    {QUESTIONS.map(q => (
                      <button key={q.type} onClick={() => add(q.type)} className={TILE}>
                        <q.icon className="h-4 w-4 text-text-secondary" /><span className="text-xs font-medium text-center">{q.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Canvas: the form exactly as visitors see it, with handles for editing */}
            <div className={`${panel === 'canvas' ? 'block' : 'hidden'} lg:block flex-1 min-w-0 overflow-y-auto p-4 md:p-8`} onClick={() => setActiveId(null)}>
              <div className="relative mx-auto w-full max-w-[500px] overflow-hidden rounded-[20px] border border-border bg-card shadow-xl" onClick={e => e.stopPropagation()}>
                <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: themeColor }} />

                <div className="space-y-2 border-b border-border px-8 pb-6 pt-8">
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Form title" aria-label="Form title" className="h-auto border-0 bg-transparent px-0 text-xl font-bold leading-tight tracking-tight text-foreground shadow-none placeholder:text-text-tertiary focus-visible:ring-0" />
                  <Textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    onInput={e => { e.currentTarget.style.height = 'auto'; e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px` }}
                    placeholder="Say what this form is for…"
                    aria-label="Form description"
                    rows={1}
                    className="min-h-0 resize-none border-0 bg-transparent px-0 py-0 text-[13px] leading-relaxed text-text-secondary shadow-none [field-sizing:content] placeholder:text-text-tertiary focus-visible:ring-0"
                  />
                </div>

                <div className="px-8 pb-8 pt-5">
                  <DragDropContext onDragEnd={reorder}>
                    <Droppable droppableId="form-canvas">
                      {drop => (
                        <div {...drop.droppableProps} ref={drop.innerRef}>
                          {fields.map((field, index) => {
                            const selected = activeId === field.id
                            return (
                              <Draggable key={field.id} draggableId={field.id} index={index}>
                                {(drag, snap) => (
                                  <div
                                    ref={drag.innerRef}
                                    {...drag.draggableProps}
                                    onClick={() => { setActiveId(field.id); setPanel('settings') }}
                                    className={`group relative -mx-6 cursor-pointer rounded-xl px-6 py-3 ${field.type === 'heading' || field.type === 'subheading' ? 'pb-1' : ''} transition-shadow ${selected ? 'bg-[var(--crm-primary)]/[0.04] ring-2 ring-[var(--crm-primary)]/40' : 'hover:ring-1 hover:ring-border'} ${snap.isDragging ? 'z-50 bg-card shadow-xl ring-1 ring-border' : ''}`}
                                  >
                                    <div {...drag.dragHandleProps} aria-label="Drag to reorder" className={`absolute left-1 top-3 flex h-6 w-5 items-center justify-center rounded text-text-tertiary hover:text-foreground ${selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                      <GripVertical className="h-4 w-4" />
                                    </div>
                                    <div className={`absolute right-1.5 top-1.5 z-10 flex gap-0.5 rounded-lg border border-border bg-card p-0.5 shadow-sm ${selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                      <button onClick={e => { e.stopPropagation(); copy(field.id) }} aria-label="Duplicate" className="rounded-md p-1 text-text-tertiary hover:bg-muted hover:text-foreground"><Copy className="h-3.5 w-3.5" /></button>
                                      <button onClick={e => { e.stopPropagation(); remove(field.id) }} aria-label="Remove" className="rounded-md p-1 text-text-tertiary hover:bg-[var(--crm-red-soft)] hover:text-[var(--crm-red)]"><X className="h-3.5 w-3.5" /></button>
                                    </div>

                                    {/* Everything below is drawn as the visitor sees it; clicks go to the row, not the controls. */}
                                    <div className="pointer-events-none">
                                      {isContent(field) ? (
                                        field.type === 'divider' ? <hr className="my-2 border-border" /> : (
                                          <p className={`whitespace-pre-wrap break-words ${field.align === 'center' ? 'text-center' : 'text-left'} ${field.type === 'heading' ? 'text-lg font-bold leading-snug tracking-tight text-foreground' : field.type === 'subheading' ? 'text-[15px] font-semibold leading-snug text-text-secondary' : 'text-[13px] leading-relaxed text-text-secondary'}`}>
                                            {field.label || <span className="text-text-tertiary">Empty {labelOf(field.type).toLowerCase()}</span>}
                                          </p>
                                        )
                                      ) : (
                                        <div className="space-y-2">
                                          <Label className="text-[13px] font-medium text-foreground">
                                            {field.label || <span className="text-text-tertiary">Untitled question</span>}
                                            {field.required && <span className="ml-1 text-[var(--crm-red)]">*</span>}
                                          </Label>
                                          {field.type === 'textarea' ? (
                                            <Textarea readOnly tabIndex={-1} placeholder={field.placeholder || ''} className="min-h-[88px] resize-none rounded-[8px] border border-border bg-muted text-[13px]" />
                                          ) : field.type === 'select' ? (
                                            <div className="flex h-10 w-full items-center justify-between rounded-[8px] border border-border bg-muted px-3 text-[13px] text-text-tertiary">
                                              {field.placeholder || 'Choose one'}<span aria-hidden>⌄</span>
                                            </div>
                                          ) : field.type === 'radio' || field.type === 'checkbox' ? (
                                            <div className="space-y-2.5 pt-1">
                                              {field.options?.map((o, i) => (
                                                <label key={i} className="flex items-center gap-2.5 text-[13px] text-foreground">
                                                  <input type={field.type} readOnly tabIndex={-1} checked={false} onChange={() => {}} className="h-4 w-4" style={{ accentColor: themeColor }} />
                                                  {o}
                                                </label>
                                              ))}
                                            </div>
                                          ) : (
                                            <Input readOnly tabIndex={-1} type="text" placeholder={field.placeholder || ''} className="h-10 rounded-[8px] border border-border bg-muted text-[13px]" />
                                          )}
                                          {field.help_text && <p className="text-xs text-text-tertiary">{field.help_text}</p>}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            )
                          })}
                          {drop.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>

                  {fields.length === 0 && <p className="rounded-xl border border-dashed border-border py-10 text-center text-[13px] text-text-tertiary">Your form is empty. Add a heading or a question.</p>}

                  <div className="pointer-events-none pt-3">
                    <div className="flex h-11 w-full items-center justify-center rounded-full text-[14px] font-semibold text-white shadow-sm" style={{ backgroundColor: themeColor }}>{submitText.trim() || 'Submit'}</div>
                    <p className="mt-6 text-center text-xs text-text-tertiary">Powered by LeadBajaar</p>
                  </div>
                </div>
              </div>
              <div className="h-16" />
            </div>

            {/* Settings */}
            <div className={`${panel === 'settings' ? 'block' : 'hidden'} lg:block w-full lg:w-[290px] shrink-0 bg-card lg:border-l border-border overflow-y-auto`}>
              {current ? (
                <>
                  <div className="p-3 font-semibold text-[13px] text-foreground border-b border-border flex items-center justify-between bg-muted">
                    <span className="flex items-center gap-1.5"><Settings className="h-3.5 w-3.5 text-text-secondary" />{labelOf(current.type)} settings</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" aria-label="Back to form settings" onClick={() => setActiveId(null)}><X className="h-3.5 w-3.5" /></Button>
                  </div>
                  <div className="p-4 space-y-5">
                    {current.type !== 'divider' && (
                      <div className="space-y-1.5">
                        <Label className={SECTION_LABEL}>{isContent(current) ? 'Text' : 'Question'}</Label>
                        {current.type === 'paragraph'
                          ? <Textarea value={current.label} onChange={e => patch(current.id, { label: e.target.value })} rows={5} className="text-[12px] bg-muted border-border" />
                          : <Input value={current.label} onChange={e => patch(current.id, { label: e.target.value })} className={FIELD_INPUT} />}
                      </div>
                    )}

                    {isContent(current) && current.type !== 'divider' && (
                      <div className="space-y-1.5">
                        <Label className={SECTION_LABEL}>Alignment</Label>
                        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-muted p-1">
                          {(['left', 'center'] as const).map(a => (
                            <button key={a} onClick={() => patch(current.id, { align: a })} className={`rounded-md py-1.5 text-xs font-medium capitalize ${(current.align ?? 'left') === a ? 'bg-card text-foreground shadow-sm' : 'text-text-secondary'}`}>{a}</button>
                          ))}
                        </div>
                      </div>
                    )}

                    {!isContent(current) && (
                      <>
                        {current.type !== 'radio' && current.type !== 'checkbox' && (
                          <div className="space-y-1.5">
                            <Label className={SECTION_LABEL}>Placeholder</Label>
                            <Input value={current.placeholder ?? ''} onChange={e => patch(current.id, { placeholder: e.target.value })} placeholder="Shown inside the box" className={FIELD_INPUT} />
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <Label className={SECTION_LABEL}>Help text</Label>
                          <Input value={current.help_text ?? ''} onChange={e => patch(current.id, { help_text: e.target.value })} placeholder="A hint under the question" className={FIELD_INPUT} />
                        </div>
                        <div className="flex items-center justify-between p-2.5 bg-muted rounded-[8px] border border-border">
                          <div><Label className="text-[12px] font-medium">Required</Label><p className="text-xs text-text-tertiary">Visitors must answer</p></div>
                          <Switch checked={!!current.required} onCheckedChange={v => patch(current.id, { required: v })} />
                        </div>
                        {['text', 'email', 'phone', 'number'].includes(current.type) && (
                          <div className="space-y-1.5">
                            <Label className={SECTION_LABEL}>Fills in on the lead</Label>
                            <select value={current.maps_to ?? ''} onChange={e => patch(current.id, { maps_to: (e.target.value || null) as LeadField | null })} className="h-8 w-full rounded-md border border-border bg-muted px-2 text-[12px] text-foreground">
                              {LEAD_FIELDS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            <p className="text-xs text-text-tertiary">Used when this form creates leads.</p>
                          </div>
                        )}
                        {hasChoices(current.type) && (
                          <div className="space-y-2 pt-3 border-t border-border">
                            <Label className={SECTION_LABEL}>Choices</Label>
                            {current.options?.map((opt, idx) => (
                              <div key={idx} className="flex gap-1.5 items-center">
                                <Input value={opt} onChange={e => patch(current.id, { options: current.options!.map((o, i) => (i === idx ? e.target.value : o)) })} className="h-7 text-[12px] bg-muted border-border px-2" />
                                <Button variant="ghost" size="icon" aria-label="Remove choice" className="h-7 w-7 shrink-0 text-[var(--crm-red)]" onClick={() => patch(current.id, { options: current.options!.filter((_, i) => i !== idx) })}><X className="h-3.5 w-3.5" /></Button>
                              </div>
                            ))}
                            <Button variant="outline" size="sm" className="w-full h-7 text-xs border-dashed" onClick={() => patch(current.id, { options: [...(current.options ?? []), `Option ${(current.options?.length ?? 0) + 1}`] })}><Plus className="h-3 w-3 mr-1" />Add choice</Button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 font-semibold text-[13px] text-foreground border-b border-border flex items-center gap-1.5 bg-muted"><Settings className="h-3.5 w-3.5 text-text-secondary" /> Form settings</div>
                  <div className="p-4 space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="pr-4"><Label className="text-[12px] font-medium">Accepting answers</Label><p className="text-xs text-text-tertiary">Switch off to close the form</p></div>
                      <Switch checked={active} onCheckedChange={setActive} />
                    </div>

                    <div className="pt-4 border-t border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="pr-4"><Label className="text-[12px] font-medium">Create a lead from each answer</Label><p className="text-xs text-text-tertiary">Repeat visitors are matched by phone or email and keep their stage.</p></div>
                        <Switch checked={autoCreateLead} onCheckedChange={setAutoCreateLead} />
                      </div>
                      {leadsWarning && (
                        <div role="alert" className="flex gap-2 rounded-lg border border-amber-300/60 bg-amber-50 p-2.5 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          <span>No lead will be made: this form has no Email or Phone question. Answers are still saved.</span>
                        </div>
                      )}
                      {autoCreateLead && !leadsWarning && !hasName && <p className="text-xs text-text-tertiary">There is no name question, so leads will be named after their email or phone.</p>}
                    </div>

                    <div className="pt-4 border-t border-border space-y-2">
                      <Label className="text-[12px] font-medium">Accent colour</Label>
                      <div className="flex flex-wrap items-center gap-2">
                        {SWATCHES.map(c => (
                          <button key={c} onClick={() => setThemeColor(c)} aria-label={`Use ${c}`} aria-pressed={themeColor === c} className={`h-7 w-7 rounded-full border-2 ${themeColor === c ? 'border-foreground' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                        ))}
                        <input type="color" value={themeColor} onChange={e => setThemeColor(e.target.value)} aria-label="Custom colour" className="h-7 w-7 cursor-pointer rounded-full border border-border bg-transparent p-0" />
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-4 border-t border-border">
                      <Label className="text-[12px] font-medium">Button text</Label>
                      <Input value={submitText} onChange={e => setSubmitText(e.target.value)} maxLength={60} placeholder="Submit" className={FIELD_INPUT} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[12px] font-medium">Thank-you message</Label>
                      <Textarea value={successMessage} onChange={e => setSuccessMessage(e.target.value)} maxLength={500} rows={3} placeholder="Thanks! We will call you within a day." className="text-[12px] bg-muted border-border" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[12px] font-medium">Go to a page afterwards <span className="font-normal text-text-tertiary">(optional)</span></Label>
                      <Input value={redirectUrl} onChange={e => setRedirectUrl(e.target.value)} placeholder="https://yourwebsite.com/thank-you" className={FIELD_INPUT} />
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
