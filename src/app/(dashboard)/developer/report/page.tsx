"use client"

import React from 'react'
import {
    FileCheck2,
    ArrowLeft,
    ShieldCheck,
    Zap,
    Target,
    Database,
    BarChart3,
    Terminal,
    Search,
    Code2,
    CheckCircle2,
    AlertCircle,
    Clock,
    LayoutDashboard
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const verificationData = [
    { id: 1, api: "Custom Audiences", endpoint: "POST /act_{id}/customaudiences", status: "✅", priority: "🔴", implementation: "MetaAdsController::createCustomAudience()" },
    { id: 2, api: "Lookalike Audiences", endpoint: "POST /act_{id}/customaudiences", status: "✅", priority: "🟡", implementation: "MetaAdsController::createLookalikeAudience()" },
    { id: 3, api: "Offline Conversions", endpoint: "POST /{offline_set_id}/events", status: "✅", priority: "🟡", implementation: "MetaService::uploadOfflineConversion()" },
    { id: 4, api: "Ad Insights", endpoint: "GET /act_{id}/insights", status: "✅", priority: "🔴", implementation: "MetaAdsController::getInsights()" },
    { id: 5, api: "Ad Creative Library", endpoint: "GET /act_{id}/adcreatives", status: "✅", priority: "🔴", implementation: "MetaAdsController::getAdCreatives()" },
    { id: "6a", api: "Image Upload", endpoint: "POST /act_{id}/adimages", status: "✅", priority: "🟡", implementation: "MetaAdsController::uploadAdImage()" },
    { id: "6b", api: "Video Upload", endpoint: "POST /act_{id}/advideos", status: "✅", priority: "🟡", implementation: "MetaAdsController::uploadAdVideo()" },
    { id: 7, api: "Lead Form Management", endpoint: "POST /{page_id}/leadgen_forms", status: "✅", priority: "🔴", implementation: "createLeadForm() + updateFormStatus()" },
    { id: 8, api: "Lead Retrieval", endpoint: "GET /{leadgen_id}", status: "✅", priority: "🔴", implementation: "FacebookApiService::getLeadFormData()" },
    { id: 9, api: "Ad Account Details", endpoint: "GET /act_{id}", status: "✅", priority: "🔴", implementation: "MetaAdsController::getAdAccounts()" },
    { id: 10, api: "Campaign Duplication", endpoint: "POST /{id}/copies", status: "✅", priority: "🟡", implementation: "MetaService::duplicateCampaign()" },
    { id: 11, api: "Automated Rules", endpoint: "POST /act_{id}/adrules_library", status: "✅", priority: "🟢", implementation: "MetaService::createAutomatedRule()" },
    { id: 12, api: "Business Asset API", endpoint: "GET /{id}/owned_ad_accounts", status: "✅", priority: "🟡", implementation: "MetaAdsController::getBusinessAdAccounts()" },
    { id: 13, api: "Page API", endpoint: "GET /me/accounts", status: "✅", priority: "🔴", implementation: "FacebookApiService::getUserPages()" },
    { id: 14, api: "Instagram API", endpoint: "GET /{page_id}?fields=ig_account", status: "✅", priority: "🟡", implementation: "getInstagramBusinessAccounts()" },
    { id: 15, api: "Ad Preview API", endpoint: "GET /{ad_id}/previews", status: "✅", priority: "🟡", implementation: "MetaAdsController::getAdPreview()" },
    { id: 16, api: "CAPI Implementation", endpoint: "POST /{pixel_id}/events", status: "✅", priority: "🔴", implementation: "FacebookConversionApiService ✓" },
    { id: 17, api: "Event Diagnostics", endpoint: "GET /{pixel_id}/diagnostics", status: "✅", priority: "🟡", implementation: "MetaPixelController::getDiagnostics()" },
    { id: 18, api: "Delivery Estimates", endpoint: "GET /act_{id}/delivery_estimate", status: "✅", priority: "🟢", implementation: "MetaAdsController::getDeliveryEstimate()" },
]

export default function VerificationReportPage() {
    return (
        <div className="h-full overflow-y-auto p-6 lg:p-10 space-y-10 bg-muted text-text-secondary ">
            <Link href="/developer" className="inline-flex items-center gap-2 text-primary hover:text-primary transition-colors font-bold text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Console
            </Link>

            <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-shell-bg text-white flex items-center justify-center shadow-xl border border-border">
                                <FileCheck2 className="w-7 h-7" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold text-foreground tracking-tight">Meta API Verification</h1>
                                <p className="text-text-secondary font-medium">Compliance audit & platform implementation report.</p>
                            </div>
                        </div>
                    </div>
                    <Card className="bg-card border-border px-6 py-4 flex items-center gap-6 shadow-sm rounded-2xl">
                        <div className="text-center">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-1">Status</p>
                            <Badge className="bg-success text-white border-none py-1 px-4 font-bold">100% COMPLETE</Badge>
                        </div>
                        <div className="w-px h-10 bg-muted " />
                        <div className="text-center">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-1">Generated</p>
                            <p className="text-sm font-bold text-foreground ">March 11, 2026</p>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: "Total Endpoints", value: "18", icon: Target, color: "text-primary", bg: "bg-brand-soft" },
                    { label: "Critical Priority", value: "8", icon: Zap, color: "text-destructive", bg: "bg-destructive-bg" },
                    { label: "Deduplication", value: "Active", icon: ShieldCheck, color: "text-success", bg: "bg-success-bg" },
                    { label: "API Version", value: "v25.0", icon: Terminal, color: "text-primary", bg: "bg-info-bg" },
                ].map((stat, i) => (
                    <Card key={i} className="p-6 bg-card border-border shadow-sm rounded-2xl flex items-center gap-4 group hover:border-brand-soft transition-all">
                        <div className={`w-12 h-12 rounded-xl ${stat.bg} dark:bg-opacity-20 ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary ">{stat.label}</p>
                            <p className="text-xl font-bold text-foreground ">{stat.value}</p>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Main Table */}
            <Card className="bg-card border-border shadow-xl dark:shadow-black/50 rounded-2xl overflow-hidden">
                <div className="p-8 border-b border-border bg-muted flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-foreground ">Verification Matrix</h3>
                        <p className="text-sm text-text-secondary font-medium">Detailed audit of controller-to-endpoint mapping.</p>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-muted ">
                            <TableRow className="border-border hover:bg-transparent">
                                <TableHead className="w-12 font-bold text-text-tertiary text-center">#</TableHead>
                                <TableHead className="font-bold text-foreground ">Module / API Name</TableHead>
                                <TableHead className="font-bold text-foreground ">Meta Edge / Endpoint</TableHead>
                                <TableHead className="text-center font-bold text-foreground ">Priority</TableHead>
                                <TableHead className="font-bold text-foreground ">Backend Implementation</TableHead>
                                <TableHead className="text-center font-bold text-foreground ">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {verificationData.map((row) => (
                                <TableRow key={row.id} className="border-border hover:bg-brand-hover transition-colors">
                                    <TableCell className="text-center font-mono text-xs text-text-tertiary ">{row.id}</TableCell>
                                    <TableCell>
                                        <div className="font-bold text-foreground ">{row.api}</div>
                                    </TableCell>
                                    <TableCell>
                                        <code className="text-[11px] bg-muted px-2 py-1 rounded text-text-secondary font-mono">{row.endpoint}</code>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <span className="text-lg" title={row.priority === "🔴" ? "Critical" : row.priority === "🟡" ? "Important" : "Standard"}>
                                            {row.priority}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-xs font-medium text-text-secondary ">
                                            <Code2 className="w-3 h-3 text-brand dark:text-primary" />
                                            {row.implementation}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center text-success text-lg">
                                        {row.status}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            {/* Implementation Strategy */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                <Card className="lg:col-span-2 bg-shell-bg text-white p-10 rounded-2xl relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 p-10 opacity-10">
                        <LayoutDashboard className="w-64 h-64" />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-2xl font-bold tracking-tight">System Foundation</h3>
                        <p className="text-text-tertiary font-medium leading-relaxed max-w-xl">
                            The LeadBajaar Meta Bridge architecture is designed for multi-tenant scalability. It utilizes a unified <code className="text-brand">MetaService</code> pattern, ensuring that permission refreshes, token upgrades, and API retries are handled consistently across all 18 integration points.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-brand">Security Layer</h4>
                                <p className="text-xs text-text-tertiary leading-relaxed">AES-256-GCM encryption for Page and System tokens in the <code className="text-text-tertiary">integrations</code> table.</p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-brand">Reliability Layer</h4>
                                <p className="text-xs text-text-tertiary leading-relaxed">Exponential backoff for Graph API rate limits (Error 17) and automatic retry on network timeouts.</p>
                            </div>
                        </div>
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card className="bg-card border-border p-8 space-y-6 rounded-2xl shadow-sm">
                        <h3 className="text-lg font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            Next Steps
                        </h3>
                        <div className="space-y-4">
                            <div className="flex gap-4 p-4 rounded-2xl bg-muted border border-border ">
                                <AlertCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                                <p className="text-xs font-medium text-text-secondary leading-relaxed">
                                    <strong className="text-foreground block mb-1">Webhooks Health</strong>
                                    Monitor leadgen event latency over the next 48h to ensure &lt; 2s processing.
                                </p>
                            </div>
                            <div className="flex gap-4 p-4 rounded-2xl bg-brand-soft border border-brand-soft ">
                                <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                                <p className="text-xs font-medium text-text-secondary leading-relaxed">
                                    <strong className="text-foreground block mb-1">App Review</strong>
                                    All requested scopes are verified. Ready for submission to Meta App Review Live mode.
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
