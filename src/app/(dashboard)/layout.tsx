"use client"
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { UserProvider } from '@/contexts/UserContext'
import { SubscriptionGuard } from '@/components/SubscriptionGuard'
import { GlobalBanners } from '@/components/global-banners'
import { SubscriptionValidityBanner } from '@/components/subscription-validity-banner'
import dynamic from 'next/dynamic'

// Loaded after the page is interactive: it carries the booking form and is not needed to paint.
const CopilotWidget = dynamic(() => import('@/components/copilot/CopilotWidget').then((m) => m.CopilotWidget), { ssr: false })

import { cn } from '@/lib/utils'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Persist the sidebar collapsed state across reloads.
  useEffect(() => {
    setIsCollapsed(localStorage.getItem('lb_sidebar_collapsed') === '1')
  }, [])
  const handleCollapse = (collapsed: boolean) => {
    setIsCollapsed(collapsed)
    localStorage.setItem('lb_sidebar_collapsed', collapsed ? '1' : '0')
  }
  const pathname = usePathname()

  const isFullHeightPage = pathname.includes('/live-chat') || pathname.includes('/evolution/inbox') || pathname.includes('/builder') || pathname.includes('/meetings/event-types/') || pathname === '/meetings'

  return (
    <UserProvider>
      <SubscriptionGuard>
        <div className="flex flex-col overflow-hidden crm-shell-topbar h-screen sm:h-[100dvh]">
            <GlobalBanners />
            <SubscriptionValidityBanner />
            {/* Mobile Overlay */}
            {mobileOpen && (
              <div
                className="fixed inset-0 z-[90] bg-black/50 lg:hidden transition-opacity"
                onClick={() => setMobileOpen(false)}
              />
            )}

            <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

            <div className="flex-1 flex min-h-0 relative">
              <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} isCollapsed={isCollapsed} setIsCollapsed={handleCollapse} />

              <main className={cn(
 "flex-1 flex flex-col relative custom-scrollbar bg-background lg:rounded-tl-[var(--r-shell)] text-foreground min-h-0",
                isFullHeightPage ? "overflow-hidden h-full" : "overflow-y-auto"
              )}>
                {pathname === '/dashboard' || isFullHeightPage ? (
                  children
                ) : (
                  <div className="flex flex-col flex-1 min-h-0 bg-card lg:rounded-[var(--r-sm)]">
                    <div className="flex flex-col flex-1 overflow-y-auto p-2 sm:p-3 lg:p-4 lg:px-10 custom-scrollbar">
                      {children}
                    </div>
                  </div>
                )}
              </main>

              {/* In-App AI Copilot Widget */}
              <CopilotWidget />
            </div>
          </div>
      </SubscriptionGuard>
    </UserProvider>
  )
}
