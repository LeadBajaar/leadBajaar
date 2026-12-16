'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { BarChart3, CalendarClock, LogIn, UserPlus, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const FEATURES = [
  { icon: Zap, text: ['Capture', 'from anywhere'] },
  { icon: CalendarClock, text: ['Automate', 'follow-ups'] },
  { icon: BarChart3, text: ['Close', 'more deals'] },
]

/** Placeholder product image (public/auth/dashboard-preview.png). Swap the file to change it. */
function DashboardPreview() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/auth/dashboard-preview.png"
      alt=""
      className="h-full w-full object-contain object-center"
      style={{ filter: 'drop-shadow(0 20px 36px rgba(8,2,24,0.45))', transform: 'scale(1.14) translateY(2%)' }}
    />
  )
}

/** Shrinks its content to fit the window height on desktop, so the page never needs to scroll. */
function FitToScreen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

  useIso(() => {
    const fit = () => {
      const el = ref.current
      if (!el) return
      if (window.innerWidth < 1024) return setScale(1)
      const natural = el.scrollHeight * (scale || 1)
      setScale(Math.min(1, (window.innerHeight - 40) / natural))
    }
    fit()
    window.addEventListener('resize', fit)
    const ro = new ResizeObserver(fit)
    if (ref.current) ro.observe(ref.current)
    return () => { window.removeEventListener('resize', fit); ro.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children])

  return <div ref={ref} style={{ zoom: scale }} className="w-full">{children}</div>
}

const TAB = 'relative flex flex-1 items-center justify-center gap-2 py-3.5 text-[17px] font-semibold transition-colors'

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right. Pass `tab` for the
 * sign up / sign in screens to get the tabbed card; other screens get a plain form.
 */
export function AuthShell({ children, tab, onTab }: { children: ReactNode; tab?: 'signup' | 'signin'; onTab?: (t: 'signup' | 'signin') => void }) {
  return (
    <div className="grid min-h-screen bg-background lg:h-screen lg:grid-cols-[43%_minmax(0,1fr)] lg:overflow-hidden">
      <aside className="relative hidden min-h-0 flex-col overflow-hidden bg-[#1A0E33] px-14 py-8 text-white lg:flex" style={{ backgroundImage: 'linear-gradient(160deg, #2E1760 0%, #1A0E33 55%, #120A26 100%)' }}>
        <div aria-hidden="true" className="absolute -right-24 -top-28 h-[300px] w-[300px] rounded-full bg-white/[0.04]" />
        <div aria-hidden="true" className="absolute -bottom-44 -right-44 h-[320px] w-[320px] rounded-full bg-[#E5484D]/[0.14]" />

        <Link href="/" className="relative flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-10 w-10 rounded-[10px]" />
          <span className="text-2xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="relative mt-[3vh]">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
            <Zap className="h-4 w-4 fill-[#FE4548] text-[#FE4548]" aria-hidden="true" />CRM for Indian Businesses
          </p>
          <h2 className="mt-[2vh] text-[clamp(32px,min(3.8vw,5.8vh),56px)] font-semibold leading-[1.08] tracking-[-0.02em]">
            From first lead<br />to <span className="relative inline-block text-[#FE4548]">
              closed sale.
              <svg aria-hidden="true" viewBox="0 0 300 14" className="absolute -bottom-3 left-[30%] w-[70%]" fill="none" stroke="#FE4548" strokeWidth="3" strokeLinecap="round">
                <path d="M2 10 C 40 4, 70 12, 110 6 S 190 3, 230 8 S 280 5, 298 4" />
              </svg>
            </span>
          </h2>
          <p className="mt-[2vh] max-w-[420px] text-base leading-relaxed text-[#C9C3DA]">
            Capture leads, follow up faster, automate communication and grow your business.
          </p>
        </div>

        <div className="relative my-[1vh] min-h-0 flex-1"><DashboardPreview /></div>

        <div className="relative flex items-center gap-5">
          {FEATURES.map(({ icon: Icon, text }) => (
            <div key={text[0]} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <p className="whitespace-nowrap text-[13px] leading-tight text-[#E4E0F0]">{text[0]}<br />{text[1]}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-[2.5vh] flex gap-2" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FE4548]" /><span className="h-2.5 w-2.5 rounded-full bg-white/25" /><span className="h-2.5 w-2.5 rounded-full bg-white/25" />
        </div>
      </aside>

      <main className="relative flex min-h-0 flex-col overflow-hidden bg-card px-5 py-5 sm:px-12 lg:bg-transparent">
        <div aria-hidden="true" className="absolute -right-28 -top-24 hidden lg:block h-[300px] w-[300px] rounded-full bg-[#FE4548]/[0.035]" />
        <div aria-hidden="true" className="absolute -bottom-40 -right-28 hidden lg:block h-[340px] w-[340px] rounded-full bg-[#FE4548]/[0.04]" />

        <Link href="/" className="relative mb-7 flex w-fit items-center gap-2.5 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Lead<span className="text-brand">Bajaar</span></span>
        </Link>

        <div className="relative flex min-h-0 flex-1 flex-col items-center lg:justify-center">
          {tab ? (
            <FitToScreen><div className="mx-auto w-full max-w-[620px]">
              <div className="mb-5 text-left lg:mb-6 lg:text-center">
                <h1 className="text-[26px] font-bold leading-tight lg:text-[clamp(28px,3vw,40px)] tracking-[-0.02em] text-foreground">
                  Get started with Lead<span className="text-[#E5484D]">Bajaar</span>
                </h1>
                <p className="mt-1.5 text-[15px] text-text-secondary lg:mt-2 lg:text-base">Create your account or sign in to continue to your workspace.</p>
              </div>
              <div className="lg:overflow-hidden lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:shadow-[0_20px_50px_-20px_rgba(28,24,48,0.18)]">
                <div role="tablist" aria-label="Account" className="flex border-b border-border lg:px-4 lg:pt-1">
                  {([['signup', 'Sign up', UserPlus], ['signin', 'Sign in', LogIn]] as const).map(([id, label, Icon]) => (
                    <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onTab?.(id)}
                      className={cn(TAB, tab === id ? 'text-[#E5484D]' : 'text-text-secondary hover:text-foreground')}>
                      <Icon className="h-5 w-5" aria-hidden="true" />{label}
                      {tab === id && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-[#E5484D]" />}
                    </button>
                  ))}
                </div>
                <div className="pb-6 pt-6 lg:px-8 lg:py-6">{children}</div>
              </div>
            </div></FitToScreen>
          ) : (
            <div className="w-full max-w-[380px] max-lg:max-w-none">{children}</div>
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
