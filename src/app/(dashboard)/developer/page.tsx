"use client"

import React from 'react'
import {
    Code2,
    Settings,
    Database,
    Target,
    BarChart3,
    Zap,
    ShieldCheck,
    ArrowRight,
    ExternalLink,
    BookOpen,
    Terminal,
    Server,
    Mail
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RoleGuard } from '@/components/RoleGuard'

const features = [
    {
        title: 'Asset & Account Management',
        description: 'Manage Business Managers, Ad Accounts, and Pages. Use the Business Asset API for deep hierarchy control.',
        icon: Database,
        href: '/developer/assets',
        color: 'emerald',
        badge: '100% Complete'
    },
    {
        title: 'Lead Capture & Retrieval',
        description: 'Configure webhooks, retrieve leads via Graph API, and manage LeadGen forms with active/archived status.',
        icon: Settings,
        href: '/developer/leads',
        color: 'blue',
        badge: 'v25.0 API'
    },
    {
        title: 'Pixel & CAPI Tracking',
        description: 'Hybrid tracking bridge (Browser + Server). Track offline conversions (Won/Closed) and monitor health.',
        icon: Target,
        href: '/developer/pixel-capi',
        color: 'violet',
        badge: 'Production Ready'
    },
    {
        title: 'Advanced Ad Ops',
        description: 'Duplicate campaigns, manage creatives library, and monitor delivery estimates for optimized reach.',
        icon: Zap,
        href: '/developer/ads',
        color: 'orange',
        badge: 'New'
    },
    {
        title: 'Audience Intelligence',
        description: 'Create Custom and Lookalike audiences for retargeting. Sync CRM leads back to Meta securely.',
        icon: BarChart3,
        href: '/developer/audiences',
        color: 'indigo',
        badge: 'High Priority'
    },
    {
        title: 'Security & Compliance',
        description: 'OAuth 2.0 flow, token lifecycle management, and GDPR-compliant SHA-256 PII hashing.',
        icon: ShieldCheck,
        href: '/developer/security',
        color: 'rose',
        badge: 'Certified'
    },
    {
        title: 'Email & Marketing Automation',
        description: 'Design multi-step omnichannel drip sequences. Track CAPI attribution and manage global SES delivery infrastructure.',
        icon: Mail,
        href: '/developer/automations-guide',
        color: 'blue',
        badge: 'New & Live'
    }
].filter(f => {
    if (f.href === '/developer/pixel-capi' && process.env.NEXT_PUBLIC_FEATURE_PIXELS !== 'true') return false;
    if (f.href === '/developer/ads' && process.env.NEXT_PUBLIC_FEATURE_ADS !== 'true') return false;
    return true;
})

export default function DeveloperHubPage() {
    return (
        <RoleGuard allowedFeatures={['developer_tools']}>
            <div className="h-full overflow-y-auto p-6 lg:p-10 space-y-12 bg-muted selection:bg-brand-soft ">
                {/* Hero Header */}
                <div className="relative overflow-hidden rounded-2xl bg-primary p-8 lg:p-16 border border-primary shadow-2xl shadow-primary/20 dark:">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-card rounded-full blur-[100px] -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-card rounded-full blur-[100px] -ml-32 -mb-32" />

                    <div className="relative z-10 max-w-3xl space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-white/20 text-white/80 text-xs font-bold uppercase tracking-widest">
                            <Terminal className="w-3 h-3" />
                            Developer Console v1.0
                        </div>
                        <h1 className="text-4xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
                            Scale your <span className="text-white/80 ring-1 ring-white/20 px-4 rounded-2xl bg-card">Meta Architecture</span>
                        </h1>
                        <p className="text-lg text-white/80 leading-relaxed font-medium">
                            LeadBajaar's Developer Hub is your command center for Meta API integrations. Access deep asset management, hybrid conversion tracking, and automated ad operations in one place.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Link href="/developer/getting-started" className="px-6 py-3 rounded-2xl bg-card text-primary hover:bg-brand-hover font-bold transition-all shadow-xl shadow-black/10 flex items-center gap-2 group">
                                Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link href="/developer/report" className="px-6 py-3 rounded-2xl bg-brand-soft hover:bg-brand-hover border border-white/10 text-white font-bold transition-all flex items-center gap-2">
                                Implementation Report <ExternalLink className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Feature Grid */}
                <div className="space-y-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-3">
                            <BookOpen className="w-6 h-6 text-primary" />
                            Integration Modules
                        </h2>
                        <Badge variant="outline" className="border-brand-soft text-primary bg-brand-soft px-3 py-1 font-bold">18/18 API Slots Active</Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, idx) => (
                            <Link key={idx} href={feature.href}>
                                <Card className="group relative h-full bg-card border-border hover:border-brand-soft dark:hover:border-primary hover:shadow-xl hover:dark:hover:transition-all duration-300 overflow-hidden cursor-pointer shadow-sm">
                                    {/* Hover Glow */}
                                    <div className="absolute inset-0 bg-brand to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <CardHeader className="relative z-10 pb-2">
                                        <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-sm ${feature.color === 'emerald' ? 'bg-success-bg text-success ' :
                                            feature.color === 'blue' ? 'bg-info-bg text-primary ' :
                                                feature.color === 'violet' ? 'bg-purple-bg text-purple ' :
                                                    feature.color === 'orange' ? 'bg-warning-bg text-warning ' :
                                                        feature.color === 'indigo' ? 'bg-brand-soft text-primary ' :
 'bg-destructive-bg text-destructive '
                                            }`}>
                                            <feature.icon className="w-6 h-6" />
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <CardTitle className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                                                {feature.title}
                                            </CardTitle>
                                            <Badge className="bg-muted text-text-secondary border-none text-[10px] uppercase font-bold px-2 py-0">
                                                {feature.badge}
                                            </Badge>
                                        </div>
                                        <CardDescription className="text-text-secondary pt-2 leading-relaxed font-medium">
                                            {feature.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="relative z-10 pt-4 flex items-center justify-between border-t border-border mt-4">
                                        <span className="text-xs font-bold text-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                            Configure Module <ArrowRight className="w-3 h-3" />
                                        </span>
                                        <div className="h-1.5 w-12 bg-muted rounded-full overflow-hidden group-hover:w-20 transition-all">
                                            <div className="h-full w-2/3 bg-brand-soft" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Quick Notes / Developer Tips */}
                <div className="rounded-2xl bg-card border border-border p-8 space-y-6 shadow-sm">
                    <h3 className="text-xl font-bold text-foreground flex items-center gap-3">
                        <Server className="w-5 h-5 text-success" />
                        Technical Implementation Notes
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-text-tertiary uppercase tracking-widest">Authentication & Tokens</h4>
                            <div className="space-y-4">
                                <div className="flex gap-4 p-4 rounded-2xl bg-muted border border-border group hover:border-brand-soft transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        <strong className="text-foreground ">Long-Lived Tokens:</strong> All integrations automatically upgrade short-lived tokens to 60-day long-lived tokens via the oauth endpoints.
                                    </p>
                                </div>
                                <div className="flex gap-4 p-4 rounded-2xl bg-muted border border-border group hover:border-brand-soft transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        <strong className="text-foreground ">Token Refresh:</strong> Use the "Refresh Token" button if you encounter Error 190 (Token Expired) or permission changes.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-text-tertiary uppercase tracking-widest">Permissions & Access</h4>
                            <div className="space-y-4">
                                <div className="flex gap-4 p-4 rounded-2xl bg-muted border border-border group hover:border-warning-border transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-warning mt-1.5 shrink-0" />
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        <strong className="text-foreground ">Admin Role Required:</strong> Pixel creation and Business Asset management require Ad Account Admin access.
                                    </p>
                                </div>
                                <div className="flex gap-4 p-4 rounded-2xl bg-muted border border-border group hover:border-success-border transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        <strong className="text-foreground ">App Review:</strong> Ensure your Meta App has <code>leads_retrieval</code> and <code>ads_management</code> approved for Live mode.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
