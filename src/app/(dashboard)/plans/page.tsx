"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Shield, ArrowRight, Zap, Sparkles, Building, Star } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

export default function PlansPage() {
  const router = useRouter()
  const { user } = useUser()
  const [isYearly, setIsYearly] = useState(false)

  const currentPlan = (user?.company?.plan || 'free').toLowerCase()

  const plans = [
    {
      name: 'Free',
      id: 'free',
      price: 0,
      description: 'Perfect for exploring CRM capabilities.',
      icon: Shield,
      features: [
 '100 leads per month limit',
 '1 Team member seat',
 'Basic lead list and details',
 'Standard Kanban pipeline view',
 'Email notifications'
      ],
      cta: 'Current Plan',
      popular: false,
      color: 'border-border text-foreground bg-card hover:bg-muted'
    },
    {
      name: 'Pro',
      id: 'pro',
      price: 1499,
      description: 'Ideal for small teams and active agents.',
      icon: Zap,
      features: [
 '5,000 leads per month limit',
 'Up to 5 Team member seats',
 'Full WhatsApp Cloud API access',
 'Live Chat interface integration',
 'Custom Webhooks for automation',
 'Priority email support'
      ],
      cta: 'Upgrade to Pro',
      popular: true,
      color: ' text-white hover:opacity-95 shadow-md '
    },
    {
      name: 'Enterprise',
      id: 'enterprise',
      price: 4999,
      description: 'Built for scaling sales operations.',
      icon: Star,
      features: [
 '50,000 leads per month limit',
 'Unlimited Team member seats',
 'Custom Lead Forms with builder',
 'Advanced Analytics and exports',
 'Multiple WhatsApp lines',
 'Dedicated account manager',
 '24/7 Priority support SLA'
      ],
      cta: 'Upgrade to Enterprise',
      popular: false,
      color: 'bg-shell-bg text-white hover:bg-shell-bg shadow-sm'
    },
    {
      name: 'Agency',
      id: 'agency',
      price: 9999,
      description: 'White-label solutions for resellers.',
      icon: Building,
      features: [
 'Unlimited leads per month',
 'Multi-tenant workspace setup',
 'Custom white-label branding',
 'Custom domains integration',
 'Full API access & developer hub',
 'Direct developer-to-developer support'
      ],
      cta: 'Upgrade to Agency',
      popular: false,
      color: 'bg-purple text-white hover:opacity-95 shadow-md '
    }
  ]

  const handleSelectPlan = (planId: string, price: number) => {
    if (planId === 'free') {
      router.push('/dashboard')
      return
    }
    // Calculate final price based on billing frequency
    const finalPrice = isYearly ? Math.round(price * 10) : price
    router.push(`/settings?tab=billing&amount=${finalPrice}`)
  }

  const faqs = [
    {
      q: 'How does payment work?',
      a: 'We support custom online payments through standard bank transfers and UPI. Once you enter the custom amount and execute the payment, the system processes it, and pending admin review, your upgrade is activated automatically.'
    },
    {
      q: 'Can I change my plan later?',
      a: 'Absolutely. You can change your plan amount or upgrade at any time directly through the Billing Settings page. Your limits will be automatically adjusted.'
    },
    {
      q: 'What is the "custom renewal" fee?',
      a: 'Administrators have the capability to set custom renewal or setup fees for specific companies. If a custom fee is configured, your checkout amount on the billing tab will reflect that rate.'
    }
  ]

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-muted px-6 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-tertiary">Plans &amp; pricing</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Pick the plan that fits how you sell</h1>
        <p className="mt-4 text-base text-text-secondary">
          Higher lead limits, live chat, automations and more. Change or cancel any time from Billing.
        </p>

        <div role="radiogroup" aria-label="Billing period" className="mx-auto mt-8 inline-flex rounded-full border border-border bg-card p-1">
          {[{ y: false, label: 'Monthly' }, { y: true, label: 'Yearly' }].map(({ y, label }) => (
            <button
              key={label}
              role="radio"
              aria-checked={isYearly === y}
              onClick={() => setIsYearly(y)}
              className={`flex h-9 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isYearly === y ? 'bg-[#1C1830] text-white dark:bg-[#A99CFF] dark:text-[#1C1830]' : 'text-text-secondary hover:text-foreground'
              }`}
            >
              {label}
              {y && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isYearly ? 'bg-white/15' : 'bg-success-bg text-success'}`}>Save 17%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mb-20 grid w-full max-w-7xl grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => {
          const isCurrent = currentPlan === p.id
          const Icon = p.icon
          const displayPrice = isYearly ? p.price * 10 : p.price
          const featured = p.popular

          return (
            <div
              key={p.id}
              className={`relative flex flex-col rounded-[14px] border p-7 transition-transform duration-200 motion-reduce:transition-none hover:-translate-y-0.5 ${
                featured ? 'border-[#1C1830] bg-[#1C1830] text-white' : 'border-border bg-card text-foreground'
              }`}
            >
              {featured && (
                <span className="absolute right-5 top-5 flex items-center gap-1 rounded-full bg-[#FE4548] px-2.5 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3 w-3" aria-hidden="true" /> Most popular
                </span>
              )}

              <span className={`mb-5 flex h-10 w-10 items-center justify-center rounded-lg ${featured ? 'bg-[#2E2948] text-[#FE4548]' : 'bg-muted text-text-secondary'}`}>
                <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <p className={`mt-1 min-h-[40px] text-sm ${featured ? 'text-[#C9C6D6]' : 'text-text-secondary'}`}>{p.description}</p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">{p.price === 0 ? 'Free' : `₹${displayPrice.toLocaleString('en-IN')}`}</span>
                {p.price > 0 && <span className={`text-sm ${featured ? 'text-[#C9C6D6]' : 'text-text-tertiary'}`}>/{isYearly ? 'year' : 'month'}</span>}
              </div>

              <button
                onClick={() => handleSelectPlan(p.id, p.price)}
                disabled={isCurrent || p.id === 'free'}
                className={`mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99CFF] focus-visible:ring-offset-2 disabled:cursor-default ${
                  isCurrent
                    ? 'border border-border bg-muted text-text-secondary'
                    : featured
                      ? 'bg-[#D42A2F] text-white hover:bg-[#B01F28]'
                      : 'border border-border bg-card text-foreground hover:bg-muted'
                }`}
              >
                {isCurrent ? 'Your current plan' : p.id === 'free' ? 'Free forever' : p.cta}
                {!isCurrent && p.id !== 'free' && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>

              <div className={`my-6 h-px ${featured ? 'bg-[#2E2948]' : 'bg-border'}`} />

              <ul className="flex flex-1 flex-col gap-3">
                {p.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3 text-sm">
                    <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${featured ? 'bg-[#2E2948] text-[#5CC98B]' : 'bg-success-bg text-success'}`}>
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span className={featured ? 'text-[#E8EBEF]' : 'text-text-secondary'}>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <div className="mx-auto w-full max-w-3xl">
        <h2 className="mb-6 text-center text-2xl font-semibold tracking-tight text-foreground">Questions about billing</h2>
        <div className="divide-y divide-border overflow-hidden rounded-[10px] border border-border bg-card">
          {faqs.map((faq) => (
            <details key={faq.q} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {faq.q}
                <span className="text-xl leading-none text-text-tertiary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}
