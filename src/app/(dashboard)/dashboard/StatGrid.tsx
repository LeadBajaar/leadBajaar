"use client";

import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, ArrowRight, CalendarCheck2, Target, Timer, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { SkeletonCard } from "@/components/state";
import { DeltaBadge, deltaTone, toneStyles, type Tone } from "@/components/ui/panel";

export interface DashboardStat {
  label: string;
  value: string | number;
  key: string;
  trend?: "up" | "down";
  change?: string;
  /** Whether an "up" trend is good for this metric — e.g. up is bad for avg. response time. */
  upIsGood?: boolean;
}

const STAT_META: Record<string, { href: string; fallbackLabel: string; icon: React.ElementType; tone: Tone }> = {
  leads: { href: "/leads", fallbackLabel: "Total Leads", icon: Users, tone: "info" },
  meetings: { href: "/meetings", fallbackLabel: "Meetings", icon: CalendarCheck2, tone: "purple" },
  conversion: { href: "/analytics", fallbackLabel: "Conversion Rate", icon: Target, tone: "success" },
  response: { href: "/analytics", fallbackLabel: "Avg. Response", icon: Timer, tone: "warning" },
};

const metaFor = (key: string) =>
  STAT_META[key] ?? { href: "/analytics", fallbackLabel: "Metric", icon: Target, tone: "neutral" as Tone };

interface StatGridProps {
  isLoading: boolean;
  stats: DashboardStat[];
  /** Label for the comparison period shown under each value. */
  periodLabel?: string;
}

const GRID = "grid grid-cols-1 sm:grid-cols-3 gap-4";

export function StatGrid({ isLoading, stats, periodLabel = "vs last 7 days" }: StatGridProps) {
  if (isLoading) {
    return (
      <div className={cn(GRID, "animate-in fade-in duration-300")} role="status" aria-label="Loading stats">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} variant="stat" />
        ))}
      </div>
    );
  }

  return (
    <div className={GRID}>
      {stats.map((s) => {
        const { href, fallbackLabel, icon: Icon, tone: metricTone } = metaFor(s.key);
        const tone = deltaTone(s.change, s.trend, s.upIsGood ?? true);
        const Arrow = tone === "neutral" ? ArrowRight : s.trend === "up" ? ArrowUpRight : ArrowDownRight;

        return (
          <Link
            key={s.key}
            href={href}
            className="group flex flex-col gap-4 rounded-xl border border-border bg-card shadow-card p-4 transition-colors hover:border-[var(--crm-border-hover)] crm-focus-ring"
          >
            <div className="flex items-center gap-2.5">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", toneStyles[metricTone].soft)}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="truncate text-body-lg font-semibold text-text-secondary group-hover:text-foreground transition-colors">
                {s.label || fallbackLabel}
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-stat-value text-foreground leading-none">{s.value}</span>
                <span className="mt-1.5 text-micro font-medium text-text-tertiary">{periodLabel}</span>
              </div>
              <DeltaBadge change={s.change} direction={s.trend} upIsGood={s.upIsGood} className="mb-0.5 shrink-0">
                <Arrow className="h-2.5 w-2.5 shrink-0" strokeWidth={3} aria-hidden="true" />
              </DeltaBadge>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
