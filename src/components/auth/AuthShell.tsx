import type { ReactNode } from 'react'
import Link from 'next/link'

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col justify-between bg-[#1C1830] px-14 py-10 text-white lg:flex">
        <Link href="/" className="flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-9 w-9 rounded-[9px]" />
          <span className="text-xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="max-w-md py-12">
          <h2 className="text-[40px] font-semibold leading-[1.08] tracking-[-0.02em]">
            From first lead<br />to <span className="text-[#FE4548]">closed sale.</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#A9A4C0]">
            Inbox, pipeline, follow-ups and meetings.
          </p>
        </div>

        <p className="text-xs text-[#8F8AA6]">© {new Date().getFullYear()} LeadBajaar</p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="mb-8 flex w-fit items-center gap-2.5 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Lead<span className="text-brand">Bajaar</span></span>
        </Link>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[380px]">{children}</div>
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-foreground">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] text-text-secondary">{subtitle}</p>}
    </div>
  )
}
