'use client'

/*
 * The data a step can use, shown as pieces to drag into a message box (like the input pane of n8n).
 * Dropping one writes its code, such as {{first_name}}, where it lands.
 */
import { GripVertical } from 'lucide-react'
import { type DataGroup, exampleOf } from '@/lib/placeholders'

/** `compact` leaves out the examples, to fit a narrow panel. */
export function DataTray({ groups, compact }: { groups: DataGroup[]; compact?: boolean }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-text-secondary">Drag a piece of data into a message box.{!compact && ' Examples are made up; each lead gets their own.'}</p>
      {groups.map((group) => (
        <section key={group.title} className="space-y-1.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">{group.title}</h3>
          <ul className="flex flex-wrap gap-1.5">
            {group.fields.map((f) => (
              <li key={f.value}>
                <span
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', `{{${f.value}}}`); e.dataTransfer.effectAllowed = 'copy' }}
                  title={`{{${f.value}}}`}
                  className="flex cursor-grab items-center gap-1 rounded-md border border-border bg-card py-1 pl-1 pr-2 text-xs active:cursor-grabbing"
                >
                  <GripVertical className="h-3.5 w-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block font-medium text-foreground">{f.label}</span>
                    {!compact && <span className="block max-w-40 truncate text-text-secondary">{exampleOf(f.value)}</span>}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
