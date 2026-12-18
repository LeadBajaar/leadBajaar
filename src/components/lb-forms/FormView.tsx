'use client'

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FormField, PublicForm, isContent, publicFormsApi } from '@/lib/api/lbForms.api'

const DEFAULT_COLOR = '#3b82f6'
const CONTROL = 'text-[13px] bg-muted border border-border text-foreground focus:bg-card rounded-[8px] transition-colors'

type Answers = Record<string, string | string[]>

/** The same checks the server makes, so people hear about a mistake before they send. */
export function checkAnswers(fields: FormField[], answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of fields) {
    if (isContent(f)) continue
    const label = f.label?.trim() || 'This field'
    const v = answers[f.id]
    const empty = v === undefined || v === '' || (Array.isArray(v) && v.length === 0)
    if (empty) {
      if (f.required) errors[f.id] = `${label} is required.`
      continue
    }
    if (typeof v !== 'string') continue
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.id] = `${label} must be a valid email address.`
    if (f.type === 'phone' && (!/^[+()\-.\s\d]{6,25}$/.test(v) || v.replace(/\D/g, '').length < 6)) errors[f.id] = `${label} must be a valid phone number.`
    if (f.type === 'number' && Number.isNaN(Number(v))) errors[f.id] = `${label} must be a number.`
  }
  return errors
}

function Content({ field }: { field: FormField }) {
  const align = field.align === 'center' ? 'text-center' : 'text-left'
  if (field.type === 'divider') return <hr className="border-border" />
  if (field.type === 'heading') return <h2 className={`-mb-2 text-lg font-bold text-foreground leading-snug tracking-tight ${align}`}>{field.label}</h2>
  if (field.type === 'subheading') return <h3 className={`-mb-2 text-[15px] font-semibold text-text-secondary leading-snug ${align}`}>{field.label}</h3>
  return <p className={`text-[13px] text-text-secondary leading-relaxed whitespace-pre-wrap ${align}`}>{field.label}</p>
}

interface Props {
  form: PublicForm
  slug?: string
  /** Inside another site: no page, no card. */
  embed?: boolean
  /** In the builder: looks and checks like the real thing, sends nothing. */
  preview?: boolean
}

export function FormView({ form, slug, embed = false, preview = false }: Props) {
  const color = form.theme_color && form.theme_color !== '#000000' ? form.theme_color : DEFAULT_COLOR
  const root = useRef<HTMLDivElement>(null)
  const [answers, setAnswers] = useState<Answers>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<{ message: string | null; redirect: string | null } | null>(null)
  const [trap, setTrap] = useState('')

  // Tell the page that holds this form how tall it is, so the frame never scrolls on its own.
  useEffect(() => {
    if (!embed || preview || !root.current || typeof window === 'undefined' || window.parent === window) return
    const post = () => window.parent.postMessage({ type: 'lb-form-height', slug, height: Math.ceil(root.current!.getBoundingClientRect().height) }, '*')
    const observer = new ResizeObserver(post)
    observer.observe(root.current)
    post()
    return () => observer.disconnect()
  }, [embed, preview, slug, done])

  const set = (id: string, value: string | string[]) => {
    setAnswers(prev => ({ ...prev, [id]: value }))
    if (errors[id]) setErrors(prev => { const next = { ...prev }; delete next[id]; return next })
  }

  const toggle = (id: string, option: string, on: boolean) => {
    const current = (answers[id] as string[] | undefined) ?? []
    set(id, on ? [...current, option] : current.filter(o => o !== option))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const found = checkAnswers(form.fields, answers)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(`lbf-${first}`)?.focus()
      return
    }
    if (preview) {
      setFormError('This is a preview, so nothing was sent.')
      return
    }
    setSending(true)
    try {
      const result = await publicFormsApi.submit(slug!, { ...answers, _hp: trap })
      setDone({ message: result.success_message || form.success_message, redirect: result.redirect_url })
      if (result.redirect_url) setTimeout(() => { window.location.href = result.redirect_url! }, 2000)
    } catch (err: any) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors)
      setFormError(err.message)
    } finally {
      setSending(false)
    }
  }

  const wrap = embed || preview ? '' : 'border border-border shadow-xl bg-card rounded-[20px] overflow-hidden'

  if (done) {
    return (
      <div ref={root} className={`w-full max-w-[500px] mx-auto text-center py-12 px-6 ${embed || preview ? '' : 'border border-border bg-card shadow-xl rounded-2xl'}`} role="status">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border" style={{ backgroundColor: `${color}1a`, color, borderColor: `${color}4d` }}>
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-[17px] font-semibold text-foreground mb-2">Thank you</h2>
        <p className="text-[13px] text-text-secondary whitespace-pre-wrap">{done.message || 'Your answers have been received.'}</p>
        {done.redirect && <p className="mt-6 text-xs text-text-tertiary animate-pulse">Taking you on…</p>}
      </div>
    )
  }

  return (
    <div ref={root} className={`w-full max-w-[500px] mx-auto relative ${wrap}`}>
      {!embed && !preview && <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: color }} />}

      <div className={`${embed || preview ? 'px-1 pb-5' : 'px-8 pt-8 pb-6'} border-b border-border`}>
        <h1 className="text-xl font-bold text-foreground leading-tight tracking-tight">{form.title}</h1>
        {form.description && <p className="text-[13px] text-text-secondary mt-2 whitespace-pre-wrap leading-relaxed">{form.description}</p>}
      </div>

      <form onSubmit={submit} noValidate className={`${embed || preview ? 'px-1 pt-6' : 'px-8 pt-8'} pb-8 space-y-6`}>
        {form.fields.map(field => {
          if (isContent(field)) return <Content key={field.id} field={field} />
          const id = `lbf-${field.id}`
          const error = errors[field.id]
          const invalid = error ? 'border-[var(--crm-red)]' : ''
          const described = error ? `${id}-error` : field.help_text ? `${id}-help` : undefined
          const value = answers[field.id]

          return (
            <div key={field.id} className="space-y-2">
              <Label htmlFor={id} className="text-[13px] font-medium text-foreground">
                {field.label}
                {field.required && <span className="text-[var(--crm-red)] ml-1" aria-hidden>*</span>}
              </Label>

              {field.type === 'textarea' ? (
                <Textarea id={id} aria-invalid={!!error} aria-describedby={described} placeholder={field.placeholder || ''} className={`min-h-[88px] resize-y ${CONTROL} ${invalid}`} value={(value as string) || ''} onChange={e => set(field.id, e.target.value)} />
              ) : field.type === 'select' ? (
                <select id={id} aria-invalid={!!error} aria-describedby={described} className={`flex h-10 w-full px-3 ${CONTROL} ${invalid}`} value={(value as string) || ''} onChange={e => set(field.id, e.target.value)}>
                  <option value="" disabled>{field.placeholder || 'Choose one'}</option>
                  {field.options?.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                </select>
              ) : field.type === 'radio' || field.type === 'checkbox' ? (
                <div id={id} tabIndex={-1} role={field.type === 'radio' ? 'radiogroup' : 'group'} aria-labelledby={undefined} aria-describedby={described} className="space-y-2.5 pt-1 outline-none">
                  {field.options?.map((opt, i) => (
                    <label key={i} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-foreground">
                      <input
                        type={field.type}
                        name={field.id}
                        value={opt}
                        checked={field.type === 'radio' ? value === opt : ((value as string[]) || []).includes(opt)}
                        onChange={e => (field.type === 'radio' ? set(field.id, opt) : toggle(field.id, opt, e.target.checked))}
                        className="h-4 w-4 cursor-pointer"
                        style={{ accentColor: color }}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              ) : (
                <Input
                  id={id}
                  type={field.type === 'phone' ? 'tel' : field.type}
                  inputMode={field.type === 'phone' ? 'tel' : undefined}
                  aria-invalid={!!error}
                  aria-describedby={described}
                  placeholder={field.placeholder || ''}
                  className={`h-10 ${CONTROL} ${invalid}`}
                  value={(value as string) || ''}
                  onChange={e => set(field.id, e.target.value)}
                />
              )}

              {error ? (
                <p id={`${id}-error`} className="text-xs text-[var(--crm-red)]">{error}</p>
              ) : field.help_text ? (
                <p id={`${id}-help`} className="text-xs text-text-tertiary">{field.help_text}</p>
              ) : null}
            </div>
          )
        })}

        {/* Hidden from people. A script that fills every box fills this one too, and is ignored. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Leave this empty<input type="text" name="_hp" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
        </div>

        {formError && <p role="alert" className="rounded-lg border border-[var(--crm-red)]/30 bg-[var(--crm-red-soft)] px-3 py-2 text-[13px] text-[var(--crm-red)]">{formError}</p>}

        <Button type="submit" disabled={sending} className="w-full h-11 text-[14px] font-semibold shadow-sm hover:opacity-90 border-none rounded-full" style={{ backgroundColor: color, color: '#fff' }}>
          {sending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending…</> : form.submit_text?.trim() || 'Submit'}
        </Button>

        <p className="text-center text-xs text-text-tertiary">Powered by LeadBajaar</p>
      </form>
    </div>
  )
}
