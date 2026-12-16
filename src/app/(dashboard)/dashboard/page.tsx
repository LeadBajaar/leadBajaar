"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { getDashboardStats, integrationApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { ErrorState, SkeletonDashboard } from "@/components/state";
import { StatGrid, type DashboardStat } from "./StatGrid";
import { PipelineCard, type PipelineStage } from "./PipelineCard";
import { ActivityCard, type ActivityItem } from "./ActivityCard";
import { MeetingsCard } from "./MeetingsCard";
import { FinishSetupCard } from "./FinishSetupCard";
import { IntegrationStatusCard } from "./IntegrationStatusCard";
import type { ConnectedIntegration } from "@/lib/integrations";
import { MobileAppCard } from "./MobileAppCard";
import { AccountInfoCard } from "./AccountInfoCard";
import { TailoredCard } from "./TailoredCard";

// ── Types ─────────────────────────────────────────────────────
interface DashboardData {
  stats: DashboardStat[];
  monthly_overview: any[];
  pipeline: PipelineStage[];
  recent_activity: ActivityItem[];
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const CACHE_KEY = "lb_dashboard_cache_v1";

function normalize(raw: any): DashboardData {
  return {
    stats: Array.isArray(raw?.stats)
      ? raw.stats.map((s: any) => ({ ...s, upIsGood: s.key === "response" ? false : true }))
      : [],
    monthly_overview: Array.isArray(raw?.monthly_overview) ? raw.monthly_overview : [],
    pipeline: Array.isArray(raw?.pipeline) ? raw.pipeline : [],
    recent_activity: Array.isArray(raw?.recent_activity) ? raw.recent_activity : [],
  };
}

function readCache(): { data: DashboardData; fetchedAt: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data || !parsed?.fetchedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data: DashboardData) {
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, fetchedAt: new Date().toISOString() })
    );
  } catch {
    // localStorage unavailable — the stale-data pattern just won't survive a refresh.
  }
}

function statCount(data: DashboardData | null, key: string): number {
  const v = data?.stats.find((s) => s.key === key)?.value;
  const n = typeof v === "number" ? v : parseInt(String(v ?? "").replace(/[,\s]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

// ── Main Dashboard ─────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useUser();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [data, setData] = useState<DashboardData | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [integrations, setIntegrations] = useState<ConnectedIntegration[] | null>(null);

  useEffect(() => {
    let alive = true;
    integrationApi
      .getConnectedIntegrations()
      .then((list: ConnectedIntegration[]) => alive && setIntegrations(Array.isArray(list) ? list : []))
      .catch(() => alive && setIntegrations([]));
    return () => {
      alive = false;
    };
  }, []);

  // Shows the skeleton only when there is no earlier copy. When the live fetch fails,
  // the earlier copy stays on screen with a "couldn't refresh" notice.
  const fetchDashboard = useCallback(async () => {
    setStatus((prev) => (prev === "success" ? prev : "loading"));
    try {
      const normalized = normalize(await getDashboardStats());
      setData(normalized);
      setLastUpdated(new Date().toISOString());
      setIsStale(false);
      setFetchFailed(false);
      setStatus("success");
      writeCache(normalized);
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
      setFetchFailed(true);
      const cached = readCache();
      if (cached) {
        setData(cached.data);
        setLastUpdated(cached.fetchedAt);
        setIsStale(true);
        setStatus("success");
      } else {
        setStatus("error");
      }
    }
  }, []);

  // Paint the last copy immediately, then refresh it. The stats request only needs the
  // token, so it no longer waits for /user to finish first.
  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setData(cached.data);
      setLastUpdated(cached.fetchedAt);
      setStatus("success");
    }
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 overflow-x-hidden px-6 pb-8 pt-5 sm:px-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      {/* ── Main column ─────────────────────────────────── */}
      <div className="flex min-w-0 flex-col gap-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-body-md font-medium text-text-secondary">{format(new Date(), "EEEE, d MMMM")}</p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {greeting()}{user?.name ? `, ${String(user.name).split(" ")[0]}` : ""}
            </h1>
          </div>
          <Button asChild size="lg" className="font-semibold">
            <Link href="/leads">Add lead</Link>
          </Button>
        </header>

        <section aria-label="Key metrics">
          <StatGrid isLoading={status === "loading"} stats={data?.stats || []} />
        </section>

        {isStale && data && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-bg px-3 py-2 text-body-md text-warning"
          >
            <span>
              {fetchFailed ? "Couldn't refresh — showing" : "Showing"} data from{" "}
              {lastUpdated ? format(new Date(lastUpdated), "h:mm a") : "earlier"}
            </span>
            <Button size="xs" variant="ghost" onClick={fetchDashboard}>
              Retry
            </Button>
          </div>
        )}

        {status === "loading" && !data && (
          <div className="animate-in fade-in duration-300 motion-reduce:animate-none">
            <SkeletonDashboard />
          </div>
        )}

        {status === "error" && !data && (
          <ErrorState
            variant="page"
            title="We couldn't load your dashboard"
            description="Check your connection and try again."
            onRetry={fetchDashboard}
          />
        )}

        {status === "success" && data && (
          <div
            className={cn(
 "flex flex-col gap-5 animate-in fade-in duration-300 motion-reduce:animate-none transition-opacity",
              isStale && "opacity-70"
            )}
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="flex flex-col gap-5">
                <PipelineCard pipeline={data.pipeline} />
                <MeetingsCard />
              </div>
              <ActivityCard activities={data.recent_activity} />
            </div>
          </div>
        )}
      </div>

      {/* ── Side column ─────────────────────────────────── */}
      <aside aria-label="Account and shortcuts" className="flex min-w-0 flex-col gap-5">
        {status === "success" && data && (
          <FinishSetupCard leadsCount={statCount(data, "leads")} meetingsCount={statCount(data, "meetings")} integrations={integrations} />
        )}
        <TailoredCard />
        <AccountInfoCard user={user} />
        <IntegrationStatusCard integrations={integrations} />
        <MobileAppCard />
      </aside>
    </div>
  );
}
