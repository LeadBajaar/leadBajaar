"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { toneStyles, type Tone } from "@/components/ui/panel"

interface IconActionProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: React.ElementType
  /** Accessible name, also shown as the tooltip. */
  label: string
  tone?: Tone
  /** "solid" (default): filled, white glyph. "soft": tinted background. */
  appearance?: "solid" | "soft"
}

/**
 * Small square icon button for row actions. Tinted with a semantic tone and
 * wrapped in a tooltip. Must be rendered inside a <TooltipProvider>.
 */
export function IconAction({ icon: Icon, label, tone = "neutral", appearance = "solid", className, ...props }: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
 "flex h-6 w-6 shrink-0 items-center justify-center rounded-md shadow-sm transition-all hover:scale-105 hover:brightness-110 active:scale-95 crm-focus-ring",
            toneStyles[tone][appearance],
            className
          )}
          {...props}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="text-micro">{label}</TooltipContent>
    </Tooltip>
  )
}
