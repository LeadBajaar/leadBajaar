'use client'

import * as React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Download, Loader2, Table as TableIcon, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LBForm, LBFormSubmission, isContent, lbFormsApi } from '@/lib/api/lbForms.api'

interface Column { key: string; label: string; legacyKey?: string }

const show = (v: unknown) => (Array.isArray(v) ? v.join(', ') : v === undefined || v === null || v === '' ? '' : String(v))

/** A cell that starts with = + - or @ would run as a formula when the file is opened in Excel. */
const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`

export default function SubmissionsPage() {
  const id = useParams().id as string
  const [form, setForm] = useState<LBForm | null>(null)
  const [submissions, setSubmissions] = useState<LBFormSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([lbFormsApi.get(id), lbFormsApi.submissions(id)])
      .then(([f, s]) => { setForm(f); setSubmissions(s) })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false))
  }, [id])

  // The questions the form has now, then anything answered under a question that has since been removed or reworded.
  const columns = useMemo<Column[]>(() => {
    const current: Column[] = (form?.fields ?? []).filter(f => !isContent(f)).map(f => ({ key: f.id, label: f.label, legacyKey: f.label }))
    const known = new Set(current.flatMap(c => [c.key, c.legacyKey]))
    const extra = new Map<string, string>()
    for (const s of submissions) {
      for (const key of Object.keys(s.data ?? {})) {
        if (!known.has(key) && !extra.has(key)) extra.set(key, s.labels?.[key] || key)
      }
    }
    return [...current, ...Array.from(extra, ([key, label]) => ({ key, label: `${label} (removed)` }))]
  }, [form, submissions])

  const value = (s: LBFormSubmission, c: Column) => show(s.data?.[c.key] ?? (c.legacyKey ? s.data?.[c.legacyKey] : undefined))

  const exportCsv = () => {
    const head = ['Submitted at', 'Lead created', ...columns.map(c => c.label)]
    const rows = submissions.map(s => [new Date(s.created_at).toLocaleString(), s.lead_id ? 'Yes' : 'No', ...columns.map(c => value(s, c))])
    const csv = [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `${(form?.slug ?? 'form')}-answers.csv` })
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="flex min-h-[400px] flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--crm-primary)]" /></div>
  }

  if (failed || !form) {
    return <div className="flex min-h-[400px] flex-col items-center justify-center gap-3"><p className="text-[14px] text-foreground">The answers could not be loaded.</p><Button variant="outline" onClick={() => location.reload()}>Try again</Button></div>
  }

  const preview = columns.slice(0, 4)

  return (
    <div className="absolute inset-0 flex flex-col bg-[var(--crm-bg)] overflow-hidden z-20">
      <div className="shrink-0 h-[56px] border-b border-border bg-card flex items-center justify-between gap-3 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/lb-forms" aria-label="Back to forms"><Button variant="ghost" size="icon" className="h-8 w-8 text-text-secondary"><ArrowLeft className="h-4 w-4" /></Button></Link>
          <div className="min-w-0 truncate font-semibold text-[14px] text-foreground">{form.title}<span className="ml-2 font-normal text-text-secondary">{submissions.length} {submissions.length === 1 ? 'answer' : 'answers'}</span></div>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={submissions.length === 0} className="gap-2 border-border shrink-0"><Download className="h-4 w-4" />Export CSV</Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
          {submissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-card rounded-2xl border border-border">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4"><TableIcon className="h-8 w-8 text-text-tertiary" /></div>
              <h3 className="text-lg font-medium text-foreground">No answers yet</h3>
              <p className="text-sm text-text-secondary mt-1">Share your form to start collecting them.</p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-text-secondary whitespace-nowrap">Received</th>
                      {preview.map(c => <th key={c.key} className="px-4 py-3 font-semibold text-text-secondary">{c.label}</th>)}
                      <th className="px-4 py-3 font-semibold text-text-secondary">Lead</th>
                      <th className="px-4 py-3"><span className="sr-only">Details</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--crm-border)]">
                    {submissions.map(s => (
                      <tr key={s.id} className="hover:bg-muted transition-colors">
                        <td className="px-4 py-3 text-foreground whitespace-nowrap">{new Date(s.created_at).toLocaleString()}</td>
                        {preview.map(c => <td key={c.key} className="px-4 py-3 text-foreground max-w-[200px] truncate" title={value(s, c)}>{value(s, c) || '-'}</td>)}
                        <td className="px-4 py-3">{s.lead_id ? <span className="inline-flex items-center gap-1 text-xs text-[var(--crm-green)]"><UserCheck className="h-3.5 w-3.5" />Added</span> : <span className="text-xs text-text-tertiary">-</span>}</td>
                        <td className="px-4 py-3 text-right">
                          <Dialog>
                            <DialogTrigger asChild><Button variant="ghost" size="sm" className="text-[var(--crm-primary)]">View all</Button></DialogTrigger>
                            <DialogContent className="max-w-2xl bg-card border-border">
                              <DialogHeader><DialogTitle>Answer from {new Date(s.created_at).toLocaleString()}</DialogTitle></DialogHeader>
                              <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
                                {columns.map(c => (
                                  <div key={c.key} className="border-b border-border pb-3">
                                    <div className="text-sm font-semibold text-text-secondary mb-1">{c.label}</div>
                                    <div className="text-foreground whitespace-pre-wrap break-words">{value(s, c) || '-'}</div>
                                  </div>
                                ))}
                                <div className="flex flex-wrap gap-4 pt-2 text-xs text-text-tertiary">
                                  <span>IP: {s.ip_address || 'unknown'}</span>
                                  {s.lead_id && <span>A lead was created or updated from this answer.</span>}
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
