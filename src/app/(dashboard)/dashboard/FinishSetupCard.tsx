"use client";

import Link from "next/link";
import { ArrowRight, Check, ListChecks } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { hasActiveIntegration, type ConnectedIntegration } from "@/lib/integrations";
import { cn } from "@/lib/utils";

interface Step {
  key: string;
  label: string;
  href: string;
  cta: string;
  done: boolean;
}

interface FinishSetupCardProps {
  leadsCount: number;
  meetingsCount: number;
  /** Connected integrations; null while still loading. */
  integrations: ConnectedIntegration[] | null;
}

/**
 * Onboarding progress, derived from real account data: lead count and
 * meetings come from the dashboard stats, WhatsApp from connected integrations.
 * Hides itself once every step is complete.
 */
export function FinishSetupCard({ leadsCount, meetingsCount, integrations }: FinishSetupCardProps) {
  if (integrations === null) return null;
  const whatsapp = hasActiveIntegration(integrations, ["whatsapp", "evolution"]);

  const steps: Step[] = [
    { key: "whatsapp", label: "Connect WhatsApp", href: "/integrations", cta: "Connect WhatsApp", done: whatsapp },
    { key: "lead", label: "Add your first lead", href: "/leads", cta: "Add a lead", done: leadsCount > 0 },
    { key: "meeting", label: "Book your first meeting", href: "/meetings", cta: "Set up meetings", done: meetingsCount > 0 },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  const next = steps.find((s) => !s.done)!;

  return (
    <Panel className="gap-4 bg-brand-soft border-transparent shadow-none">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card text-brand">
          <ListChecks className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-heading-lg font-bold text-foreground">Finish your setup</h3>
            <span className="rounded-full bg-card px-2 py-0.5 text-micro font-bold text-brand tabular-nums">
              {doneCount} of {steps.length} done
            </span>
          </div>
          <p className="text-body-md text-text-secondary">Next: {next.label}</p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={doneCount}
        className="h-1.5 overflow-hidden rounded-full bg-card"
      >
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>

      <ol className="flex flex-col gap-2">
        {steps.map((s) => (
          <li key={s.key} className="flex items-center gap-2.5 text-body-lg">
            <span
              aria-hidden="true"
              className={cn(
 "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                s.done ? "border-success bg-success text-white" : "border-border bg-card text-transparent"
              )}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            {s.done ? (
              <span className="text-text-tertiary line-through">{s.label}</span>
            ) : (
              <Link href={s.href} className="font-medium text-foreground hover:underline underline-offset-2">
                {s.label}
              </Link>
            )}
          </li>
        ))}
      </ol>

      <Button asChild variant="brand" size="lg" className="w-full font-bold">
        <Link href={next.href}>
          {next.cta} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </Panel>
  );
}
