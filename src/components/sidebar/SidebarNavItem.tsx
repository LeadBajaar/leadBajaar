import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { NavItemDef } from './types'

interface SidebarNavItemProps {
  item: NavItemDef
  isCollapsed: boolean
  pathname: string
  pendingHref: string | null
  onClick: (href: string) => void
}

export function SidebarNavItem({ item, isCollapsed, pathname, pendingHref, onClick }: SidebarNavItemProps) {
  const isCurrent = item.exact ? pathname === item.href : (pathname === item.href || pathname.startsWith(`${item.href}/`))
  const isPending = pendingHref === item.href
  const isActive = isCurrent || isPending
  const Icon = isPending && !isCurrent ? Loader2 : item.icon

  return (
    <Link
      href={item.href}
      prefetch={true}
      onClick={() => onClick(item.href)}
      aria-current={isCurrent ? 'page' : undefined}
      title={item.name}
      className={cn(
 "group relative flex items-center rounded-lg mx-1.5 transition-colors duration-150 select-none crm-focus-ring",
        isCollapsed
          ? "flex-col justify-center text-center px-1 py-2.5 gap-1 min-h-[54px]"
          : "flex-row gap-3.5 px-3.5 py-2.5",
        isActive
          ? "bg-shell-active text-shell-text"
          : "text-shell-dim hover:bg-shell-hover hover:text-shell-text"
      )}
    >
      {/* Active indicator */}
      {isActive && !isCollapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[55%] rounded-r-full bg-brand" />
      )}

      <Icon
        aria-hidden="true"
        className={cn("shrink-0", "h-5 w-5", isPending && !isCurrent && "animate-spin")}
        strokeWidth={1.75}
      />

      <span
        className={cn(
 "block min-w-0 truncate",
          isCollapsed ? "max-w-full text-[11px] leading-tight" : "flex-1 text-[15px] leading-[1.35]",
          isActive ? "font-medium" : "font-normal"
        )}
      >
        {item.name}
      </span>
    </Link>
  )
}
