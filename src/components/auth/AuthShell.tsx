import type { ReactNode } from 'react'
import Link from 'next/link'

/** One lead's first day, as the product handles it. Illustrative example, not live data. */
const DAY = [
  { time: '09:02', text: 'Priya fills your Facebook lead form', note: 'Lead created, duplicates checked' },
  { time: '09:02', text: 'Assigned to Rohit', note: 'Round robin across your team' },
  { time: '09:03', text: 'Welcome message sent on WhatsApp', note: 'Sent the moment the lead arrives' },
  { time: '09:40', text: 'Priya replies. Follow-ups pause.', note: 'Her message lands in the shared inbox' },
  { time: '11:15', text: 'Meeting booked for Thursday, 4 pm', note: 'Reminder goes out the day before' },
  { time: 'Thu', text: 'Moved to Won · ₹48,000', note: 'Counted in this month’s revenue', won: true },
]

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between bg-[#1C1830] px-14 py-12 text-white lg:flex">
        <Link href="/" className="flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-9 w-9 rounded-[9px]" />
          <span className="text-xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="max-w-[520px]">
          <h2 className="text-[44px] font-semibold leading-[1.05] tracking-[-0.02em]">
            Every lead answered.<br />Every follow-up sent.
          </h2>

          <div className="mt-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F8AA6]">One lead, first day</p>
            <ol className="mt-4 border-t border-white/10">
              {DAY.map((d) => (
                <li key={d.time + d.text} className="grid grid-cols-[52px_1fr] gap-4 border-b border-white/10 py-3.5">
                  <span className={`pt-0.5 font-mono text-[13px] tabular-nums ${d.won ? 'text-[#FE4548]' : 'text-[#8F8AA6]'}`}>{d.time}</span>
                  <div>
                    <p className={`text-[15px] leading-snug ${d.won ? 'font-semibold text-white' : 'text-[#ECEAF4]'}`}>{d.text}</p>
                    <p className="mt-0.5 text-[13px] text-[#8F8AA6]">{d.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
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
