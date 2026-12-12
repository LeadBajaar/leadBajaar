import * as React from "react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { toneStyles, type Tone } from "@/components/ui/panel"

const TEMPERATURE_TONE: Record<string, Tone> = { Hot: "danger", Warm: "warning", Cold: "info" }

/** Solid Hot / Warm / Cold pill. Unknown values fall back to neutral. */
export function TemperatureBadge({
  status,
  icon: Icon,
  size,
  className,
}: {
  status: string
  icon?: React.ElementType
  size?: "default" | "sm"
  className?: string
}) {
  return (
    <Badge size={size} className={cn("gap-1 border-none", toneStyles[TEMPERATURE_TONE[status] ?? "neutral"].solid, className)}>
      {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {status}
    </Badge>
  )
}
