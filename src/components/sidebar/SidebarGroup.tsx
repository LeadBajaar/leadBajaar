import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarGroupProps {
  id: string
  label: string
  isCollapsed: boolean
  open: boolean
  onToggle: () => void
  children: React.ReactNode
}

/**
 * A labelled, collapsible block of nav items. In the narrow icon-only
 * sidebar the label becomes a thin divider and items are always shown.
 */
export function SidebarGroup({ id, label, isCollapsed, open, onToggle, children }: SidebarGroupProps) {
  if (isCollapsed) {
    return (
      <div className="mt-3 space-y-0.5">
        <div className="mx-auto mb-1 h-px w-5 bg-shell-border" />
        {children}
      </div>
    )
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`sidebar-group-${id}`}
        className="group flex w-full items-center justify-between rounded-md px-4 py-1 text-left crm-focus-ring"
      >
        <span className="truncate text-[11.5px] font-medium uppercase tracking-[0.06em] text-shell-faint transition-colors group-hover:text-shell-dim">
          {label}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("h-3.5 w-3.5 shrink-0 text-shell-faint transition-transform duration-200", !open && "-rotate-90")}
        />
      </button>

      {/* grid-rows trick animates height without measuring */}
      <div
        id={`sidebar-group-${id}`}
        className={cn(
 "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-0.5 pt-1" inert={!open ? true : undefined}>{children}</div>
        </div>
      </div>
    </div>
  )
}
