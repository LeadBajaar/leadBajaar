import { CornerUpLeft } from 'lucide-react'
import { setSession } from '@/lib/auth'

interface SidebarImpersonationBannerProps {
  isCollapsed: boolean
}

export function SidebarImpersonationBanner({ isCollapsed }: SidebarImpersonationBannerProps) {
  const handleReturnToAdmin = () => {
    const adminToken = localStorage.getItem('admin_token')
    if (adminToken) {
      setSession(adminToken)
      localStorage.removeItem('admin_token')
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="px-2 mb-3">
      <button
        onClick={handleReturnToAdmin}
        title="Return to Admin"
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-warning border border-warning-border hover:bg-warning-bg transition-colors crm-focus-ring"
      >
        <CornerUpLeft aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        {!isCollapsed && "Return to Admin"}
      </button>
    </div>
  )
}
