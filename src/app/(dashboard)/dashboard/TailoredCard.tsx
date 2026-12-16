"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import { loadProfile, recommend, type Recommendation } from "@/lib/onboarding";

const DISMISS_KEY = "lb_tailored_dismissed";

/** Next steps chosen from what the user told us during onboarding. Hidden until they have answered, and dismissable. */
export function TailoredCard() {
  const [items, setItems] = useState<Recommendation[]>([]);
  const [business, setBusiness] = useState<string | undefined>();

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY)) return;
    loadProfile().then((p) => {
      setItems(recommend(p));
      setBusiness(p?.business);
    });
  }, []);

  if (items.length === 0) return null;

  return (
    <Panel className="gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-heading-lg font-bold text-foreground">Recommended for you</h3>
          <p className="text-body-md text-text-secondary">
            {business ? `Based on what you told us about ${business}` : "Based on your answers"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Hide recommendations"
          onClick={() => { localStorage.setItem(DISMISS_KEY, "1"); setItems([]); }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-tertiary hover:bg-muted hover:text-foreground crm-focus-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {items.map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="group flex items-center gap-3 py-3 crm-focus-ring">
              <span className="min-w-0 flex-1">
                <span className="block text-body-lg font-semibold text-foreground">{r.title}</span>
                <span className="block text-body-md text-text-secondary">{r.text}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-body-md font-semibold text-brand">
                {r.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
