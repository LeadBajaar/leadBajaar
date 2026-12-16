"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { NotificationBell } from "@/components/notification-bell"
import { GlobalSearch } from "@/components/global-search"
import { Menu, X, LayoutGrid, Settings, HelpCircle, Gem, WandSparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser } from '@/contexts/UserContext'
import { cn } from "@/lib/utils"

interface HeaderProps {
  setMobileOpen: (open: boolean) => void
  mobileOpen: boolean
}

/** Shared look for the square icon buttons on the right of the topbar. */
const shellIconLink = (active: boolean) =>
  cn(
 "h-9 w-9 flex items-center justify-center rounded-lg border transition-colors crm-focus-ring text-shell-text",
    active ? "bg-shell-active border-shell-border shadow-sm" : "border-transparent hover:bg-shell-hover"
  )

/** Reads the query string, so it lives in its own Suspense boundary. */
function HeaderAccountLinks() {
  const { user } = useUser()
  const pathname = usePathname()
  const isProfileTab = useSearchParams().get('tab') === 'profile'
  const onSettings = pathname.startsWith('/settings')

  return (
    <>
      <Link href="/settings" prefetch={true} title="Account Settings" aria-label="Account settings"
        className={cn(shellIconLink(onSettings && !isProfileTab), "hidden sm:flex")}>
        <Settings className="h-[21px] w-[21px]" strokeWidth={1.75} />
      </Link>
      <a href="mailto:support@leadbajaar.com" title="Email Support" aria-label="Email support"
        className={cn(shellIconLink(false), "hidden sm:flex")}>
        <HelpCircle className="h-[21px] w-[21px]" strokeWidth={1.75} />
      </a>

      <div className="h-4 w-px bg-shell-border mx-1 hidden sm:block" />

      <Link href="/settings?tab=profile" prefetch={true} title="Profile Settings" aria-label="Profile settings"
        className={cn(
 "relative h-8 w-8 ml-1 rounded-full bg-shell-active text-caption font-bold text-shell-text flex items-center justify-center border transition-colors crm-focus-ring",
          onSettings && isProfileTab ? "border-ring ring-2 " : "border-shell-border hover:border-shell-faint"
        )}>
        {user?.name?.[0]?.toUpperCase() || 'U'}
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-success border-2 border-shell-bg rounded-full" />
      </Link>
    </>
  )
}

export function Header({ setMobileOpen, mobileOpen }: HeaderProps) {
  const pathname = usePathname()

  return (
    <header className="z-40 w-full shrink-0 flex h-[72px] items-center justify-between px-6 bg-transparent text-shell-text">

      {/* Left: Logo + See Plans */}
      <div className="flex items-center gap-6">
        <button
          className="lg:hidden flex items-center justify-center h-10 w-10 rounded-full text-shell-text hover:bg-shell-hover transition-colors crm-focus-ring"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-[22px] w-[22px]" /> : <Menu className="h-[22px] w-[22px]" />}
        </button>

        <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden whitespace-nowrap rounded-md crm-focus-ring">
          <img src="/logo-sm.png" alt="" className="h-7 w-auto object-contain shrink-0" />
          <span className="truncate text-[15px] font-semibold tracking-tight text-shell-text">LeadBajaar CRM</span>
        </Link>

        <Button asChild variant="shell" size="sm" className="hidden sm:inline-flex gap-1.5 font-bold">
          <Link href="/plans" prefetch={true}>
            <Gem className="h-3.5 w-3.5" aria-hidden="true" /> See plans
          </Link>
        </Button>
      </div>

      {/* Center: Global Search */}
      <GlobalSearch className="hidden md:flex flex-1 max-w-[480px] mx-6" />

      {/* Right: Actions */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('copilot:toggle'))}
          aria-label="Open AI Copilot"
          className="crm-ai-button crm-focus-ring relative inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold"
        >
          <WandSparkles className="h-[17px] w-[17px]" strokeWidth={2} aria-hidden="true" />
          <span className="hidden sm:inline">AI Copilot</span>
          <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-shell-bg bg-success" />
          </span>
        </button>
        <NotificationBell />
        <Link href="/integrations" prefetch={true} title="Integrations" aria-label="Integrations"
          className={shellIconLink(pathname.startsWith('/integrations'))}>
          <LayoutGrid className="h-[21px] w-[21px]" strokeWidth={1.75} />
        </Link>
        <Suspense fallback={null}>
          <HeaderAccountLinks />
        </Suspense>
      </div>
    </header>
  )
}
