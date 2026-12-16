'use client'

import * as React from 'react'
import Link from 'next/link'
import { Bell, CalendarDays, Home, Menu, MessagesSquare, MoreHorizontal, Search, Sparkles, Users } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { Avatar } from '../display'
import type { NavGroup } from './nav'

/* The sidebar and header share one flat shell colour in both themes. */
const onShell = 'bg-shell-bg text-shell-dim [--ring:var(--crm-shell-focus)]'
const shellFocus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
const shellButton = cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-shell-dim hover:bg-shell-hover hover:text-white sm:h-9 sm:w-9', shellFocus)

interface ShellProps {
  groups: NavGroup[]
  activeHref: string
  /** Supply to handle clicks yourself (previews); otherwise links navigate. */
  onNavigate?: (href: string) => void
  user: { name: string }
  /** Agencies only. */
  clients?: { current: string; options: string[]; onSelect: (c: string) => void }
  /** Omit when Copilot is not enabled. */
  onCopilot?: () => void
  notifications?: number
  banner?: React.ReactNode
  children: React.ReactNode
}

type Go = (e: React.MouseEvent, href: string) => void

function NavItem({ href, active, child, go, children }: { href: string; active: boolean; child?: boolean; go: Go; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={(e) => go(e, href)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex h-11 items-center gap-3 rounded-md px-3 text-sm lg:h-9',
        shellFocus,
        child && 'pl-10',
        active ? 'bg-shell-active font-semibold text-white' : 'hover:bg-shell-hover hover:text-white'
      )}
    >
      {active && <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-coral-500" />}
      {children}
    </Link>
  )
}

/* A group with one link is a plain item; with several, its links open under it when you are inside. */
function NavList({ groups, activeHref, go }: { groups: NavGroup[]; activeHref: string; go: Go }) {
  const list = (area: NavGroup['area']) =>
    groups.filter((g) => g.area === area).map((g) => {
      const open = g.links.some((l) => l.href === activeHref)
      const single = g.links.length === 1
      return (
        <div key={g.label}>
          <NavItem href={g.links[0].href} active={open && single} go={go}>
            <g.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className={cn('truncate', open && 'text-white')}>{g.label}</span>
          </NavItem>
          {open && !single && g.links.map((l) => (
            <NavItem key={l.href} href={l.href} active={l.href === activeHref} child go={go}>
              <span className="truncate">{l.label}</span>
            </NavItem>
          ))}
        </div>
      )
    })
  return (
    <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto p-2">
      <div className="space-y-0.5">{list('main')}</div>
      <div className="mt-auto space-y-0.5 border-t border-shell-border pt-2">{list('lower')}</div>
    </nav>
  )
}

export function AppShell({ groups, activeHref, onNavigate, user, clients, onCopilot, notifications, banner, children }: ShellProps) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const go: Go = (e, href) => {
    setMenuOpen(false)
    if (onNavigate) { e.preventDefault(); onNavigate(href) }
  }

  const tabs = [
    { label: 'Home', group: 'Home', icon: Home },
    { label: 'Chats', group: 'Conversations', icon: MessagesSquare },
    { label: 'Leads', group: 'Leads', icon: Users },
    { label: 'Calendar', group: 'Calendar', icon: CalendarDays },
  ].map((t) => ({ ...t, links: groups.find((g) => g.label === t.group)?.links ?? [] })).filter((t) => t.links.length)

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-shell-bg">
      {banner}
      <header className={cn(onShell, 'flex h-16 shrink-0 items-center gap-2 px-3')}>
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className={cn(shellButton, 'lg:hidden')}><Menu className="h-5 w-5" /></button>
        <div className="flex shrink-0 items-center gap-2 lg:w-[208px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="hidden h-8 w-8 rounded-md sm:block" />
          <span className="hidden text-base font-semibold text-white sm:block">LeadBajaar</span>
        </div>
        {clients && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label={`Switch client, current: ${clients.current}`} className={cn('h-11 max-w-40 truncate rounded-md border border-shell-border px-3 text-sm text-white hover:bg-shell-hover sm:h-9', shellFocus)}>{clients.current}</button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {clients.options.map((c) => <DropdownMenuItem key={c} onSelect={() => clients.onSelect(c)}>{c}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <label className="relative mx-auto hidden w-full max-w-md md:block">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-shell-dim" />
          <input type="search" data-bare aria-label="Search" placeholder="Search leads and conversations" className={cn('h-9 w-full rounded-md bg-shell-input pl-9 pr-3 text-sm text-white placeholder:text-shell-faint', shellFocus)} />
        </label>
        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
          <button type="button" aria-label="Search" className={cn(shellButton, 'md:hidden')}><Search className="h-5 w-5" /></button>
          {onCopilot && (
            <button type="button" onClick={onCopilot} aria-label="AI Copilot" className={cn('crm-ai-button flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium sm:h-9 sm:min-w-9', shellFocus)}>
              <Sparkles className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">AI Copilot</span>
            </button>
          )}
          <button type="button" aria-label={notifications ? `Notifications, ${notifications} unread` : 'Notifications'} className={cn(shellButton, 'relative')}>
            <Bell className="h-5 w-5" />
            {!!notifications && <span aria-hidden="true" className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral-500" />}
          </button>
          <button type="button" aria-label={`Profile: ${user.name}`} className={cn('rounded-full', shellFocus)}><Avatar name={user.name} /></button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className={cn(onShell, 'hidden w-[220px] shrink-0 flex-col lg:flex')}>
          <NavList groups={groups} activeHref={activeHref} go={go} />
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto bg-background text-foreground lg:rounded-tl-[24px]">{children}</main>
      </div>

      <nav aria-label="Primary" className={cn(onShell, 'flex shrink-0 border-t border-shell-border pb-[env(safe-area-inset-bottom)] lg:hidden')}>
        {tabs.map((t) => {
          const active = t.links.some((l) => l.href === activeHref)
          return (
            <Link key={t.label} href={t.links[0].href} prefetch={false} onClick={(e) => go(e, t.links[0].href)} aria-current={active ? 'page' : undefined}
              className={cn('relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs', shellFocus, active && 'font-semibold text-white')}>
              {active && <span aria-hidden="true" className="absolute inset-x-6 top-0 h-[3px] rounded-full bg-coral-500" />}
              <t.icon className="h-5 w-5" aria-hidden="true" />{t.label}
            </Link>
          )
        })}
        <button type="button" onClick={() => setMenuOpen(true)} className={cn('flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs', shellFocus)}>
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />More
        </button>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" aria-describedby={undefined} className={cn(onShell, 'flex w-full flex-col p-0 pt-12 sm:max-w-xs')}>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <NavList groups={groups} activeHref={activeHref} go={go} />
        </SheetContent>
      </Sheet>
    </div>
  )
}
