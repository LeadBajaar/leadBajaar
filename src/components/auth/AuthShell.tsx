import type { ReactNode } from 'react'
import Link from 'next/link'
import { Bell, Check, MessageCircle, Sparkles } from 'lucide-react'

const POINTS = [
  'Every WhatsApp chat in one shared inbox',
  'A pipeline that updates itself',
  'Follow-ups that run on their own',
  'Meetings booked without back and forth',
]

/** Soft brand glows and a faint grid behind the left panel. */
export function BrandBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#FE4548]/20 blur-[110px]" />
      <div className="absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full bg-[#7C5CFF]/25 blur-[120px]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%)',
        }}
      />
    </div>
  )
}

/** A small, illustrative picture of the product: a new lead, the pipeline and an automatic follow-up. */
function ProductPreview() {
  const stages = ['Lead', 'Qualified', 'Meeting', 'Won']
  return (
    <div className="relative mt-12 max-w-[470px]" aria-hidden="true">
      <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 pb-5 shadow-2xl shadow-black/30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]"><MessageCircle className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Priya Sharma</p>
            <p className="truncate text-xs text-[#C9C6D6]">“Hi, can I get the price for the 3 BHK?”</p>
          </div>
          <span className="rounded-full bg-[#FE4548]/20 px-2 py-0.5 text-[10px] font-semibold text-[#FF8A8C]">New lead</span>
        </div>

        <div className="mt-4 flex items-center">
          {stages.map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${i < 2 ? 'bg-[#FE4548] text-white' : 'border border-white/20 text-[#C9C6D6]'}`}>
                  {i < 1 ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                </span>
                <span className={`text-[10px] ${i < 2 ? 'font-semibold text-white' : 'text-[#C9C6D6]/70'}`}>{s}</span>
              </div>
              {i < stages.length - 1 && <span className={`mx-1 mb-4 h-px flex-1 ${i < 1 ? 'bg-[#FE4548]' : 'bg-white/15'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="absolute -bottom-11 -right-6 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#241F3D]/95 px-3.5 py-2.5 shadow-xl shadow-black/30">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FE4548]/15 text-[#FE4548]"><Sparkles className="h-4 w-4" /></span>
        <div>
          <p className="text-xs font-semibold">Follow-up sent automatically</p>
          <p className="text-[10px] text-[#C9C6D6]">Meeting link shared · 2 min ago</p>
        </div>
      </div>
      <div className="absolute -left-4 -top-4 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#241F3D]/95 px-3 py-1.5 text-[11px] font-medium shadow-lg shadow-black/30">
        <Bell className="h-3 w-3 text-[#FE4548]" />Assigned to Rohit
      </div>
    </div>
  )
}

/**
 * Two-panel layout shared by sign in, sign up and password screens.
 * Brand panel (desktop only) on the left, the form on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-shell-bg p-12 text-white lg:flex" style={{ backgroundImage: 'var(--crm-shell-gradient)' }}>
        <BrandBackdrop />

        <Link href="/" className="relative z-10 flex w-fit items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-10 w-10 rounded-[10px]" />
          <span className="text-xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#E4E1F0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />CRM, WhatsApp and automation in one place
          </p>
          <h2 className="text-[38px] font-semibold leading-[1.12] tracking-tight">
            From first lead to <span className="whitespace-nowrap bg-gradient-to-r from-[#FF6B6E] to-[#FE4548] bg-clip-text text-transparent">closed sale.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#C9C6D6]">
            Marketing, automation and leads for businesses and agencies, all in one place.
          </p>

          <ProductPreview />

          <ul className="mt-20 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {POINTS.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-sm text-[#E4E1F0]">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FE4548]/20 text-[#FE4548]"><Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden="true" /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-[#C9C6D6]/70">© {new Date().getFullYear()} LeadBajaar</p>
      </aside>

      <main className="relative flex flex-col px-6 py-8 sm:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-[#FE4548]/[0.05] blur-3xl" />
        <Link href="/" className="relative mb-8 flex w-fit items-center gap-2.5 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sm.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Lead<span className="text-brand">Bajaar</span></span>
        </Link>
        <div className="relative flex flex-1 items-center justify-center">
          <div className="w-full max-w-[420px] rounded-2xl border border-border bg-card p-7 shadow-[0_1px_2px_rgba(20,16,40,0.04),0_12px_32px_-12px_rgba(20,16,40,0.12)] sm:p-9">{children}</div>
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-7">
      <h1 className="text-[26px] font-semibold tracking-tight text-foreground">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>}
    </div>
  )
}
