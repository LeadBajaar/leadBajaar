'use client'

/*
 * The box for picking a trigger or step and then setting it up. It opens large in the middle
 * of the screen and can be shrunk to sit beside the canvas.
 */
import { useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronRight, LayoutGrid, Maximize2, Minimize2, ShoppingBag, Wrench, X } from 'lucide-react'
import { Button, SearchInput, Tabs } from '@/components/ds'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export function DockPanel({ title, description, icon: Icon, onBack, onClose, footer, children }: {
  title: string; description?: string; icon?: React.ElementType; onBack?: () => void; onClose: () => void; footer?: React.ReactNode; children: React.ReactNode
}) {
  const [expanded, setExpanded] = useState(true)
  const Title = expanded ? DialogTitle : 'h2'

  const buttons = (
    <div className="flex shrink-0">
      <Button variant="text" size="icon" className="max-md:hidden" aria-label={expanded ? 'Make panel narrower' : 'Make panel wider'} onClick={() => setExpanded(!expanded)}>
        {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      </Button>
      <Button variant="text" size="icon" aria-label="Close panel" onClick={onClose}><X aria-hidden="true" /></Button>
    </div>
  )

  const content = (
    <>
      <header className="space-y-1 border-b border-border py-2 pl-4 pr-2">
        {onBack && (
          <div className="flex items-center justify-between">
            <Button variant="text" size="sm" className="-ml-3" onClick={onBack}><ArrowLeft aria-hidden="true" />Back</Button>
            {buttons}
          </div>
        )}
        <div className="flex items-center gap-3">
          {Icon && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-info-bg text-info"><Icon className="h-5 w-5" aria-hidden="true" /></span>}
          <div className="min-w-0 flex-1">
            <Title className="truncate text-base font-semibold leading-6 text-foreground">{title}</Title>
            {description && <p className="text-xs text-text-secondary">{description}</p>}
          </div>
          {!onBack && buttons}
        </div>
      </header>
      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer && <footer className="flex items-center justify-end gap-2 border-t border-border p-3">{footer}</footer>}
    </>
  )

  if (expanded) {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent hideCloseButton aria-describedby={undefined} className="flex h-[min(52rem,90dvh)] w-[calc(100%-1rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-xl p-0">
          {content}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <aside
      aria-label={title}
      onKeyDown={(e) => e.key === 'Escape' && !e.defaultPrevented && onClose()}
      // On a phone it covers the canvas; from md up the canvas makes room for it.
      className="absolute inset-0 z-10 flex flex-col overflow-hidden bg-card md:static md:m-2 md:ml-0 md:w-[24rem] md:shrink-0 md:rounded-xl md:border md:border-border md:shadow-sm"
    >
      {content}
    </aside>
  )
}

/** `keywords` are searched but not shown. */
export interface PickerItem { key: string; label: string; icon: React.ElementType; keywords?: string }

/** A searchable list in collapsible groups. With `tab`, a second "Apps" tab sits beside it. */
export function Picker({ search, tab, groups, onPick }: {
  search: string; tab?: string; groups: { title: string; items: PickerItem[] }[]; onPick: (key: string) => void
}) {
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const [view, setView] = useState<'list' | 'apps'>('list')
  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i.label} ${i.keywords ?? ''}`.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length > 0)
  const allClosed = groups.every((g) => closed.includes(g.title))

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button variant="outline" size="icon" aria-label={allClosed ? 'Expand all groups' : 'Collapse all groups'} onClick={() => setClosed(allClosed ? [] : groups.map((g) => g.title))}>
          <LayoutGrid aria-hidden="true" />
        </Button>
        <SearchInput autoFocus className="flex-1" label={search} placeholder={search} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {tab && (
        <Tabs value={view} onChange={setView} className="[&>button]:flex-1 [&>button]:justify-center"
          tabs={[{ value: 'list', label: tab, icon: Wrench }, { value: 'apps', label: 'Apps', icon: ShoppingBag }]} />
      )}

      {view === 'apps' ? (
        <p className="py-10 text-center text-sm text-text-secondary">No app triggers yet. They will appear here as apps are connected.</p>
      ) : (
        <>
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
                          <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{item.label}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
