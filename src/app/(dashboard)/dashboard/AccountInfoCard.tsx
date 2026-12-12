"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Building2, CalendarClock, CalendarDays, Infinity as InfinityIcon, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel, toneStyles, type Tone } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { companyStatus } from "@/lib/company";

interface Plan {
  name: string;
  chip: string;
  tone: Tone;
  urgent: boolean;
  /** "Expired on 12 Jul 2026" / "Renews on …" / "Lifetime access" */
  detail: string;
  /** 0–100, share of the billing period already used. null when unknown. */
  used: number | null;
}

const safeFormat = (d: Date | string | null | undefined, fmt: string) => {
  if (!d) return null;
  const date = new Date(d);
  return isNaN(date.getTime()) ? null : format(date, fmt);
};

function getPlan(user: any): Plan {
  const raw: string = user?.company?.plan || user?.company?.plan_details?.name || "Free";
  const name = raw.charAt(0).toUpperCase() + raw.slice(1);
  const isSuperAdmin = user?.role === "Super Admin" || user?.user_type === "super_admin";
  const expiresAt = user?.company?.expires_at;
  const startedAt = user?.company?.subscription_started_at;

  if (!expiresAt) {
    return isSuperAdmin
      ? { name, chip: "Lifetime", tone: "purple", urgent: false, detail: "Lifetime access", used: null }
      : { name, chip: "Active", tone: "success", urgent: false, detail: "No expiry date", used: null };
  }

  const end = new Date(expiresAt).getTime();
  const days = Math.ceil((end - Date.now()) / 86_400_000);
  const dateText = safeFormat(expiresAt, "d MMM yyyy");

  let used: number | null = null;
  if (startedAt) {
    const start = new Date(startedAt).getTime();
    if (end > start) used = Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100));
  }

  if (days < 0) return { name, chip: "Expired", tone: "danger", urgent: true, detail: `Expired on ${dateText}`, used: 100 };
  if (days === 0) return { name, chip: "Expires today", tone: "danger", urgent: true, detail: `Renew by ${dateText}`, used };
  if (days <= 7) return { name, chip: `${days}d left`, tone: "warning", urgent: true, detail: `Renew by ${dateText}`, used };
  return { name, chip: `${days}d left`, tone: "success", urgent: false, detail: `Renews on ${dateText}`, used };
}

function Fact({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-text-secondary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-micro font-semibold uppercase tracking-wider text-text-tertiary">{label}</dt>
        <dd className="truncate text-body-lg font-semibold text-foreground">{value}</dd>
      </div>
    </div>
  );
}

export function AccountInfoCard({ user }: { user: any }) {
  const router = useRouter();
  const plan = getPlan(user);

  const name = user?.name || "Super Admin";
  const initials =
    (user?.name || "User").split(" ").filter(Boolean).map((n: string) => n[0].toUpperCase()).slice(0, 2).join("") || "SA";
  const companyName = user?.company?.name || user?.company_name || (user?.name ? `${user.name}'s Workspace` : "My Workspace");
  const status: string = companyStatus(user?.company);
  const isActive = status.toLowerCase() === "active";
  const memberSince = safeFormat(user?.created_at ?? user?.company?.created_at, "d MMM yyyy") ?? "—" // registration date, not subscription start;
  const expiryDate = safeFormat(user?.company?.expires_at, "d MMM yyyy") ?? (plan.chip === "Lifetime" ? "Never" : "—");

  return (
    <Panel className="gap-5">
      {/* Identity */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--crm-navy)] text-heading-lg font-bold text-white">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-heading-lg font-bold leading-tight text-foreground">{name}</h3>
          <p className="truncate text-body-md text-text-secondary">{user?.email || "No email"}</p>
        </div>
        <Badge variant={isActive ? "success" : "warning"} size="sm" className="shrink-0">
          {isActive ? "Active" : status}
        </Badge>
      </div>

      {/* Plan */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-micro font-semibold uppercase tracking-wider text-text-tertiary">Current plan</span>
            <p className="truncate text-heading-lg font-bold leading-tight text-foreground">{plan.name}</p>
          </div>
          <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-bold", toneStyles[plan.tone].soft)}>
            {plan.chip === "Lifetime" ? <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" /> : <Clock className="h-3.5 w-3.5" aria-hidden="true" />}
            {plan.chip}
          </span>
        </div>

        {plan.used !== null && (
          <div
            role="progressbar"
            aria-label="Billing period used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(plan.used)}
            className="h-1.5 overflow-hidden rounded-full bg-card"
          >
            <div className={cn("h-full rounded-full", toneStyles[plan.tone].dot)} style={{ width: `${plan.used}%` }} />
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-body-md text-text-secondary">{plan.detail}</span>
          <Button size="xs" variant={plan.urgent ? "danger" : "secondary"} onClick={() => router.push("/plans")} className="shrink-0 font-bold">
            {plan.urgent ? "Renew now" : "Manage plan"}
          </Button>
        </div>
      </div>

      {/* Facts */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
        <Fact icon={Building2} label="Workspace" value={companyName} />
        <Fact icon={CalendarDays} label="Member since" value={memberSince} />
        <Fact icon={InfinityIcon} label="Lead limit" value="No limit" />
        <Fact icon={CalendarClock} label="Plan ends" value={expiryDate} />
      </dl>
    </Panel>
  );
}
