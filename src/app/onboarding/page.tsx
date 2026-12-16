'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, Briefcase, Building2, CalendarCheck2, Check, Globe, Loader2, Megaphone,
  MessageCircle, Upload, User, Workflow,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { getSession } from '@/lib/auth'
import { me, companyApi } from '@/lib/api'
import { BrandBackdrop } from '@/components/auth/AuthShell'

/* ── Question data ─────────────────────────────────────────── */

const POSITIONS = ['Founder / Owner', 'Sales manager', 'Marketing manager', 'Sales executive', 'Operations', 'Agency owner', 'Other']
const INDUSTRIES = ['Real estate', 'Education', 'Healthcare', 'Finance & insurance', 'Travel', 'E-commerce', 'Agency / services', 'Automotive', 'Other']
const TEAM_SIZES = ['Just me', '2 – 5', '6 – 20', '21 – 50', '50+']
const SOURCES = ['WhatsApp', 'Facebook / Instagram ads', 'Google ads', 'Website forms', 'Calls & walk-ins', 'Referrals', 'Lead portals', 'Other']
const VOLUMES = ['Under 50', '50 – 200', '200 – 1,000', '1,000+']
const TOOLS = ['Excel / Google Sheets', 'Another CRM', 'WhatsApp Business app', 'Pen and paper', 'Nothing yet']
const CHALLENGES = ['Leads go cold', 'Slow replies', 'No clear follow-up', 'Scattered data', 'Hard to track my team', 'Wasted ad spend']
const HEARD = ['Google search', 'Social media', 'Friend or colleague', 'YouTube', 'Event', 'Other']

const GOALS = [
  { id: 'whatsapp', icon: MessageCircle, title: 'Chat with leads on WhatsApp', text: 'Connect your number and reply from one inbox.', href: '/integrations' },
  { id: 'import', icon: Upload, title: 'Bring in my existing leads', text: 'Import a spreadsheet or add leads by hand.', href: '/leads' },
  { id: 'ads', icon: Megaphone, title: 'Capture leads from ads and forms', text: 'Connect Facebook lead ads or build a form.', href: '/integrations' },
  { id: 'meetings', icon: CalendarCheck2, title: 'Book meetings automatically', text: 'Share a booking link and let leads pick a time.', href: '/meetings' },
  { id: 'automate', icon: Workflow, title: 'Automate follow-ups', text: 'Send the right message at the right time.', href: '/automations' },
] as const

type Answers = {
  name: string; jobTitle: string; position: string; phone: string
  business: string; industry: string; website: string; teamSize: string
  sources: string[]; volume: string
  tools: string[]; challenges: string[]
  goal: string; heard: string
}

const EMPTY: Answers = {
  name: '', jobTitle: '', position: '', phone: '', business: '', industry: '', website: '', teamSize: '',
  sources: [], volume: '', tools: [], challenges: [], goal: '', heard: '',
}

/* ── Small building blocks ─────────────────────────────────── */

function Chip({ on, onClick, children, multi }: { on: boolean; onClick: () => void; children: ReactNode; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={on}
      onClick={onClick}
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]',
        on ? 'border-[#D42A2F] bg-[#FFF1F1] text-[#B01F28] dark:border-[#FE4548] dark:bg-[#D42A2F]/15 dark:text-[#FE4548]'
           : 'border-border bg-card text-foreground hover:border-[var(--crm-border-hover)]'
      )}
    >
      {on && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
      {children}
    </button>
  )
}

// Single groups pass a string, multi groups a string[]; call sites narrow it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyChange = (v: any) => void

function ChipGroup({ label, options, value, onChange, multi }: {
  label: string; options: readonly string[]; value: string | string[]; onChange: AnyChange; multi?: boolean
}) {
  const isOn = (o: string) => (multi ? (value as string[]).includes(o) : value === o)
  const toggle = (o: string) =>
    multi ? onChange(isOn(o) ? (value as string[]).filter((x) => x !== o) : [...(value as string[]), o]) : onChange(o)
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-foreground">{label}{multi && <span className="ml-2 text-xs font-normal text-text-tertiary">Pick all that apply</span>}</legend>
      <div role={multi ? 'group' : 'radiogroup'} aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o} on={isOn(o)} multi={multi} onClick={() => toggle(o)}>{o}</Chip>)}
      </div>
    </fieldset>
  )
}

function Field({ id, label, icon: Icon, optional, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; icon: React.ElementType; optional?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium">{label}{optional && <span className="ml-2 text-xs font-normal text-text-tertiary">Optional</span>}</Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
        <Input id={id} className="h-11 rounded-md bg-card pl-10 text-base sm:text-sm" {...rest} />
      </div>
    </div>
  )
}

/* ── Steps ─────────────────────────────────────────────────── */

type StepDef = { id: string; rail: string; title: string; sub: string; valid: (a: Answers) => boolean }

const STEPS: StepDef[] = [
  { id: 'you', rail: 'About you', title: 'First, tell us about you', sub: 'So we can greet you properly and tune LeadBajaar to your role.', valid: (a) => !!a.name.trim() && !!a.jobTitle.trim() && !!a.position },
  { id: 'biz', rail: 'Your business', title: 'Tell us about your business', sub: 'We use this to recommend what to set up next.', valid: (a) => !!a.business.trim() && !!a.industry && !!a.teamSize },
  { id: 'leads', rail: 'Your leads', title: 'Where do your leads come from?', sub: 'We will point you to the right integrations first.', valid: (a) => a.sources.length > 0 && !!a.volume },
  { id: 'tools', rail: 'Your process', title: 'How do you handle leads today?', sub: 'Knowing what hurts helps us show you the right features.', valid: (a) => a.tools.length > 0 && a.challenges.length > 0 },
  { id: 'goal', rail: 'Your first goal', title: 'What should we set up first?', sub: 'Pick one. We will take you straight there when you are done.', valid: (a) => !!a.goal && !!a.heard },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)            // 0 = welcome, 1..5 = questions, 6 = building, 7 = ready
  const [a, setA] = useState<Answers>(EMPTY)
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const [build, setBuild] = useState(0)

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    getSession().then(async (s) => {
      if (!s) return router.replace('/signin')
      try {
        const u = (await me()) as { name?: string; phone?: string }
        setA((p) => ({ ...p, name: p.name || u?.name || '', phone: p.phone || u?.phone || '', business: p.business || '' }))
      } catch { /* prefill is optional */ }
    })
  }, [router])

  const firstName = a.name.trim().split(' ')[0] || 'there'
  const goal = GOALS.find((g) => g.id === a.goal)
  const qIndex = step - 1
  const def = STEPS[qIndex]
  const canNext = def ? def.valid(a) : true

  const go = (n: number) => { setDir(n > step ? 'fwd' : 'back'); setStep(n) }
  const next = () => { if (canNext) go(step + 1) }

  // Building animation, then persist the answers.
  const BUILD_STEPS = useMemo(() => [
    'Creating your workspace',
    'Preparing your recommendations',
    `Getting ${a.business || 'your workspace'} ready`,
    'Preparing your dashboard',
  ], [a.business])

  useEffect(() => {
    if (step !== 6) return
    setBuild(0)
    const payload = { ...a, completed_at: new Date().toISOString() }
    try { localStorage.setItem('lb_onboarding', JSON.stringify(payload)) } catch {}
    companyApi.updateSettings({ onboarding_profile: payload } as Record<string, unknown>).catch(() => {})
    const t = setInterval(() => setBuild((b) => b + 1), 850)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  useEffect(() => {
    if (step === 6 && build > BUILD_STEPS.length) { const t = setTimeout(() => go(7), 500); return () => clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [build, step])

  const finish = (href: string) => router.push(href)
  const skip = () => { try { localStorage.setItem('lb_onboarding_skipped', '1') } catch {}; router.push('/dashboard') }

  const anim = cn('animate-in fade-in duration-300 motion-reduce:animate-none', dir === 'fwd' ? 'slide-in-from-right-6' : 'slide-in-from-left-6')

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* Progress rail */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-shell-bg p-10 text-white lg:flex" style={{ backgroundImage: 'var(--crm-shell-gradient)' }}>
        <BrandBackdrop />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-sm.png" alt="" className="h-9 w-9 rounded-lg" />
            <span className="text-xl font-semibold tracking-tight">Lead<span className="text-[#FE4548]">Bajaar</span></span>
          </div>
          {step >= 1 && step <= 5 && (
            <div className="mt-10">
              <div className="flex items-center justify-between text-xs font-medium text-[#C9C6D6]">
                <span>Setup progress</span><span className="tabular-nums text-white">{Math.round(((step - 1) / STEPS.length) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-[#FF6B6E] to-[#FE4548] transition-all duration-500" style={{ width: `${((step - 1) / STEPS.length) * 100}%` }} />
              </div>
            </div>
          )}
          <ol className="mt-10 flex flex-col" aria-label="Setup progress">
            {STEPS.map((s, i) => {
              const done = step > i + 1
              const current = step === i + 1
              return (
                <li key={s.id} className="relative flex gap-4 pb-8 last:pb-0" aria-current={current ? 'step' : undefined}>
                  {i < STEPS.length - 1 && <span className={cn('absolute left-[13px] top-8 h-[calc(100%-2rem)] w-px', done ? 'bg-[#FE4548]' : 'bg-[#2E2948]')} aria-hidden="true" />}
                  <span className={cn('z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                    done ? 'border-[#FE4548] bg-[#FE4548] text-white' : current ? 'border-[#FE4548] text-white ring-4 ring-[#FE4548]/25' : 'border-[#2E2948] text-[#C9C6D6]/60')}>
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={cn('pt-0.5 text-sm font-medium transition-colors', current ? 'text-white' : done ? 'text-[#C9C6D6]' : 'text-[#C9C6D6]/80')}>{s.rail}</span>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="relative z-10 border-l-2 border-[#FE4548] pl-4"><p className="text-sm font-medium text-white">From first lead to closed sale.</p><p className="mt-1 text-xs text-[#C9C6D6]/80">About 2 minutes. Your answers stay private to your workspace.</p></div>
      </aside>

      <div className="flex min-h-screen flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-5 sm:px-12">
          <div className="lg:hidden">
            {step >= 1 && step <= 5
              ? <span className="text-xs font-medium text-text-secondary">Step {step} of {STEPS.length}</span>
              : <span className="text-lg font-semibold tracking-tight">Lead<span className="text-brand">Bajaar</span></span>}
          </div>
          <span className="hidden lg:block" />
          {step < 6 && (
            <button onClick={skip} className="text-sm text-text-secondary underline-offset-4 hover:text-foreground hover:underline">Skip for now</button>
          )}
        </header>
        {step >= 1 && step <= 5 && (
          <div className="mx-6 h-1 overflow-hidden rounded-full bg-border sm:mx-12 lg:hidden" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step}>
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
        )}

        <main className="flex flex-1 items-center justify-center px-6 pb-12 pt-6 sm:px-12">
          <div key={step} className={cn('w-full max-w-xl', step >= 1 && step <= 5 && 'rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(20,16,40,0.04),0_12px_32px_-12px_rgba(20,16,40,0.12)] sm:p-9', anim)}>
            {/* Welcome */}
            {step === 0 && (
              <section className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <div className="relative mx-auto h-20 w-20"><span aria-hidden="true" className="absolute -inset-6 rounded-full bg-[#FE4548]/15 blur-2xl" /><img src="/logo-sm.png" alt="LeadBajaar" className="relative h-20 w-20 rounded-[22px] shadow-card" /></div>
                <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome to LeadBajaar</h1>
                <p className="mx-auto mt-3 max-w-md text-base text-text-secondary">
                  Answer a few quick questions and we will set up your workspace around the way you sell.
                </p>
                <ul className="mx-auto mt-8 flex max-w-xs flex-col gap-3 text-left text-sm text-text-secondary">
                  {['5 short steps, about 2 minutes', 'Recommendations based on your answers', 'Straight to your first task after'].map((t) => (
                    <li key={t} className="flex items-center gap-3"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand"><Check className="h-3 w-3" strokeWidth={3} /></span>{t}</li>
                  ))}
                </ul>
                <Button size="lg" className="mt-10 h-12 gap-2 px-8 font-semibold" onClick={() => go(1)} autoFocus>Get started <ArrowRight className="h-4 w-4" /></Button>
              </section>
            )}

            {/* Questions */}
            {def && (
              <section onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); next() } }}>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">Step {step} of {STEPS.length}</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{step === 1 && a.name ? `Nice to meet you, ${firstName}` : def.title}</h1>
                <p className="mt-2 text-sm text-text-secondary">{def.sub}</p>

                <div className="mt-8 space-y-6">
                  {def.id === 'you' && (<>
                    <Field id="name" label="Your full name" icon={User} value={a.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                    <Field id="job" label="Job title" icon={Briefcase} placeholder="e.g. Head of Sales" value={a.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} />
                    <ChipGroup label="Which best describes your role?" options={POSITIONS} value={a.position} onChange={(v) => set('position', v)} />
                  </>)}

                  {def.id === 'biz' && (<>
                    <Field id="biz" label="Business name" icon={Building2} value={a.business} onChange={(e) => set('business', e.target.value)} autoComplete="organization" />
                    <Field id="web" label="Website" icon={Globe} optional placeholder="yourcompany.com" value={a.website} onChange={(e) => set('website', e.target.value)} />
                    <ChipGroup label="Industry" options={INDUSTRIES} value={a.industry} onChange={(v) => set('industry', v)} />
                    <ChipGroup label="How many people will use LeadBajaar?" options={TEAM_SIZES} value={a.teamSize} onChange={(v) => set('teamSize', v)} />
                  </>)}

                  {def.id === 'leads' && (<>
                    <ChipGroup multi label="Where do your leads come from?" options={SOURCES} value={a.sources} onChange={(v) => set('sources', v)} />
                    <ChipGroup label="How many leads do you get each month?" options={VOLUMES} value={a.volume} onChange={(v) => set('volume', v)} />
                  </>)}

                  {def.id === 'tools' && (<>
                    <ChipGroup multi label="What do you use to manage leads today?" options={TOOLS} value={a.tools} onChange={(v) => set('tools', v)} />
                    <ChipGroup multi label="What is hardest right now?" options={CHALLENGES} value={a.challenges} onChange={(v) => set('challenges', v)} />
                  </>)}

                  {def.id === 'goal' && (<>
                    <div role="radiogroup" aria-label="First goal" className="grid gap-3 sm:grid-cols-2">
                      {GOALS.map(({ id, icon: Icon, title, text }) => {
                        const on = a.goal === id
                        return (
                          <button key={id} type="button" role="radio" aria-checked={on} onClick={() => set('goal', id)}
                            className={cn('relative flex flex-col items-start gap-3 rounded-[10px] border bg-card p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]',
                              on ? 'border-primary bg-brand-soft ring-1 ring-primary' : 'border-border hover:border-[var(--crm-border-hover)]')}>
                            <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg transition-colors', on ? 'bg-primary text-white' : 'bg-muted text-foreground')}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                            <span><span className="block text-sm font-semibold">{title}</span><span className="mt-0.5 block text-xs text-text-secondary">{text}</span></span>
                            {on && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>}
                          </button>
                        )
                      })}
                    </div>
                    <ChipGroup label="How did you hear about us?" options={HEARD} value={a.heard} onChange={(v) => set('heard', v)} />
                  </>)}
                </div>

                <div className="mt-10 flex items-center justify-between">
                  <Button variant="ghost" onClick={() => go(step - 1)} className="gap-1.5"><ArrowLeft className="h-4 w-4" /> Back</Button>
                  <Button size="lg" className="h-11 gap-2 px-6 font-semibold" disabled={!canNext} onClick={next}>
                    {step === STEPS.length ? 'Build my workspace' : 'Continue'} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </section>
            )}

            {/* Building */}
            {step === 6 && (
              <section className="text-center" aria-live="polite">
                <div className="relative mx-auto h-16 w-16">
                  <span className="absolute -inset-2 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-sm.png" alt="" className="h-16 w-16 rounded-2xl" />
                </div>
                <h1 className="mt-6 text-2xl font-semibold tracking-tight">Setting things up for you</h1>
                <ul className="mx-auto mt-8 flex max-w-sm flex-col gap-4 text-left">
                  {BUILD_STEPS.map((t, i) => {
                    const done = build > i
                    const active = build === i
                    return (
                      <li key={t} className={cn('flex items-center gap-3 text-sm transition-opacity duration-300', done || active ? 'opacity-100' : 'opacity-40')}>
                        <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors', done ? 'border-success bg-success text-white' : 'border-border')}>
                          {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : active ? <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> : null}
                        </span>
                        <span className={done ? 'text-foreground' : 'text-text-secondary'}>{t}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {/* Ready */}
            {step === 7 && (
              <section className="text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-bg text-success"><Check className="h-8 w-8" strokeWidth={2.5} /></span>
                <h1 className="mt-6 text-3xl font-semibold tracking-tight">You are all set, {firstName}</h1>
                <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
                  {a.business ? `${a.business} is ready.` : 'Your workspace is ready.'} Your dashboard keeps a short setup checklist so you can pick this up any time.
                </p>
                {goal && (
                  <div className="mx-auto mt-8 flex max-w-md items-center gap-4 rounded-[10px] border border-border bg-card p-4 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted"><goal.icon className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wider text-text-tertiary">Your first step</span><span className="block text-sm font-semibold">{goal.title}</span></span>
                  </div>
                )}
                <div className="mt-8 flex flex-col-reverse justify-center gap-3 sm:flex-row">
                  <Button variant="outline" size="lg" className="h-11" onClick={() => finish('/dashboard')}>Go to dashboard</Button>
                  {goal && <Button size="lg" className="h-11 gap-2 px-6 font-semibold" onClick={() => finish(goal.href)}>Start now <ArrowRight className="h-4 w-4" /></Button>}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
