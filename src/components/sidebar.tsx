"use client"

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useSidebarState } from './sidebar/useSidebarState'
import { SidebarGroup } from './sidebar/SidebarGroup'
import { SidebarNavItem } from './sidebar/SidebarNavItem'
import { SidebarUserSection } from './sidebar/SidebarUserSection'
import { SidebarLogoutButton } from './sidebar/SidebarLogoutButton'
import { SidebarImpersonationBanner } from './sidebar/SidebarImpersonationBanner'

interface SidebarProps {
  mobileOpen?: boolean
  setMobileOpen?: (open: boolean) => void
  isCollapsed?: boolean
  setIsCollapsed?: (collapsed: boolean) => void
}

export function Sidebar({ mobileOpen, setMobileOpen, isCollapsed = false, setIsCollapsed }: SidebarProps) {
  const {
    pathname,
    user,
    isAdminImpersonating,
    pendingHref,
    handleLinkClick,
    visibleMain,
    visibleSections
  } = useSidebarState(setMobileOpen)

  // Per-group open/closed overrides, persisted across reloads.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({})
  useEffect(() => {
    try { setOverrides(JSON.parse(localStorage.getItem('lb_sidebar_groups') || '{}')) } catch { /* ignore */ }
  }, [])
  const isGroupOpen = (id: string, fallback: boolean) => overrides[id] ?? fallback
  const toggleGroup = (id: string, fallback: boolean) => {
    const next = { ...overrides, [id]: !isGroupOpen(id, fallback) }
    setOverrides(next)
    try { localStorage.setItem('lb_sidebar_groups', JSON.stringify(next)) } catch { /* ignore */ }
  }

  return (
    <>
      <aside
        aria-label="Primary navigation"
        style={{ width: isCollapsed ? '72px' : '216px', height: '100%' }}
        className={cn(
 "sidebar fixed top-0 bottom-0 lg:relative lg:top-auto lg:bottom-auto z-[100] transition-all duration-300 flex flex-col bg-shell-bg",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Collapse toggle (desktop) — sits on the sidebar edge */}
        {setIsCollapsed && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            className="hidden lg:flex absolute -right-3 top-[22px] items-center justify-center text-shell-dim hover:bg-shell-active hover:text-shell-text transition-colors shrink-0 bg-shell-bg border border-shell-border shadow-sm rounded-full w-6 h-6 z-50 crm-focus-ring"
          >
            {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        )}

        {/* Mobile close */}
        {mobileOpen && setMobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden absolute right-2 top-2 z-10 h-8 w-8 flex items-center justify-center rounded-full text-shell-dim hover:bg-shell-hover hover:text-shell-text crm-focus-ring"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Scrollable nav */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-3 pt-4">

          {/* Admin impersonating banner */}
          {isAdminImpersonating && (
            <SidebarImpersonationBanner isCollapsed={isCollapsed} />
          )}

          {/* Main nav */}
          <div className="space-y-0.5">
            {visibleMain.map(item => (
              <SidebarNavItem 
                key={item.href} 
                item={item} 
                isCollapsed={isCollapsed}
                pathname={pathname}
                pendingHref={pendingHref}
                onClick={handleLinkClick}
              />
            ))}
          </div>

          {/* Collapsible groups */}
          {visibleSections.map(section => {
            const hasActive = section.items.some(i =>
              i.exact ? pathname === i.href : (pathname === i.href || pathname.startsWith(`${i.href}/`))
            )
            return (
              <SidebarGroup
                key={section.id}
                id={section.id}
                label={section.label}
                isCollapsed={isCollapsed}
                open={hasActive || isGroupOpen(section.id, section.defaultOpen !== false)}
                onToggle={() => toggleGroup(section.id, section.defaultOpen !== false)}
              >
                {section.items.map(item => (
                  <SidebarNavItem
                    key={item.href}
                    item={item}
                    isCollapsed={isCollapsed}
                    pathname={pathname}
                    pendingHref={pendingHref}
                    onClick={handleLinkClick}
                  />
                ))}
              </SidebarGroup>
            )
          })}
        </div>

        {/* Footer */}
        <div className={cn(
 "border-t border-shell-border shrink-0 pb-4",
          isCollapsed ? "p-1.5 space-y-1.5" : "px-2 pt-3 space-y-1.5"
        )}>
          {/* User / Settings */}
          <SidebarUserSection 
            user={user}
            pathname={pathname}
            isCollapsed={isCollapsed}
            onClick={handleLinkClick}
          />

          {/* Logout */}
          <SidebarLogoutButton isCollapsed={isCollapsed} />
        </div>
      </aside>
    </>
  )
}
