"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUser } from '@/contexts/UserContext'
import { mainNav, sidebarSections } from './sidebar/useSidebarState'

/**
 * Topbar quick-jump search. Matches against the same navigation config the
 * sidebar uses (filtered by the user's role/type), so it always stays in sync
 * with the app's real pages. ⌘K / Ctrl+K focuses it.
 */
export function GlobalSearch({ className }: { className?: string }) {
  const router = useRouter()
  const { hasRole, hasType } = useUser()
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const pages = useMemo(() => {
    const all = [
      ...mainNav.map(i => ({ ...i, group: 'Main' })),
      ...sidebarSections.flatMap(s => s.items.map(i => ({ ...i, group: s.label }))),
    ]
    return all.filter(i => hasRole(i.roles) && (!i.types || hasType(i.types)))
  }, [hasRole, hasType])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return pages.filter(p => p.name.toLowerCase().includes(q) || p.group.toLowerCase().includes(q)).slice(0, 7)
  }, [pages, query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  const go = (href: string) => {
    setOpen(false)
    setQuery('')
    inputRef.current?.blur()
    router.push(href)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur(); return }
    if (!results.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % results.length) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a - 1 + results.length) % results.length) }
    if (e.key === 'Enter') { e.preventDefault(); go(results[active].href) }
  }

  const showList = open && query.trim().length > 0

  return (
    <div ref={rootRef} className={cn("relative group", className)} role="search">
      <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-shell-muted pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        placeholder="Jump to a page…"
        role="combobox" aria-label="Search pages"
        aria-expanded={showList}
        aria-controls="global-search-results" aria-autocomplete="list"
        autoComplete="off"
        onChange={e => { setQuery(e.target.value); setActive(0); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="w-full h-10 pl-10 pr-16 text-[13.5px] font-medium text-shell-text placeholder:text-shell-muted bg-shell-input border border-shell-border rounded-lg outline-none transition-colors focus:bg-shell-input-focus focus:border-shell-faint"
      />
      <div aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-caption font-medium text-shell-muted pointer-events-none">
        <kbd className="px-1.5 py-0.5 rounded border border-shell-border bg-shell-hover font-sans">⌘</kbd>
        <kbd className="px-1.5 py-0.5 rounded border border-shell-border bg-shell-hover font-sans">K</kbd>
      </div>

      {showList && (
        <ul
          id="global-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-card-md"
        >
          {results.length === 0 ? (
            <li className="px-3 py-3 text-body-md text-text-secondary">No pages match “{query}”</li>
          ) : results.map((r, i) => {
            const Icon = r.icon
            return (
              <li key={r.href} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r.href)}
                  className={cn(
 "flex w-full items-center gap-3 px-3 py-2 text-left text-body-lg transition-colors",
                    i === active ? "bg-accent" : "bg-transparent"
                  )}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-text-secondary" strokeWidth={1.75} />
                  <span className="flex-1 truncate font-medium">{r.name}</span>
                  <span className="text-micro uppercase tracking-wide text-text-tertiary">{r.group}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
