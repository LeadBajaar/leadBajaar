import Link from 'next/link'
import { cn } from '@/lib/utils'

interface SidebarUserSectionProps {
  user: any
  pathname: string
  isCollapsed: boolean
  onClick: (href: string) => void
}

export function SidebarUserSection({ user, pathname, isCollapsed, onClick }: SidebarUserSectionProps) {
  const isActive = pathname.startsWith('/settings')
  return (
    <Link
      href="/settings"
      prefetch={true}
      onClick={() => onClick('/settings')}
      title={user?.name || 'Settings'}
      className={cn(
 "flex items-center rounded-xl w-full border transition-colors duration-200 crm-focus-ring",
 "border-shell-border hover:bg-shell-hover",
        isActive ? "bg-shell-active" : "bg-shell-input",
        isCollapsed ? "flex-col justify-center text-center px-1 py-2 gap-1" : "flex-row gap-3 p-2.5"
      )}
    >
      <div className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg bg-shell-active border border-shell-border text-[13px] font-bold text-shell-text uppercase">
        {user?.name?.[0]?.toUpperCase() || 'U'}
      </div>

      {isCollapsed ? (
        <span className="block max-w-full truncate text-micro text-shell-dim">Settings</span>
      ) : (
        <div className="flex flex-col min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium leading-tight text-shell-text">
            {user?.name || 'User'}
          </span>
          <span className="block truncate text-caption text-shell-faint">{user?.email || ''}</span>
        </div>
      )}
    </Link>
  )
}
