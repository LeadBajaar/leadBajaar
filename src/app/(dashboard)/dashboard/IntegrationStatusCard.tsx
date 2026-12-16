"use client";

import Link from "next/link";
import { Facebook, Mail, MessageCircle, Share2, Webhook } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel, PanelHeader, toneStyles, type Tone } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { hasActiveIntegration, type ConnectedIntegration } from "@/lib/integrations";

export type { ConnectedIntegration };

const ROWS: { label: string; types: string[]; icon: React.ElementType; tone: Tone; href: string }[] = [
  { label: "WhatsApp", types: ["whatsapp", "evolution"], icon: MessageCircle, tone: "success", href: "/integrations" },
  { label: "Facebook Lead Forms", types: ["leadform", "facebook_auth", "meta_oauth", "facebook_oauth"], icon: Facebook, tone: "info", href: "/integrations" },
  { label: "Meta Conversion API", types: ["facebook_conversion_api"], icon: Share2, tone: "purple", href: "/integrations" },
  { label: "Webhooks", types: ["webhook"], icon: Webhook, tone: "warning", href: "/integrations" },
  { label: "Email marketing", types: ["email"], icon: Mail, tone: "cyan", href: "/integrations" },
];

/** Live connection status for the main integrations. `integrations` is null while loading. */
export function IntegrationStatusCard({ integrations }: { integrations: ConnectedIntegration[] | null }) {
  const connectedCount = ROWS.filter((r) => hasActiveIntegration(integrations, r.types)).length;

  return (
    <Panel className="gap-3">
      <PanelHeader
        className="mb-0"
        title="Integrations"
        subtitle={integrations ? `${connectedCount} of ${ROWS.length} connected` : "Checking connections…"}
        action={{ label: "Manage", href: "/integrations" }}
      />
      <ul className="flex flex-col divide-y divide-border">
        {ROWS.map(({ label, types, icon: Icon, tone, href }) => {
          const connected = hasActiveIntegration(integrations, types);
          return (
            <li key={label} className="flex items-center gap-3 py-2.5">
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", toneStyles[tone].soft)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="flex-1 truncate text-body-lg font-medium text-foreground">{label}</span>
              {integrations === null ? (
                <span className="h-5 w-16 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
              ) : connected ? (
                <Badge variant="success" size="sm">Connected</Badge>
              ) : (
                <Link href={href} className="text-caption font-bold text-link hover:underline underline-offset-2 crm-focus-ring rounded-sm">
                  Connect
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
