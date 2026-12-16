import { companyApi } from '@/lib/api'

export type OnboardingProfile = {
  name?: string; jobTitle?: string; position?: string
  business?: string; industry?: string; website?: string; teamSize?: string
  sources?: string[]; volume?: string
  tools?: string[]; challenges?: string[]
  goal?: string; heard?: string
  completed_at?: string
}

export type Recommendation = { id: string; title: string; text: string; href: string; cta: string }

const LOCAL_KEY = 'lb_onboarding'

export function readLocalProfile(): OnboardingProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as OnboardingProfile) : null
  } catch {
    return null
  }
}

let memo: { token: string | null; at: number; value: Promise<OnboardingProfile | null> } | null = null

/** Saved answers: the company setting first (works across devices), this browser's copy as a fallback.
 *  The result is reused for a minute so moving between pages does not ask the server again. */
export function loadProfile(): Promise<OnboardingProfile | null> {
  const token = localStorage.getItem('token')
  if (memo && memo.token === token && Date.now() - memo.at < 60_000) return memo.value
  const value = (async () => {
    try {
      const settings = await companyApi.getSettings()
      if (settings?.onboarding_profile) return settings.onboarding_profile as OnboardingProfile
    } catch { /* fall back to local copy */ }
    return readLocalProfile()
  })()
  memo = { token, at: Date.now(), value }
  return value
}

const GOAL: Record<string, Recommendation> = {
  whatsapp: { id: 'goal-whatsapp', title: 'Connect your WhatsApp', text: 'Reply to every lead from one inbox.', href: '/integrations/whatsapp', cta: 'Connect' },
  import: { id: 'goal-import', title: 'Import your existing leads', text: 'Bring in a spreadsheet so nothing is lost.', href: '/leads', cta: 'Import leads' },
  ads: { id: 'goal-ads', title: 'Capture leads from your ads', text: 'Connect Facebook lead forms or build a web form.', href: '/integrations/facebook-lead-forms', cta: 'Connect ads' },
  meetings: { id: 'goal-meetings', title: 'Share a booking link', text: 'Let leads pick a time without back and forth.', href: '/meetings', cta: 'Set up meetings' },
  automate: { id: 'goal-automate', title: 'Build your first follow-up', text: 'Send the right message at the right time.', href: '/automations', cta: 'Open automations' },
}

const CHALLENGE: Record<string, Recommendation> = {
  'Leads go cold': { id: 'ch-cold', title: 'Follow up automatically', text: 'A workflow can message leads who go quiet.', href: '/automations', cta: 'Open automations' },
  'No clear follow-up': { id: 'ch-followup', title: 'Follow up automatically', text: 'A workflow can message leads who go quiet.', href: '/automations', cta: 'Open automations' },
  'Slow replies': { id: 'ch-slow', title: 'Answer from one inbox', text: 'See every WhatsApp chat and reply fast.', href: '/evolution/inbox', cta: 'Open inbox' },
  'Scattered data': { id: 'ch-data', title: 'Put every lead in one place', text: 'Import your sheet or add leads by hand.', href: '/leads', cta: 'Open leads' },
  'Hard to track my team': { id: 'ch-team', title: 'Invite your team', text: 'Assign leads and see who is doing what.', href: '/team', cta: 'Invite team' },
  'Wasted ad spend': { id: 'ch-ads', title: 'Track what your ads bring in', text: 'Send real sales back to Meta with Pixel and CAPI.', href: '/integrations/meta-capi', cta: 'Set up tracking' },
}

const SOURCE: Record<string, Recommendation> = {
  'Facebook / Instagram ads': GOAL.ads,
  'Website forms': { id: 'src-forms', title: 'Build a lead form', text: 'Collect leads from your website straight into the CRM.', href: '/lb-forms', cta: 'Build a form' },
  WhatsApp: GOAL.whatsapp,
}

/** Up to three next steps drawn from the answers, goal first, no repeats. */
export function recommend(p: OnboardingProfile | null, max = 3): Recommendation[] {
  if (!p) return []
  const out: Recommendation[] = []
  const add = (r?: Recommendation) => {
    if (r && !out.some((o) => o.href === r.href && o.title === r.title)) out.push(r)
  }
  add(p.goal ? GOAL[p.goal] : undefined)
  ;(p.challenges ?? []).forEach((c) => add(CHALLENGE[c]))
  ;(p.sources ?? []).forEach((s) => add(SOURCE[s]))
  if ((p.tools ?? []).includes('Excel / Google Sheets')) add(GOAL.import)
  return out.slice(0, max)
}
