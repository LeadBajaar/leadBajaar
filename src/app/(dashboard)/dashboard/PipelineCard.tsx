"use client";

import { EmptyState } from "@/components/state";
import { Panel, PanelHeader } from "@/components/ui/panel";

export interface PipelineStage {
  stage: string;
  count: number;
  pct: number;
  color: string;
}

/** Stage colours come from --crm-stage-* tokens (see styles/globals.css). */
const STAGE_COLOR_VARS = [
 "var(--crm-stage-1)",
 "var(--crm-stage-2)",
 "var(--crm-stage-3)",
 "var(--crm-stage-4)",
 "var(--crm-stage-5)",
];

const colorFor = (i: number) => STAGE_COLOR_VARS[i % STAGE_COLOR_VARS.length];

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-1 flex-col rounded-lg bg-muted px-3 py-2">
      <span className="text-micro font-semibold uppercase tracking-wide text-text-secondary">{label}</span>
      <span className="text-heading-lg font-bold leading-tight text-foreground tabular-nums">{value}</span>
    </div>
  );
}

export function PipelineCard({ pipeline }: { pipeline: PipelineStage[] }) {
  // The API returns every stage that has leads, so the rows add up to the total.
  const total = pipeline.reduce((sum, p) => sum + p.count, 0);
  const closed = pipeline
    .filter((p) => ["deal closed", "closed won"].includes(p.stage.toLowerCase()))
    .reduce((sum, p) => sum + p.count, 0);
  const conversion = total > 0 ? ((closed / total) * 100).toFixed(1) : "0.0";

  return (
    <Panel className="gap-4">
      <PanelHeader
        className="mb-0"
        title="Pipeline Overview"
        subtitle="Leads by stage"
        action={{ label: "Full funnel", href: "/leads" }}
      />

      {pipeline.length === 0 ? (
        <EmptyState
          size="sm"
          title="No leads in your pipeline yet"
          description="Leads you add will show up here by stage."
          primaryAction={{ label: "Add a lead", href: "/leads" }}
        />
      ) : (
        <>
          <div className="flex gap-3">
            <Summary label="Total leads" value={total.toLocaleString()} />
            <Summary label="Conversion" value={`${conversion}%`} />
          </div>

          {/* One stacked bar for the whole funnel */}
          <div
            className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
            role="img"
            aria-label={pipeline.map((p) => `${p.stage}: ${p.count}`).join(", ")}
          >
            {total > 0 &&
              pipeline.map((p, i) =>
                p.count > 0 ? (
                  <span key={p.stage} style={{ width: `${(p.count / total) * 100}%`, backgroundColor: colorFor(i) }} />
                ) : null
              )}
          </div>

          <ul className="flex flex-col divide-y divide-border">
            {pipeline.map((p, i) => (
              <li key={p.stage} className="flex items-center gap-3 py-2 text-body-lg">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorFor(i) }} aria-hidden="true" />
                <span className="flex-1 truncate font-medium text-foreground">{p.stage}</span>
                <span className="font-bold tabular-nums text-foreground">{p.count}</span>
                <span className="w-12 text-right text-body-md tabular-nums text-text-tertiary">{p.pct}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
