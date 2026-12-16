'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SegmentedControl } from '@/components/ui/segmented-control'

type Theme = 'light' | 'dark' | 'both'
type Width = 'desktop' | 'phone'

/* Each preview is an iframe, so phone breakpoints and dark tokens are real. */
export default function DesignSystemPage() {
  const [theme, setTheme] = React.useState<Theme>('light')
  const [width, setWidth] = React.useState<Width>('desktop')
  const themes = theme === 'both' ? (['light', 'dark'] as const) : [theme]

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-3 py-2">
        <Link href="/admin" className="flex items-center gap-1 text-sm text-text-secondary hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />Admin
        </Link>
        <h1 className="mr-auto text-base font-semibold">Design system preview</h1>
        <SegmentedControl aria-label="Theme" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'both', label: 'Both' }]} />
        <SegmentedControl aria-label="Width" value={width} onChange={setWidth} options={[{ value: 'desktop', label: 'Desktop' }, { value: 'phone', label: 'Phone 390px' }]} />
      </div>
      <div className="flex min-h-0 flex-1 gap-4 overflow-auto p-4">
        {themes.map((t) => (
          <iframe
            key={`${t}-${width}`}
            title={`${t} ${width} preview`}
            src={`/design-system/preview?theme=${t}`}
            className="h-full shrink-0 rounded-xl border border-border bg-card first:ml-auto last:mr-auto"
            // Desktop stays at 1100px or more so the sidebar layout is what you see.
            style={width === 'phone' ? { width: 390 } : { width: theme === 'both' ? 1100 : '100%', minWidth: 1100 }}
          />
        ))}
      </div>
    </div>
  )
}
