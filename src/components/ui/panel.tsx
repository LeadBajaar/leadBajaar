import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

/**
 * Tone → classes. The single place that maps a semantic tone to colours, so
 * pipeline/activity/meetings/stat widgets never hard-code hex values.
 * Each tone resolves to a CSS variable defined in styles/globals.css.
 */
export type Tone = "success" | "info" | "warning" | "danger" | "purple" | "cyan" | "brand" | "neutral"

export const toneStyles: Record<Tone, { solid: string; soft: string; text: string; dot: string }> = {
  success: { solid: "bg-success text-white", soft: "bg-success-bg text-success", text: "text-success", dot: "bg-success" },
  info: { solid: "bg-info text-white", soft: "bg-info-bg text-info", text: "text-info", dot: "bg-info" },
  warning: { solid: "bg-warning text-white", soft: "bg-warning-bg text-warning", text: "text-warning", dot: "bg-warning" },
  danger: { solid: "bg-destructive text-white", soft: "bg-destructive-bg text-destructive", text: "text-destructive", dot: "bg-destructive" },
  purple: { solid: "bg-purple text-white", soft: "bg-purple-bg text-purple", text: "text-purple", dot: "bg-purple" },
  cyan: { solid: "bg-cyan text-white", soft: "bg-cyan-bg text-cyan", text: "text-cyan", dot: "bg-cyan" },
  brand: { solid: "bg-primary text-white", soft: "bg-brand-soft text-brand", text: "text-brand", dot: "bg-brand" },
  neutral: { solid: "bg-secondary text-foreground", soft: "bg-muted text-text-secondary", text: "text-text-secondary", dot: "bg-text-tertiary" },
}

/** Maps a legacy colour name (e.g. 'emerald', 'blue') to a design-system tone. */
const COLOR_TONE: Record<string, Tone> = {
  emerald: "success", green: "success", blue: "info", sky: "info", indigo: "brand", rose: "danger", red: "danger",
  purple: "purple", violet: "purple", amber: "warning", orange: "warning", yellow: "warning", cyan: "cyan", teal: "cyan",
}
export const toneFromColor = (color?: string): Tone => COLOR_TONE[color ?? ""] ?? "neutral"

/** Elevated content surface used by every dashboard widget. */
export const Panel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    // Same surface as <Card>; Panel only adds padding, elevation and a larger radius.
    <Card ref={ref} className={cn("flex flex-col rounded-xl shadow-card p-6 overflow-visible", className)} {...props} />
  )
)
Panel.displayName = "Panel"

interface PanelHeaderProps {
  title: string
  subtitle?: string
  action?: { label: string; href: string }
  className?: string
}

export function PanelHeader({ title, subtitle, action, className }: PanelHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-3 mb-6", className)}>
      <div className="flex flex-col min-w-0">
        <h3 className="text-heading-sm font-bold text-foreground">{title}</h3>
        {subtitle && <p className="text-caption font-medium text-text-secondary">{subtitle}</p>}
      </div>
      {action && <PanelLink href={action.href}>{action.label}</PanelLink>}
    </div>
  )
}

export function PanelLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
 "text-caption font-bold text-link hover:underline underline-offset-2 inline-flex items-center gap-1 shrink-0 rounded-sm crm-focus-ring",
        className
      )}
    >
      {children} <span aria-hidden="true">&rarr;</span>
    </Link>
  )
}

export function PanelFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex justify-end mt-auto pt-4 border-t border-border", className)} {...props} />
}

interface DeltaBadgeProps {
  change?: string
  direction?: "up" | "down"
  /** Whether an upward move is good for this metric. */
  upIsGood?: boolean
  className?: string
  children?: React.ReactNode
}

const isZeroChange = (c?: string) => !c || /^[+-]?0(\.0+)?%$/.test(c.trim())

/** Trend chip: green when the move is good, red when bad, neutral at 0%. */
export function deltaTone(change?: string, direction?: "up" | "down", upIsGood = true): Tone {
  if (isZeroChange(change)) return "neutral"
  return (direction === "up" ? upIsGood : !upIsGood) ? "success" : "danger"
}

export function DeltaBadge({ change, direction, upIsGood = true, className, children }: DeltaBadgeProps) {
  if (!change) return null
  const tone = deltaTone(change, direction, upIsGood)
  return (
    <span
      className={cn(
 "inline-flex items-center gap-0.5 rounded-[var(--r-xs)] px-1.5 py-0.5 text-micro font-bold tabular-nums leading-none",
        toneStyles[tone].soft,
        className
      )}
    >
      {children}
      {change}
    </span>
  )
}
