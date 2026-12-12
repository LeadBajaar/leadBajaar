import * as React from "react"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { toneStyles, type Tone } from "@/components/ui/panel"

const TINT: Partial<Record<Tone, string>> = {
  success: "border-success-border bg-success-bg",
  danger: "border-destructive-border bg-destructive-bg",
  warning: "border-warning-border bg-warning-bg",
  info: "border-info-border bg-info-bg",
  brand: "border-brand-soft bg-brand-soft",
  purple: "border-purple-bg bg-purple-bg",
  cyan: "border-cyan-bg bg-cyan-bg",
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  tone?: Tone
  icon?: React.ElementType
  hint?: React.ReactNode
  className?: string
}

/** Tinted KPI tile: small caption + icon chip, big coloured value, optional hint. */
export function StatCard({ label, value, tone = "neutral", icon: Icon, hint, className }: StatCardProps) {
  return (
    <Card className={cn(TINT[tone], className)}>
      <CardContent className="p-3 pt-4 sm:p-6 sm:pt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">{label}</span>
          {Icon && (
            <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg", toneStyles[tone].soft)}>
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          )}
        </div>
        <p className={cn("text-2xl font-bold", tone === "neutral" ? "text-foreground" : toneStyles[tone].text)}>{value}</p>
        {hint && <div className="mt-1 text-xs text-text-secondary">{hint}</div>}
      </CardContent>
    </Card>
  )
}
