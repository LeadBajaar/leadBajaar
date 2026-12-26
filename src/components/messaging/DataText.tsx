'use client'

/* A text box with a list of data to drop in where the cursor is, so no codes need remembering. */
import { useRef } from 'react'
import { Plus } from 'lucide-react'
import { Button, Field, TextArea, TextInput } from '@/components/ds'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { type DataField, previewText } from '@/lib/placeholders'

export function DataText({ label, value, onChange, fields, rows, maxLength, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; fields: DataField[]
  /** More than one line when given. */
  rows?: number
  maxLength: number
  placeholder?: string
}) {
  const box = useRef<HTMLTextAreaElement & HTMLInputElement>(null)
  const inserted = useRef<number | null>(null)

  const insert = (key: string) => {
    const code = `{{${key}}}`
    const start = box.current?.selectionStart ?? value.length
    const end = box.current?.selectionEnd ?? start
    const next = value.slice(0, start) + code + value.slice(end)
    if (next.length > maxLength) return
    inserted.current = start + code.length
    onChange(next)
  }

  return (
    <div className="space-y-1">
      <Field label={label}>
        {(ids) => {
          const props = { ...ids, ref: box, value, maxLength, placeholder, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) }
          return rows ? <TextArea {...props} rows={rows} /> : <TextInput {...props} />
        }}
      </Field>
      {value.includes('{{') && (
        <p className="whitespace-pre-line break-words rounded-md bg-muted px-2 py-1 text-xs text-text-secondary"><span className="font-semibold text-foreground">Example: </span>{previewText(value, fields)}</p>
      )}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" aria-label={`Insert data into ${label.toLowerCase()}`}><Plus aria-hidden="true" />Insert data</Button>
        </DropdownMenuTrigger>
        {/* The cursor goes back into the text, after what was added. */}
        <DropdownMenuContent align="start" className="max-h-64 min-w-52 overflow-y-auto" onCloseAutoFocus={(e) => {
          if (inserted.current === null) return
          e.preventDefault()
          box.current?.focus()
          box.current?.setSelectionRange(inserted.current, inserted.current)
          inserted.current = null
        }}>
          {fields.map((f) => <DropdownMenuItem key={f.value} className="min-h-11 sm:min-h-8" onSelect={() => insert(f.value)}>{f.label}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
