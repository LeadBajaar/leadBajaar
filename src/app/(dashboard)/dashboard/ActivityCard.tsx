"use client";

import { cn } from "@/lib/utils";
import { Panel, PanelHeader, toneStyles, type Tone } from "@/components/ui/panel";
import { EmptyState } from "@/components/state";
import { Plus, UserCheck, Mail, MessageCircle, Calendar, RefreshCw, MousePointerClick } from "lucide-react";

export interface ActivityItem {
  label: string;
  sub: string;
  time: string;
  icon_name: string;
  color: string;
}

function stripEmoji(text: string): string {
  return text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s{2,}/g, " ").trim();
}

function getActivityDesign(item: ActivityItem): { tone: Tone; Icon: React.ElementType } {
  const label = (item.label || "").toLowerCase();
  const icon = (item.icon_name || "").toLowerCase();

  // 1. Meeting Booked / Meeting Book
  if (
    label.includes("meeting book") || 
    label.includes("meeting") || 
    label.includes("appointment") || 
    label.includes("call booked")
  ) {
    return { tone: "success", Icon: Calendar }; // Green
  }

  // 2. Lead Reactivated
  if (
    label.includes("reactivated") || 
    label.includes("reactive") || 
    label.includes("resume")
  ) {
    return { tone: "info", Icon: RefreshCw }; // Blue with RefreshCw
  }

  // 3. New Update / Status Update
  if (
    label.includes("new update") || 
    label.includes("update") || 
    label.includes("updated") || 
    label.includes("status") || 
    label.includes("stage")
  ) {
    return { tone: "warning", Icon: UserCheck }; // Orange
  }

  // 4. New Lead / Leads Created
  if (
    label.includes("lead added") || 
    label.includes("new lead") || 
    label.includes("lead created") || 
    label.includes("create lead")
  ) {
    return { tone: "purple", Icon: Plus }; // Purple
  }

  // 5. Email Engagement
  if (label.includes("email opened") || label.includes("opened email")) {
    return { tone: "purple", Icon: Mail }; // Purple
  }
  if (label.includes("email clicked") || label.includes("link clicked") || label.includes("clicked link")) {
    return { tone: "info", Icon: MousePointerClick }; // Indigo/Blue
  }
  if (
    label.includes("email sent") || 
    label.includes("sent email") || 
    label.includes("email")
  ) {
    return { tone: "info", Icon: Mail }; // Blue
  }

  // 6. New Message / WhatsApp / Chat
  if (
    label.includes("new message") || 
    label.includes("message received") || 
    label.includes("chat") || 
    label.includes("whatsapp") || 
    label.includes("message")
  ) {
    return { tone: "cyan", Icon: MessageCircle }; // Cyan
  }

  // 7. Icon-name based fallbacks (if label doesn't match above categories)
  if (icon.includes("mail")) {
    return { tone: "info", Icon: Mail };
  }
  if (icon.includes("message") || icon.includes("chat")) {
    return { tone: "cyan", Icon: MessageCircle };
  }
  if (icon.includes("calendar") || icon.includes("video")) {
    return { tone: "success", Icon: Calendar };
  }
  if (icon.includes("target") || icon.includes("check")) {
    return { tone: "warning", Icon: UserCheck };
  }
  if (icon.includes("plus") || icon.includes("add")) {
    return { tone: "purple", Icon: Plus };
  }

  // Default Fallback
  return { tone: "info", Icon: Plus };
}

export function ActivityCard({ activities }: { activities: ActivityItem[] }) {
  return (
    <Panel className="h-full">
      <PanelHeader
        title="Recent Activity"
        subtitle="Latest updates from your pipeline"
        action={{ label: "View all", href: "/activity" }}
      />

      {!activities || activities.length === 0 ? (
        <EmptyState
          size="sm"
          title="No recent activity"
          description="When things happen in your CRM, they'll show up here."
        />
      ) : (
        <ol className="relative flex flex-1 flex-col gap-5">
          {/* Timeline rail */}
          <span aria-hidden="true" className="absolute left-[17px] top-3 bottom-3 w-0.5 bg-border" />
          {activities.map((item, i) => {
            const { tone, Icon } = getActivityDesign(item);
            return (
              <li key={i} className="relative flex items-start gap-3.5">
                <span className={cn("relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-4 ring-card", toneStyles[tone].solid)}>
                  <Icon className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-body-lg font-bold leading-tight text-foreground">{stripEmoji(item.label)}</p>
                    <span className="mt-0.5 shrink-0 whitespace-nowrap text-micro font-semibold text-text-tertiary">{item.time}</span>
                  </div>
                  <p className="mt-1 truncate text-body-md font-medium leading-snug text-text-secondary">
                    {stripEmoji(item.sub).replace(/\s*•\s*/g, "  · ")}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
