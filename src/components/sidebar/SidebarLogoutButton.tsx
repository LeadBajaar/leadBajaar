import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { logout } from '@/lib/api'
import { clearSession } from '@/lib/auth'

interface SidebarLogoutButtonProps {
  isCollapsed: boolean
}

export function SidebarLogoutButton({ isCollapsed }: SidebarLogoutButtonProps) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await logout()
      clearSession()
      localStorage.removeItem('admin_token')
      router.push('/signin')
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  return (
    <button
      onClick={handleLogout}
      title="Logout"
      className={cn(
 "w-full flex items-center rounded-lg text-shell-dim transition-colors crm-focus-ring",
 "hover:text-destructive hover:bg-destructive-bg",
        isCollapsed ? "flex-col justify-center text-center px-1 py-2 gap-1" : "flex-row gap-3 px-2 py-2"
      )}
    >
      <LogOut aria-hidden="true" className={cn("shrink-0", "h-5 w-5")} strokeWidth={1.75} />
      <span className={cn("block truncate", isCollapsed ? "text-micro" : "flex-1 text-left text-[15px] font-normal")}>Logout</span>
    </button>
  )
}
