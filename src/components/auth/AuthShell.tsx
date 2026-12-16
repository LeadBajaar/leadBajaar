import type { ReactNode } from 'react'
import Link from 'next/link'
import { BarChart3, CalendarClock, LogIn, UserPlus, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const FEATURES = [
  { icon: Zap, text: ['Capture', 'from anywhere'] },
  { icon: CalendarClock, text: ['Automate', 'follow-ups'] },
  { icon: BarChart3, text: ['Close', 'more deals'] },
]

/** A drawn, illustrative dashboard (not live data): stats on top, a pipeline board below. */
function DashboardPreview() {
  const stats = [
    { label: 'Leads', value: '128', delta: '24%' },
    { label: 'Meetings', value: '32', delta: '19%' },
    { label: 'Deals', value: '18', delta: '40%' },
  ]
  const columns = [
    { name: 'New Lead', n: 24, dot: 'bg-[#6C7BFF]', tint: 'bg-[#EEF0FF]' },
    { name: 'In Progress', n: 18, dot: 'bg-[#FF8A5B]', tint: 'bg-[#FFF1E8]' },
    { name: 'Meeting', n: 6, dot: 'bg-[#FF6B6E]', tint: 'bg-[#FFECEC]' },
    { name: 'Won', n: 12, dot: 'bg-[#34C38F]', tint: 'bg-[#E8F8F1]' },
  ]
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[500px]" style={{ perspective: '1400px' }}>
      <div className="absolute -right-2 -top-8 flex gap-1 text-[#FE4548]">
        <span className="h-4 w-[2px] rotate-[-30deg] rounded bg-current" />
        <span className="h-5 w-[2px] rotate-[10deg] rounded bg-current" />
        <span className="h-4 w-[2px] rotate-[50deg] rounded bg-current" />
      </div>
      <div
        className="flex overflow-hidden rounded-[22px] border border-white/15 bg-[#3A2552] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
        style={{ transform: 'rotateX(4deg) rotateY(-9deg) rotateZ(-3deg)' }}
      >
        <div className="w-[92px] shrink-0 space-y-4 px-3 py-5">
          <div className="flex items-center gap-1.5 text-[8px] font-semibold text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-sm.png" alt="" className="h-4 w-4 rounded-[4px]" />LeadBajaar
          </div>
          {[28, 24, 18, 22].map((w, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[3px] bg-white/25" />
              <span className="h-1.5 rounded bg-white/25" style={{ width: w }} />
            </div>
          ))}
        </div>
        <div className="m-2.5 ml-0 flex-1 rounded-[16px] bg-[#FBFAFD] p-4">
          <div className="grid grid-cols-3 gap-2.5">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-black/5">
                <p className="text-[9px] text-[#6B6880]">{s.label}</p>
                <p className="mt-0.5 flex items-baseline gap-1 text-[19px] font-bold leading-none text-[#1C1830]">
                  {s.value}<span className="rounded bg-[#E3F6EC] px-1 text-[7px] font-semibold text-[#1F9D63]">↑ {s.delta}</span>
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {columns.map((c) => (
              <div key={c.name} className={cn('rounded-lg p-2', c.tint)}>
                <p className="flex items-center gap-1 text-[8px] font-semibold text-[#1C1830]">{c.name}<span className="font-normal text-[#8D89A3]">{c.n}</span></p>
                {[0, 1].map((i) => (
                  <div key={i} className="mt-2 rounded-md bg-white p-2 shadow-sm">
                    <div className="flex items-center gap-1"><span className={cn('h-1.5 w-1.5 rounded-full', c.dot)} /><span className="h-1 w-8 rounded bg-[#DAD7E6]" /></div>
                    <span className="mt-1.5 block h-1 w-6 rounded bg-[#ECEAF3]" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const TAB = 'relative flex flex-1 items-center justify-center gap-2 py-4 text-[17px] font-semibold transition-colors'

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right. Pass `tab` for the
 * sign up / sign in screens to get the tabbed card; other screens get a plain form.
 */
export function AuthShell({ children, tab }: { children: ReactNode; tab?: 'signup' | 'signin' }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[43%_minmax(0,1fr)]">
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#2B1B45] px-14 py-10 text-white lg:flex" style={{ backgroundImage: 'linear-gradient(160deg, #35204F 0%, #1C1830 70%)' }}>
        <div aria-hidden="true" className="absolute -right-24 -top-28 h-[300px] w-[300px] rounded-full bg-white/[0.06]" />
        <div aria-hidden="true" className="absolute -bottom-44 -right-44 h-[320px] w-[320px] rounded-full bg-[#E5484D]" />

        <Link href="/" className="relative flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-10 w-10 rounded-[10px]" />
          <span className="text-2xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="relative my-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
            <Zap className="h-4 w-4 fill-[#FE4548] text-[#FE4548]" aria-hidden="true" />CRM for Indian Businesses
          </p>
          <h2 className="mt-7 text-[clamp(40px,4.2vw,60px)] font-semibold leading-[1.08] tracking-[-0.02em]">
            From first lead<br />to <span className="relative inline-block text-[#FE4548]">
              closed sale.
              <svg aria-hidden="true" viewBox="0 0 300 14" className="absolute -bottom-3 left-[30%] w-[70%]" fill="none" stroke="#FE4548" strokeWidth="3" strokeLinecap="round">
                <path d="M2 10 C 40 4, 70 12, 110 6 S 190 3, 230 8 S 280 5, 298 4" />
              </svg>
            </span>
          </h2>
          <p className="mt-9 max-w-[420px] text-lg leading-relaxed text-[#C9C3DA]">
            Capture leads, follow up faster, automate communication and grow your business.
          </p>
        </div>

        <div className="relative [@media(max-height:820px)]:hidden"><DashboardPreview /></div>

        <div className="relative mt-8 flex items-center gap-6">
          {FEATURES.map(({ icon: Icon, text }) => (
            <div key={text[0]} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <p className="text-sm leading-tight text-[#E4E0F0]">{text[0]}<br />{text[1]}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-8 flex gap-2" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FE4548]" /><span className="h-2.5 w-2.5 rounded-full bg-white/25" /><span className="h-2.5 w-2.5 rounded-full bg-white/25" />
        </div>
      </aside>

      <main className="relative flex flex-col overflow-hidden px-6 py-8 sm:px-12">
        <div aria-hidden="true" className="absolute -right-28 -top-24 h-[300px] w-[300px] rounded-full bg-[#FE4548]/[0.06]" />
        <div aria-hidden="true" className="absolute -bottom-40 -right-28 h-[340px] w-[340px] rounded-full bg-[#FE4548]/[0.07]" />

        <Link href="/" className="relative mb-6 flex w-fit items-center gap-2.5 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Lead<span className="text-brand">Bajaar</span></span>
        </Link>

        <div className="relative flex flex-1 flex-col items-center justify-center">
          {tab ? (
            <div className="w-full max-w-[620px]">
              <div className="mb-8 text-center">
                <h1 className="text-[clamp(28px,3vw,40px)] font-bold tracking-[-0.02em] text-foreground">
                  Get started with Lead<span className="text-[#E5484D]">Bajaar</span>
                </h1>
                <p className="mt-2 text-base text-text-secondary">Create your account or sign in to continue to your workspace.</p>
              </div>
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_20px_50px_-20px_rgba(28,24,48,0.18)]">
                <nav className="flex border-b border-border px-4 pt-1" aria-label="Account">
                  <Link href="/register" aria-current={tab === 'signup' ? 'page' : undefined}
                    className={cn(TAB, tab === 'signup' ? 'text-[#E5484D]' : 'text-text-secondary hover:text-foreground')}>
                    <UserPlus className="h-5 w-5" aria-hidden="true" />Sign up
                    {tab === 'signup' && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-[#E5484D]" />}
                  </Link>
                  <Link href="/signin" aria-current={tab === 'signin' ? 'page' : undefined}
                    className={cn(TAB, tab === 'signin' ? 'text-[#E5484D]' : 'text-text-secondary hover:text-foreground')}>
                    <LogIn className="h-5 w-5" aria-hidden="true" />Sign in
                    {tab === 'signin' && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-[#E5484D]" />}
                  </Link>
                </nav>
                <div className="p-6 sm:p-8">{children}</div>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[380px]">{children}</div>
          )}
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.01em] text-foreground">{title}</h1>
      {subtitle && <p className="mt-1.5 text-[15px] text-text-secondary">{subtitle}</p>}
    </div>
  )
}
