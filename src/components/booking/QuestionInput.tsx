'use client'

import { useState } from 'react'
import { Checkbox, Dropdown, Field, TextInput } from '@/components/ds'
import { Textarea } from '@/components/ui/textarea'
import type { Question } from '@/types/events'

export type Answer = string | string[]

const OTHER = '__other__'
const inputTypes: Record<string, string> = { email: 'email', phone: 'tel', date: 'date', time: 'time' }

/** One booking question, drawn for its type. */
export function QuestionInput({ question, value, error, onChange }: {
  question: Question; value?: Answer; error?: string; onChange: (value: Answer) => void
}) {
  const options = question.options ?? []
  const type = question.type as string
  const label = question.required ? `${question.question} *` : question.question
  const [other, setOther] = useState(false)

  const many = type === 'checkbox' || type === 'multiselect'
  const one = type === 'radio' || type === 'dropdown' || type === 'select'

  if (many || type === 'radio') {
    const chosen = Array.isArray(value) ? value : value ? [value] : []
    const custom = chosen.find((v) => !options.includes(v)) ?? ''
    const showOther = other || !!custom
    const listed = chosen.filter((v) => options.includes(v))

    const pick = (option: string, checked: boolean) => {
      if (!many) { setOther(false); return onChange(option) }
      const next = checked ? [...chosen, option] : chosen.filter((v) => v !== option)
      onChange(next)
    }
    const toggleOther = (checked: boolean) => {
      setOther(checked)
      onChange(many ? listed : '')
    }

    return (
      <fieldset className="space-y-1">
        <legend className="text-xs font-medium text-text-secondary">{label}</legend>
        <div className="flex flex-col">
          {[...options, ...(question.allowOther ? [OTHER] : [])].map((option) => {
            const isOther = option === OTHER
            const checked = isOther ? showOther : chosen.includes(option)
            const text = isOther ? 'Other' : option
            const change = (next: boolean) => (isOther ? toggleOther(next) : pick(option, next))
            return many ? (
              <Checkbox key={option} label={text} checked={checked} onCheckedChange={(next) => change(next === true)} />
            ) : (
              <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground sm:min-h-8">
                <input type="radio" name={question.id} checked={checked} onChange={() => change(true)} className="h-4 w-4 accent-[var(--crm-selected)]" />
                {text}
              </label>
            )
          })}
        </div>
        {showOther && (
          <TextInput aria-label={`${question.question}: other`} placeholder="Please specify" value={custom} onChange={(e) => onChange(many ? [...listed, e.target.value].filter(Boolean) : e.target.value)} />
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </fieldset>
    )
  }

  const text = typeof value === 'string' ? value : ''

  return (
    <Field label={label} error={error}>
      {(ids) =>
        one ? (
          <Dropdown id={ids.id} value={text} onChange={onChange} placeholder="Select an option" options={options.map((o) => ({ value: o, label: o }))} />
        ) : type === 'textarea' ? (
          <Textarea {...ids} value={text} onChange={(e) => onChange(e.target.value)} className="text-base sm:text-sm" />
        ) : (
          <TextInput {...ids} type={inputTypes[type] ?? 'text'} value={text} onChange={(e) => onChange(e.target.value)} />
        )
      }
    </Field>
  )
}
