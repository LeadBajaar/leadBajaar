"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface UnderlineTab<T extends string> {
  value: T
  label: string
  icon?: React.ElementType
  count?: number
}

/** Page-level tab strip with a brand underline on the active tab. */
export function UnderlineTabs<T extends string>({
  tabs, value, onChange, className,
}: { tabs: UnderlineTab<T>[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn("flex flex-wrap gap-x-1 border-b border-border", className)}>
      {tabs.map(({ value: v, label, icon: Icon, count }) => {
        const active = v === value
        return (
          <button
            key={v}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(v)}
            className={cn(
 "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors crm-focus-ring",
              active ? "border-brand font-semibold text-brand" : "border-transparent text-text-secondary hover:text-foreground"
            )}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {label}
            {count !== undefined && count > 0 && (
              <span className="rounded-full bg-muted px-1.5 text-micro font-bold text-text-secondary">{count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
