'use client'

import * as React from 'react'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { ScreenState, notify } from '@/components/ds'
import { AppShell } from '@/components/ds/shell/app-shell'
import { visibleNav } from '@/components/ds/shell/nav'
import { viewers, type ViewerKey } from '../sample'
import { Gallery } from './gallery'

/*
 * The app forces the light theme (components/theme-provider.tsx), so the preview
 * sets the class on its own document and holds it there.
 */
function usePreviewTheme() {
  React.useEffect(() => {
    const theme = new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light'
    const el = document.documentElement
    const apply = () => {
      if (!el.classList.contains(theme)) {
        el.classList.remove('light', 'dark')
        el.classList.add(theme)
      }
      if (el.style.colorScheme !== theme) el.style.colorScheme = theme
    }
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(el, { attributes: true, attributeFilter: ['class', 'style'] })
    return () => observer.disconnect()
  }, [])
}

export default function DesignSystemPreview() {
  usePreviewTheme()
  const [who, setWho] = React.useState<ViewerKey>('super')
  const [active, setActive] = React.useState('/design-system')
  const [client, setClient] = React.useState('Sample Clinic')
  const groups = visibleNav(viewers[who].nav)
  const current = groups.flatMap((g) => g.links).find((l) => l.href === active)

  return (
    <AppShell
      groups={groups}
      activeHref={active}
      onNavigate={setActive}
      user={{ name: 'Demo User' }}
      clients={who === 'agency' ? { current: client, options: ['Sample Clinic', 'Demo Traders'], onSelect: setClient } : undefined}
      onCopilot={() => notify('success', 'Copilot would open here.')}
      notifications={3}
      banner={who === 'agency' ? <div className="bg-warning-bg px-3 py-2 text-center text-xs font-medium text-warning">Sample banner: subscription or impersonation notices sit here.</div> : undefined}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs text-text-secondary">
        Menu as
        <SegmentedControl aria-label="Menu as" value={who} onChange={setWho} options={(Object.keys(viewers) as ViewerKey[]).map((k) => ({ value: k, label: viewers[k].label }))} />
      </div>
      {active === '/design-system' ? (
        <Gallery />
      ) : (
        <div className="space-y-3 p-4 sm:p-6">
          <h1 className="text-2xl font-semibold">{current?.label ?? 'Page'}</h1>
          <ScreenState kind="empty" title="Sample screen" text={`${active} is not redesigned yet.`} actionLabel="Back to Design System" onAction={() => setActive('/design-system')} />
        </div>
      )}
    </AppShell>
  )
}
