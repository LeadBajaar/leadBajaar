import type { ReactNode } from 'react'
import Link from 'next/link'
import { CalendarCheck2, MessageCircle, Workflow, Users } from 'lucide-react'

const POINTS = [
  { icon: MessageCircle, title: 'Every WhatsApp chat in one inbox', text: 'Reply to leads the moment they write.' },
  { icon: Users, title: 'A pipeline that updates itself', text: 'See every lead by stage, from first message to closed deal.' },
  { icon: Workflow, title: 'Follow-ups that run on their own', text: 'Automations send the right message at the right time.' },
  { icon: CalendarCheck2, title: 'Meetings booked without back and forth', text: 'Share one link and let leads pick a time.' },
]

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-shell-bg p-12 text-white lg:flex" style={{ backgroundImage: 'var(--crm-shell-gradient)' }}>
        <Link href="/" className="flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-10 w-10 rounded-[10px]" />
          <span className="text-xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="max-w-md">
          <h2 className="text-[34px] font-semibold leading-[1.15] tracking-tight">
            From first lead to <span className="text-[#FE4548]">closed sale.</span>
          </h2>
          <p className="mt-3 text-base text-[#C9C6D6]">
            Marketing, automation and leads for businesses and agencies, all in one place.
          </p>

          <ul className="mt-10 flex flex-col gap-6">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2E2948] text-[#FE4548]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-sm text-[#C9C6D6]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[#C9C6D6]/70">© {new Date().getFullYear()} LeadBajaar</p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="mb-8 flex w-fit items-center gap-2.5 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Lead<span className="text-brand">Bajaar</span></span>
        </Link>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>}
    </div>
  )
}
