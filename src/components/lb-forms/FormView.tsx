'use client'

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FormField, PublicForm, isContent, publicFormsApi } from '@/lib/api/lbForms.api'
import { collectAttribution } from '@/lib/metaAttribution'
import {
  BUTTON, CARD, CONTROL, CONTROL_H, DESCRIPTION, HELP, LABEL, OPTION, OPTION_OFF, OPTION_ON, PAD_X, TITLE,
  accentOf, accentVars, buttonStyle, headerWash,
} from './formStyle'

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

/** Words and dividers between the questions. */
export function Content({ field }: { field: FormField }) {
  const align = field.align === 'center' ? 'text-center' : 'text-left'
  if (field.type === 'divider') return <hr className="my-1 border-border" />
  if (field.type === 'heading') return <h2 className={`pt-2 text-lg font-semibold leading-snug tracking-tight text-foreground ${align}`}>{field.label}</h2>
  if (field.type === 'subheading') return <h3 className={`pt-1 text-[15px] font-semibold leading-snug text-text-secondary ${align}`}>{field.label}</h3>
  return <p className={`text-[14px] leading-relaxed text-text-secondary whitespace-pre-wrap ${align}`}>{field.label}</p>
}

interface Props {
  form: PublicForm
  slug?: string
  /** Inside another site: no card, no wash, so it sits on that page's background. */
  embed?: boolean
  /** In the builder: looks and checks like the real thing, sends nothing. */
  preview?: boolean
}

export function FormView({ form, slug, embed = false, preview = false }: Props) {
  const color = accentOf(form.theme_color)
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
      const result = await publicFormsApi.submit(slug!, { ...answers, _hp: trap, _meta: collectAttribution(embed) })
      setDone({ message: result.success_message || form.success_message, redirect: result.redirect_url })
      if (result.redirect_url) setTimeout(() => { window.location.href = result.redirect_url! }, 2000)
    } catch (err: any) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors)
      setFormError(err.message)
    } finally {
      setSending(false)
    }
  }

  const chrome = !embed
  const frame = chrome ? CARD : 'mx-auto w-full max-w-[520px]'

  if (done) {
    return (
      <div ref={root} style={accentVars(color)} className={`${frame} px-8 py-14 text-center`} role="status">
        <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: `${color}14`, color }}>
          <span className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ backgroundColor: color }} />
          <CheckCircle2 className="relative h-8 w-8" />
        </div>
        <h2 className="text-[22px] font-semibold tracking-tight text-foreground">Thank you</h2>
        <p className="mx-auto mt-2 max-w-sm whitespace-pre-wrap text-[14.5px] leading-relaxed text-text-secondary">{done.message || 'Your answers have been received.'}</p>
        {done.redirect && <p className="mt-6 animate-pulse text-xs text-text-tertiary">Taking you on…</p>}
      </div>
    )
  }

  return (
    <div ref={root} style={accentVars(color)} className={frame}>
      <div className={chrome ? `${PAD_X} pb-7 pt-9` : 'pb-6'} style={chrome ? headerWash(color) : undefined}>
        {chrome && <span className="mb-5 block h-1 w-10 rounded-full" style={{ background: color }} />}
        <h1 className={TITLE}>{form.title}</h1>
        {form.description && <p className={DESCRIPTION}>{form.description}</p>}
      </div>

      <form onSubmit={submit} noValidate className={`${chrome ? `${PAD_X} pb-9 pt-1` : 'pb-2'} space-y-5`}>
        {form.fields.map(field => {
          if (isContent(field)) return <Content key={field.id} field={field} />
          const id = `lbf-${field.id}`
          const error = errors[field.id]
          const invalid = error ? 'border-[var(--crm-red)] [--crm-focus-ring:var(--crm-red)]' : ''
          const described = error ? `${id}-error` : field.help_text ? `${id}-help` : undefined
          const value = answers[field.id]

          return (
            <div key={field.id} className="space-y-2">
              <Label htmlFor={id} className={LABEL}>
                {field.label}
                {field.required && <span className="ml-1 text-[var(--crm-red)]" aria-hidden>*</span>}
              </Label>

              {field.type === 'textarea' ? (
                <Textarea id={id} aria-invalid={!!error} aria-describedby={described} placeholder={field.placeholder || ''} className={`min-h-[112px] resize-y px-4 py-3.5 ${CONTROL} ${invalid}`} value={(value as string) || ''} onChange={e => set(field.id, e.target.value)} />
              ) : field.type === 'select' ? (
                <div className="relative">
                  <select id={id} aria-invalid={!!error} aria-describedby={described} className={`w-full appearance-none pr-11 ${CONTROL_H} ${CONTROL} ${invalid} ${value ? '' : 'text-text-tertiary'}`} value={(value as string) || ''} onChange={e => set(field.id, e.target.value)}>
                    <option value="" disabled>{field.placeholder || 'Choose one'}</option>
                    {field.options?.map((opt, i) => <option key={i} value={opt} className="text-foreground">{opt}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
                </div>
              ) : field.type === 'radio' || field.type === 'checkbox' ? (
                <div id={id} tabIndex={-1} role={field.type === 'radio' ? 'radiogroup' : 'group'} aria-describedby={described} className="space-y-2 outline-none">
                  {field.options?.map((opt, i) => {
                    const on = field.type === 'radio' ? value === opt : ((value as string[]) || []).includes(opt)
                    return (
                      <label key={i} className={`${OPTION} ${on ? OPTION_ON : OPTION_OFF}`}>
                        <input
                          type={field.type}
                          name={field.id}
                          value={opt}
                          checked={on}
                          onChange={e => (field.type === 'radio' ? set(field.id, opt) : toggle(field.id, opt, e.target.checked))}
                          className="h-4 w-4 cursor-pointer"
                          style={{ accentColor: color }}
                        />
                        {opt}
                      </label>
                    )
                  })}
                </div>
              ) : (
                <Input
                  id={id}
                  type={field.type === 'phone' ? 'tel' : field.type}
                  inputMode={field.type === 'phone' ? 'tel' : undefined}
                  aria-invalid={!!error}
                  aria-describedby={described}
                  placeholder={field.placeholder || ''}
                  className={`${CONTROL_H} ${CONTROL} ${invalid}`}
                  value={(value as string) || ''}
                  onChange={e => set(field.id, e.target.value)}
                />
              )}

              {error ? (
                <p id={`${id}-error`} className="text-xs font-medium text-[var(--crm-red)]">{error}</p>
              ) : field.help_text ? (
                <p id={`${id}-help`} className={HELP}>{field.help_text}</p>
              ) : null}
            </div>
          )
        })}

        {/* Hidden from people. A script that fills every box fills this one too, and is ignored. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Leave this empty<input type="text" name="_hp" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
        </div>

        {formError && <p role="alert" className="rounded-xl border border-[var(--crm-red)]/25 bg-[var(--crm-red-soft)] px-4 py-3 text-[13px] text-[var(--crm-red)]">{formError}</p>}

        <div className="pt-2">
          <button type="submit" disabled={sending} className={BUTTON} style={buttonStyle(color)}>
            {sending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : form.submit_text?.trim() || 'Submit'}
          </button>
        </div>

        <p className="pt-1 text-center text-[11px] tracking-wide text-text-tertiary">Powered by <span className="font-semibold text-text-secondary">LeadBajaar</span></p>
      </form>
    </div>
  )
}
