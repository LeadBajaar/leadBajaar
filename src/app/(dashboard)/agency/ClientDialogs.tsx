'use client'

import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { format } from 'date-fns'
import { Badge, Button, Dropdown, Field, TextInput } from '@/components/ds'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

export interface NewClient {
  company_name: string
  owner_name: string
  owner_email: string
  password: string
  plan: string
}

const dialogBox = 'max-h-[90vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl'

export function AddClientDialog({ open, onOpenChange, value, onChange, onSubmit, submitting, result, onCopy }: {
  open: boolean
  onOpenChange: (o: boolean) => void
  value: NewClient
  onChange: (v: NewClient) => void
  onSubmit: () => void
  submitting: boolean
  result: { link: string | null; email: string } | null
  onCopy: () => void
}) {
  const [showPassword, setShowPassword] = React.useState(false)
  const set = (key: keyof NewClient) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${dialogBox} sm:max-w-md`}>
        <DialogTitle className="text-base font-semibold">Add client</DialogTitle>
        <DialogDescription className="text-sm text-text-secondary">
          {result ? `Client added. Send this setup link to ${result.email}.` : 'Creates a separate workspace for your customer.'}
        </DialogDescription>

        {result ? (
          <div className="space-y-3">
            <TextInput readOnly aria-label="Setup link" value={result.link || ''} onFocus={(e) => e.target.select()} />
            <Button className="w-full" onClick={onCopy}>Copy link and close</Button>
          </div>
        ) : (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); onSubmit() }}>
            <Field label="Business name">{(ids) => <TextInput {...ids} required placeholder="Realty Hub Chennai" value={value.company_name} onChange={set('company_name')} />}</Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Owner name">{(ids) => <TextInput {...ids} required placeholder="Full name" value={value.owner_name} onChange={set('owner_name')} />}</Field>
              <Field label="Plan">
                {({ id }) => <Dropdown id={id} placeholder="Plan" value={value.plan} onChange={(plan) => onChange({ ...value, plan })} options={['Starter', 'Pro', 'Enterprise'].map((p) => ({ value: p, label: p }))} />}
              </Field>
            </div>
            <Field label="Owner email">{(ids) => <TextInput {...ids} required type="email" placeholder="client@email.com" value={value.owner_email} onChange={set('owner_email')} />}</Field>
            <Field label="Password (optional)">
              {(ids) => (
                <div className="flex gap-2">
                  <TextInput {...ids} type={showPassword ? 'text' : 'password'} minLength={8} autoComplete="new-password" value={value.password} onChange={set('password')} />
                  <Button variant="outline" size="icon" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </Button>
                </div>
              )}
            </Field>
            <p className="text-xs text-text-secondary">Leave the password empty to get a setup link instead. At least 8 characters.</p>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" loading={submitting}>Add client</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function HistoryDialog({ open, onOpenChange, clientName, logs }: { open: boolean; onOpenChange: (o: boolean) => void; clientName: string; logs: any[] }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${dialogBox} sm:max-w-xl`}>
        <DialogTitle className="text-base font-semibold">Subscription history</DialogTitle>
        <DialogDescription className="text-sm text-text-secondary">{clientName}</DialogDescription>
        {logs.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-secondary">No subscription events yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-text-secondary">
                <tr>{['Date', 'Event', 'Plan', 'New expiry'].map((h) => <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-t border-border">
                    <td className="py-2 pr-3 tabular-nums">{format(new Date(log.created_at), 'd MMM yyyy')}</td>
                    <td className="py-2 pr-3"><Badge>{log.type}</Badge></td>
                    <td className="py-2 pr-3">{log.plan_name}</td>
                    <td className="py-2 tabular-nums">{log.new_expiry ? format(new Date(log.new_expiry), 'd MMM yyyy') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
