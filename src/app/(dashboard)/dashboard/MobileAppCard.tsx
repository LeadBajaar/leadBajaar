"use client";

import { useEffect, useState } from "react";
import { Bell, MessagesSquare, Play, Users, X } from "lucide-react";

import { Panel } from "@/components/ui/panel";

export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.leadbajaar";
const DISMISS_KEY = "lb_dismissed_dashboard_mobile_app";

const PERKS = [
  { icon: MessagesSquare, label: "Reply to chats instantly" },
  { icon: Users, label: "Manage leads anywhere" },
  { icon: Bell, label: "Real-time alerts" },
];

/** Mobile-app card: benefits, QR code and Play Store badge. Dismissible (remembered per browser). */
export function MobileAppCard() {
  const [hidden, setHidden] = useState(true); // hidden until we've read storage (avoids a flash)

  useEffect(() => {
    try {
      setHidden(localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);

  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage unavailable — dismissal lasts for this view only */
    }
  };

  return (
    <Panel className="gap-5">
      <div className="flex items-start gap-3.5">
        <img src="/logo-sm.png" alt="" className="h-11 w-11 shrink-0 rounded-xl shadow-card" />
        <div className="min-w-0 flex-1">
          <h3 className="text-heading-lg font-bold leading-snug text-foreground">Get the LeadBajaar app</h3>
          <p className="text-body-md text-text-secondary">Run your pipeline from your phone.</p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss mobile app card"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-muted hover:text-foreground crm-focus-ring"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ul className="flex flex-col gap-2.5">
        {PERKS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5 text-body-lg text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            {label}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-4 rounded-xl bg-muted p-3.5">
        <div className="shrink-0 rounded-lg border border-border bg-card p-1.5">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=0&data=${encodeURIComponent(PLAY_STORE_URL)}`}
            alt="QR code linking to the LeadBajaar Google Play listing"
            width={76}
            height={76}
            className="h-[76px] w-[76px]"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg bg-shell-bg px-3.5 py-2 text-shell-text transition-opacity hover:opacity-90 crm-focus-ring"
          >
            <Play className="h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
            <span className="flex flex-col leading-tight">
              <span className="text-micro uppercase tracking-wide text-shell-dim">Get it on</span>
              <span className="text-body-lg font-bold">Google Play</span>
            </span>
          </a>
          <p className="text-caption text-text-tertiary">Or scan the code with your phone camera.</p>
        </div>
      </div>
    </Panel>
  );
}
