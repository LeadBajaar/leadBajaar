'use client'

/* The panel docked beside the canvas: pick a trigger or step, then set it up, without covering the drawing. */
import { useState } from 'react'
import { ChevronDown, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react'
import { Button, SearchInput } from '@/components/ds'
import { cn } from '@/lib/utils'

export function DockPanel({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const [wide, setWide] = useState(false)

  return (
    <aside
      aria-label={title}
      onKeyDown={(e) => e.key === 'Escape' && !e.defaultPrevented && onClose()}
      // On a phone it covers the canvas; from md up the canvas makes room for it.
      className={cn(
        'absolute inset-0 z-10 flex flex-col overflow-hidden bg-card md:static md:m-2 md:ml-0 md:shrink-0 md:rounded-xl md:border md:border-border md:shadow-sm',
        wide ? 'md:w-[36rem]' : 'md:w-[24rem]'
      )}
    >
      <header className="flex items-center gap-1 border-b border-border py-2 pl-4 pr-2">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-foreground">{title}</h2>
        <Button variant="text" size="icon" className="max-md:hidden" aria-label={wide ? 'Make panel narrower' : 'Make panel wider'} onClick={() => setWide(!wide)}>
          {wide ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
        </Button>
        <Button variant="text" size="icon" aria-label="Close panel" onClick={onClose}><X aria-hidden="true" /></Button>
      </header>
      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
    </aside>
  )
}

export interface PickerItem { key: string; label: string; hint?: string; icon: React.ElementType }

/** A searchable list in collapsible groups. */
export function Picker({ search, groups, onPick }: { search: string; groups: { title: string; items: PickerItem[] }[]; onPick: (key: string) => void }) {
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i.label} ${i.hint ?? ''}`.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="space-y-3">
      <SearchInput autoFocus label={search} placeholder={search} value={query} onChange={(e) => setQuery(e.target.value)} />
      {shown.length === 0 && <p className="py-6 text-center text-sm text-text-secondary">Nothing matches “{query}”.</p>}
      {shown.map((g) => {
        const open = !!q || !closed.includes(g.title)
        return (
          <section key={g.title} className="overflow-hidden rounded-lg border border-border">
            <button type="button" aria-expanded={open} onClick={() => setClosed(open ? [...closed, g.title] : closed.filter((t) => t !== g.title))}
              className="flex min-h-11 w-full items-center justify-between px-3 text-sm font-semibold text-foreground hover:bg-secondary crm-focus-ring">
              {g.title}
              <ChevronDown className={cn('h-4 w-4 text-text-secondary transition-transform', !open && '-rotate-90')} aria-hidden="true" />
            </button>
            {open && (
              <ul className="border-t border-border p-1">
                {g.items.map((item) => (
                  <li key={item.key}>
                    <button type="button" onClick={() => onPick(item.key)} className="flex min-h-12 w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-secondary crm-focus-ring">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info"><item.icon className="h-4 w-4" aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-foreground">{item.label}</span>
                        {item.hint && <span className="block text-xs text-text-secondary">{item.hint}</span>}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
