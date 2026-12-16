'use client'

import { useEffect, useState } from 'react'
import { getPipelineAnalytics, type PipelineAnalytics } from '@/lib/api/pipeline.api'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const RANGES = [7, 30, 90] as const
const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-tertiary">{label}</p>
      <p className="mt-1 font-heading text-xl font-bold tabular-nums text-foreground">{value}</p>
      {sub && <p className="text-xs text-text-secondary">{sub}</p>}
    </div>
  )
}

function Rows({ title, rows, empty }: { title: string; rows: { key: string; a: string; b: string }[]; empty: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-text-secondary">{title}</h3>
      {rows.length === 0 ? <p className="text-xs text-text-secondary">{empty}</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center justify-between gap-3 text-[13px]">
              <span className="truncate font-medium">{r.a}</span>
              <span className="shrink-0 tabular-nums text-text-secondary">{r.b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Funnel, win rate, lost reasons, owners, sources, follow-ups and meetings for the pipeline. */
export function PipelineSection() {
  const [days, setDays] = useState<number>(30)
  const [data, setData] = useState<PipelineAnalytics | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setData(null); setFailed(false)
    getPipelineAnalytics(days).then(setData).catch(() => setFailed(true))
  }, [days])

  const max = Math.max(1, ...(data?.funnel.map((f) => f.entered) ?? [1]))

  return (
    <section className="space-y-4" aria-label="Pipeline analytics">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-bold text-foreground">Pipeline</h2>
        <div className="flex gap-1 rounded-lg bg-muted p-0.5">
          {RANGES.map((r) => (
            <button key={r} type="button" onClick={() => setDays(r)}
              className={cn('rounded-md px-2.5 py-1 text-xs font-semibold', days === r ? 'bg-card text-foreground shadow-sm' : 'text-text-secondary')}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      {failed && <p className="text-xs text-destructive">Could not load pipeline analytics.</p>}
      {!data && !failed && <Skeleton className="h-48 w-full rounded-xl" />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile label="New leads" value={String(data.summary.leads_created)} />
            <Tile label="Won" value={String(data.summary.won)} sub={`${data.summary.win_rate}% win rate`} />
            <Tile label="Revenue" value={inr(data.summary.revenue)} sub={data.summary.avg_days_to_close != null ? `${data.summary.avg_days_to_close} days to close` : undefined} />
            <Tile label="Open pipeline" value={inr(data.summary.open_pipeline_value)} sub={`${data.summary.lost} lost`} />
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-text-secondary">Funnel</h3>
            <ul className="space-y-2">
              {data.funnel.map((f) => (
                <li key={f.name} className="grid grid-cols-[130px_1fr_90px] items-center gap-3 text-[13px]">
                  <span className="truncate font-medium">{f.name}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <div className={cn('h-full rounded-full', f.type === 'won' ? 'bg-success' : f.type === 'lost' ? 'bg-destructive' : 'bg-brand')}
                      style={{ width: `${(f.entered / max) * 100}%` }} />
                  </div>
                  <span className="text-right tabular-nums text-text-secondary">
                    {f.entered}{f.conversion_from_previous != null ? ` · ${f.conversion_from_previous}%` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Rows title="Why deals were lost" empty="No lost deals in this period."
              rows={data.lost_reasons.map((r) => ({ key: r.reason, a: r.reason, b: `${r.count} · ${inr(r.value)}` }))} />
            <Rows title="By owner" empty="No leads in this period."
              rows={data.by_owner.map((o) => ({ key: String(o.user_id), a: o.name, b: `${o.won}/${o.leads} · ${o.win_rate}%` }))} />
            <Rows title="By source" empty="No leads in this period."
              rows={data.by_source.map((o) => ({ key: o.source, a: o.source, b: `${o.won}/${o.leads} · ${o.win_rate}%` }))} />
            <Rows title="Follow-ups and meetings" empty=""
              rows={[
                { key: 'o', a: 'Overdue follow-ups', b: String(data.followups.overdue) },
                { key: 't', a: 'Due today', b: String(data.followups.due_today) },
                { key: 'p', a: 'Open follow-ups', b: String(data.followups.open) },
                { key: 'm', a: 'Meetings completed', b: `${data.appointments.completed}/${data.appointments.total}` },
                { key: 'n', a: 'No-shows', b: String(data.appointments.no_show) },
              ]} />
          </div>
        </>
      )}
    </section>
  )
}
