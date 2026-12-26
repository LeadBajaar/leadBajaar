'use client'

/*
 * The box for picking a trigger or step and then setting it up. It opens docked on the right,
 * beside the canvas, and can be widened into the middle of the screen.
 */
import { useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronRight, LayoutGrid, Maximize2, Minimize2, ShoppingBag, Wrench, X } from 'lucide-react'
import { Button, SearchInput, Tabs } from '@/components/ds'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { searchAll } from './search'

export function DockPanel({ title, description, icon: Icon, onBack, onClose, footer, aside, children }: {
  title: string; description?: string; icon?: React.ElementType; onBack?: () => void; onClose: () => void; footer?: React.ReactNode
  /** Data to drag into the form: beside it when the panel is wide, above it when docked. */
  aside?: (compact: boolean) => React.ReactNode; children: React.ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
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
      <div className="flex min-h-0 flex-1">
        {aside && expanded && <div className="custom-scrollbar w-72 shrink-0 overflow-y-auto border-r border-border bg-muted p-4 max-md:hidden">{aside(false)}</div>}
        <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {aside && !expanded && (
            <details open className="rounded-lg border border-border bg-muted p-3">
              <summary className="cursor-pointer text-sm font-semibold text-foreground">Data you can use</summary>
              <div className="custom-scrollbar mt-2 max-h-40 overflow-y-auto">{aside(true)}</div>
            </details>
          )}
          {children}
        </div>
      </div>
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
/** `disabled` says why it cannot be picked now. */
export interface PickerItem { key: string; label: string; icon: React.ElementType; keywords?: string; disabled?: string }

export interface PickerApp { key: string; label: string; icon: React.ElementType; tone: string; items: PickerItem[] }

function Item({ item, onPick }: { item: PickerItem; onPick: (key: string) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onPick(item.key)} disabled={!!item.disabled} className="flex min-h-12 w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-secondary crm-focus-ring disabled:cursor-not-allowed disabled:hover:bg-transparent">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info"><item.icon className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className={cn('block text-sm font-medium', item.disabled ? 'text-text-secondary' : 'text-foreground')}>{item.label}</span>
          {item.disabled && <span className="block text-xs text-text-secondary">{item.disabled}</span>}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
      </button>
    </li>
  )
}

/** A searchable list in collapsible groups. With `apps`, a second tab shows them as a grid. */
export function Picker({ search, groups, apps, onPick }: {
  search: string; groups: { title: string; items: PickerItem[] }[]; apps?: PickerApp[]; onPick: (key: string) => void
}) {
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const [view, setView] = useState<'list' | 'apps'>('list')
  const [appKey, setAppKey] = useState<string | null>(null)

  const q = query.trim()
  // A search looks through everything, whichever tab or app is open.
  const shown = q ? searchAll(groups, apps ?? [], q) : groups
  const allClosed = groups.every((g) => closed.includes(g.title))
  const inApps = view === 'apps'
  const app = inApps ? apps?.find((a) => a.key === appKey) : undefined
  const nothing = <p className="py-6 text-center text-sm text-text-secondary">Nothing matches “{query}”.</p>

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {!inApps && (
          <Button variant="outline" size="icon" aria-label={allClosed ? 'Expand all groups' : 'Collapse all groups'} onClick={() => setClosed(allClosed ? [] : groups.map((g) => g.title))}>
            <LayoutGrid aria-hidden="true" />
          </Button>
        )}
        <SearchInput autoFocus className="flex-1" label={search} placeholder={search} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {apps && (
        <Tabs value={view} onChange={(v) => { setView(v); setAppKey(null); setQuery('') }} className="[&>button]:flex-1 [&>button]:justify-center"
          tabs={[{ value: 'list', label: 'Triggers', icon: Wrench }, { value: 'apps', label: 'Apps', icon: ShoppingBag }]} />
      )}

      {(q || !inApps) && (
        <>
          {shown.length === 0 && nothing}
          {shown.map((g) => {
            const open = !!q || !closed.includes(g.title)
            return (
              <section key={g.title} className="overflow-hidden rounded-lg border border-border">
                <button type="button" aria-expanded={open} onClick={() => setClosed(open ? [...closed, g.title] : closed.filter((t) => t !== g.title))}
                  className="flex min-h-11 w-full items-center justify-between px-3 text-sm font-semibold text-foreground hover:bg-secondary crm-focus-ring">
                  {g.title}
                  <ChevronDown className={cn('h-4 w-4 text-text-secondary transition-transform', !open && '-rotate-90')} aria-hidden="true" />
                </button>
                {open && <ul className="border-t border-border p-1">{g.items.map((item) => <Item key={item.key} item={item} onPick={onPick} />)}</ul>}
              </section>
            )
          })}
        </>
      )}

      {!q && inApps && !app && (
        <>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
            {(apps ?? []).map((a) => (
              <li key={a.key}>
                <button type="button" onClick={() => { setAppKey(a.key); setQuery('') }}
                  className="flex h-full min-h-32 w-full flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-3 text-center shadow-sm transition-shadow hover:shadow-md crm-focus-ring">
                  <a.icon className={cn('h-10 w-10', a.tone)} aria-hidden="true" />
                  <span className="text-sm font-medium text-foreground">{a.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {!q && app && (
        <section className="space-y-2">
          <div className="flex items-center gap-2">
            <Button variant="text" size="sm" className="-ml-3" onClick={() => { setAppKey(null); setQuery('') }}><ArrowLeft aria-hidden="true" />All apps</Button>
            <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{app.label}</h3>
          </div>
          <ul className="rounded-lg border border-border p-1">{app.items.map((item) => <Item key={item.key} item={item} onPick={onPick} />)}</ul>
        </section>
      )}
    </div>
  )
}
