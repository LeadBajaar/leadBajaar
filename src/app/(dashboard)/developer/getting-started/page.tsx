"use client"

import React from 'react'
import {
    Compass,
    Terminal,
    Code2,
    Zap,
    ShieldCheck,
    ArrowLeft,
    Copy,
    CheckCircle2,
    AlertCircle,
    FileCode,
    ArrowRight,
    Rocket,
    Search,
    ZapIcon
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function GettingStartedDocsPage() {
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success("Code snippet copied!")
    }

    const endpointCode = `// Fetch Active Ad Accounts
GET /api/meta/ads/accounts
Header: Authorization Bearer {YOUR_TOKEN}`

    return (
        <div className="h-full overflow-y-auto p-6 lg:p-10 space-y-8 bg-muted text-text-secondary ">
            <Link href="/developer" className="inline-flex items-center gap-2 text-primary hover:text-primary transition-colors font-bold text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Console
            </Link>

            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20 border border-primary">
                        <Rocket className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground tracking-tight">Getting Started</h1>
                        <p className="text-text-secondary font-medium">Your 5-minute guide to mastering the LeadBajaar Meta Bridge.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                <div className="lg:col-span-2 space-y-12">
                    {/* Section 1 */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-bold text-foreground border-b-2 border-border pb-2">1. The Core Workflow</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm group hover:border-brand-soft transition-all">
                                <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center border border-brand-soft text-primary font-bold text-xs">A</div>
                                <h4 className="font-bold text-foreground ">Connect via OAuth</h4>
                                <p className="text-xs text-text-secondary leading-relaxed font-medium">Use the Integrations panel to authorize LeadBajaar with your Meta Business Manager.</p>
                            </div>
                            <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm group hover:border-brand-soft transition-all">
                                <div className="w-10 h-10 rounded-xl bg-success-bg flex items-center justify-center border border-success-border text-success font-bold text-xs">B</div>
                                <h4 className="font-bold text-foreground ">Sync Assets</h4>
                                <p className="text-xs text-text-secondary leading-relaxed font-medium">The CRM will automatically discover your Ad Accounts, Pages, and Forms.</p>
                            </div>
                            <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm group hover:border-brand-soft transition-all">
                                <div className="w-10 h-10 rounded-xl bg-warning-bg flex items-center justify-center border border-warning-border text-warning font-bold text-xs">C</div>
                                <h4 className="font-bold text-foreground ">Enable Tracking</h4>
                                <p className="text-xs text-text-secondary leading-relaxed font-medium">Deploy the tracking script to start capturing leads and server-side events.</p>
                            </div>
                            <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm group hover:border-brand-soft transition-all">
                                <div className="w-10 h-10 rounded-xl bg-purple-bg flex items-center justify-center border border-purple text-purple font-bold text-xs">D</div>
                                <h4 className="font-bold text-foreground ">Automate Scaling</h4>
                                <p className="text-xs text-text-secondary leading-relaxed font-medium">Set duplication rules and audience sync jobs to grow your revenue.</p>
                            </div>
                        </div>
                    </section>

                    {/* Section 2 */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-bold text-foreground border-b-2 border-border pb-2 flex items-center justify-between">
                            2. Authentication
                            <Badge className="bg-success-bg text-success border-success-border font-bold text-[10px] tracking-widest uppercase py-1">Secure</Badge>
                        </h2>
                        <div className="p-10 rounded-2xl bg-primary text-white shadow-xl relative overflow-hidden">
                            <div className="absolute bottom-0 right-0 p-8 opacity-10">
                                <ShieldCheck className="w-32 h-32" />
                            </div>
                            <h3 className="text-xl font-bold mb-4">Bearer Token Access</h3>
                            <p className="text-white/80 leading-relaxed font-medium mb-8">
                                To use the LeadBajaar API programmatically, you must include your User Access Token in the Authorization header.
                            </p>
                            <div className="relative rounded-2xl overflow-hidden border border-white/20 bg-brand-soft p-6 backdrop-blur-sm">
                                <pre className="text-xs text-white/80 leading-relaxed font-mono overflow-x-auto">{endpointCode}</pre>
                                <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white/40 hover:text-white" onClick={() => copyToClipboard(endpointCode)}>
                                    <Copy className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* Section 3 - Technical Docs */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-bold text-foreground border-b-2 border-border pb-2">3. Deep Implementation Docs</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { title: "API Verification Report", file: "/developer/report", desc: "Full audit of implemented vs target endpoints." },
                                { title: "CAPI Implementation", file: "META_PIXEL_CAPI_IMPLEMENTATION.md", desc: "Technical details of the Server-side tracking bridge." },
                                { title: "OAuth System Design", file: "META_OAUTH_IMPLEMENTATION_SYSTEM.md", desc: "How we manage tokens and system users." },
                                { title: "Pixel Verification", file: "META_PIXEL_VERIFICATION_REPORT.md", desc: "Validation check for tracking accuracy." },
                            ].map((doc, i) => (
                                <Link key={i} href={doc.file.startsWith('/') ? doc.file : `/docs/${doc.file}`} target="_blank" className="p-6 rounded-2xl bg-card border border-border hover:border-brand-soft group transition-all shadow-sm">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{doc.title}</h4>
                                            <p className="text-xs text-text-secondary mt-1 font-medium">{doc.desc}</p>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>

                <div className="space-y-6">
                    <Card className="bg-primary p-8 space-y-6 border-none text-white shadow-xl ">
                        <h3 className="text-lg font-bold uppercase tracking-widest flex items-center gap-2">
                            <Compass className="w-5 h-5 text-white/80" />
                            Quick Start Tools
                        </h3>
                        <ul className="space-y-4 font-medium">
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-[10px] font-bold shrink-0">1</div>
                                <p className="text-sm text-white/80">Generate your API Sandbox token in Account Settings.</p>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-[10px] font-bold shrink-0">2</div>
                                <p className="text-sm text-white/80">Use the Pixel Tester to send a dry-run event.</p>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-[10px] font-bold shrink-0">3</div>
                                <p className="text-sm text-white/80">Download our Postman collection for local testing.</p>
                            </li>
                        </ul>
                    </Card>

                    <Card className="bg-card border-border p-8 overflow-hidden relative shadow-sm">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] dark:opacity-[0.1]">
                            <ZapIcon className="w-24 h-24 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Platform Power</h3>
                        <p className="text-sm text-text-secondary mb-8 font-medium">Current infrastructure benchmarks.</p>
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>API Uptime</span>
                                    <span className="text-success font-mono">99.98%</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-full bg-success rounded-full" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>P99 Real-time Latency</span>
                                    <span className="text-primary font-mono">84ms</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-[95%] bg-primary rounded-full" />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
