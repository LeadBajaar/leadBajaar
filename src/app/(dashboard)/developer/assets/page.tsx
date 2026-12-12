"use client"

import React from 'react'
import {
    Database,
    Terminal,
    Code2,
    Zap,
    ShieldCheck,
    ArrowLeft,
    Copy,
    CheckCircle2,
    AlertCircle,
    Building2,
    ArrowRight,
    Briefcase,
    Users,
    Key,
    RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function AssetDocsPage() {
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success("Code snippet copied!")
    }

    const businessAssetJson = `{
 "id": "BUSINESS_ID",
 "name": "Acme Marketing Agency",
 "vertical": "ADVERTISING_AGENCY",
 "owned_ad_accounts": {
 "data": [
      { "id": "act_123456", "name": "Ad Account A", "account_status": 1 },
      { "id": "act_789012", "name": "Ad Account B", "account_status": 2 }
    ]
  }
}`

    return (
        <div className="h-full overflow-y-auto p-6 lg:p-10 space-y-8 bg-muted text-text-secondary ">
            <Link href="/developer" className="inline-flex items-center gap-2 text-primary hover:text-primary transition-colors font-bold text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Console
            </Link>

            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-success text-white flex items-center justify-center shadow-lg border border-success">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground tracking-tight">Asset & Account Management</h1>
                        <p className="text-text-secondary font-medium">Deep hierarchy control via Business Asset API.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="bg-card border border-border p-1 rounded-xl w-full justify-start overflow-x-auto shadow-sm">
                            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">Overview</TabsTrigger>
                            <TabsTrigger value="business" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">Business Assets</TabsTrigger>
                            <TabsTrigger value="auth" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">OAuth & Tokens</TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="mt-8 space-y-6">
                            <div className="prose prose-slate max-w-none">
                                <p className="text-lg leading-relaxed text-text-secondary font-medium font-medium">
                                    LeadBajaar organizes Meta assets into a three-tier hierarchy: **Business Manager → Ad Account → Page.**
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                                    <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm hover:border-brand-soft transition-all">
                                        <div className="w-10 h-10 rounded-xl bg-success-bg flex items-center justify-center border border-success-border ">
                                            <Briefcase className="w-6 h-6 text-success " />
                                        </div>
                                        <h4 className="font-bold text-foreground uppercase text-[10px] tracking-widest leading-none">Business IDs</h4>
                                        <p className="text-xs text-text-secondary font-bold leading-relaxed">Identify agency-owned vs. client-owned assets.</p>
                                    </div>
                                    <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm hover:border-brand-soft transition-all">
                                        <div className="w-10 h-10 rounded-xl bg-info-bg flex items-center justify-center border border-info-border ">
                                            <Users className="w-6 h-6 text-primary " />
                                        </div>
                                        <h4 className="font-bold text-foreground uppercase text-[10px] tracking-widest leading-none">Role Checks</h4>
                                        <p className="text-xs text-text-secondary font-bold leading-relaxed">Verifies Admin status before allowing pixel creation.</p>
                                    </div>
                                    <div className="p-8 rounded-2xl bg-card border border-border space-y-4 shadow-sm hover:border-brand-soft transition-all">
                                        <div className="w-10 h-10 rounded-xl bg-purple-bg flex items-center justify-center border border-purple ">
                                            <RefreshCw className="w-6 h-6 text-purple " />
                                        </div>
                                        <h4 className="font-bold text-foreground uppercase text-[10px] tracking-widest leading-none">Discovery</h4>
                                        <p className="text-xs text-text-secondary font-bold leading-relaxed">Syncs sub-assets instantly upon OAuth connection.</p>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="business" className="mt-8 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-xl font-bold text-foreground ">Direct Business Query</h3>
                                <p className="text-text-secondary font-medium">Query specific Business Managers to retrieve all linked ad accounts. Critical for multi-client agency setups.</p>
                                <div className="relative rounded-2xl overflow-hidden border border-border bg-shell-bg p-6 shadow-2xl">
                                    <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                                        <Badge className="bg-success-bg text-success border-none uppercase font-bold text-[10px] tracking-widest px-2 py-0.5">GET</Badge>
                                        <span className="text-xs font-mono text-text-secondary">/{"{business_id}"}/owned_ad_accounts</span>
                                    </div>
                                    <pre className="text-xs text-white/80 leading-relaxed font-mono overflow-x-auto">{businessAssetJson}</pre>
                                    <Button variant="ghost" size="icon" className="absolute bottom-4 right-4 text-text-tertiary hover:text-white hover:bg-card" onClick={() => copyToClipboard(businessAssetJson)}>
                                        <Copy className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="auth" className="mt-8 space-y-8">
                            <div className="space-y-6">
                                <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                                    <Key className="w-5 h-5 text-primary" />
                                    OAuth Token Architecture
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Card className="p-8 bg-card border-border space-y-4 shadow-sm">
                                        <h4 className="text-xs font-bold text-text-tertiary uppercase tracking-widest">1. Token Upgrade</h4>
                                        <p className="text-sm text-text-secondary leading-relaxed font-medium">
                                            The CRM exchanges the user’s short-lived code (2 hours) for a **Long-Lived System Token** (60 days).
                                        </p>
                                    </Card>
                                    <Card className="p-8 bg-card border-border space-y-4 shadow-sm">
                                        <h4 className="text-xs font-bold text-text-tertiary uppercase tracking-widest">2. Page Tokens</h4>
                                        <p className="text-sm text-text-secondary leading-relaxed font-medium">
                                            Each retrieved Page is associated with its own **Permanent Page Access Token** for background processing.
                                        </p>
                                    </Card>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="space-y-6">
                    <Card className="bg-success p-8 space-y-6 border-none text-white shadow-xl ">
                        <h3 className="text-lg font-bold uppercase tracking-widest flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-white/80" />
                            Critical Notes
                        </h3>
                        <ul className="space-y-4 font-medium">
                            <li className="flex gap-3 text-sm text-white/80">
                                <AlertCircle className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **Scope Verification:** Ensure <code>business_management</code> scope is requested during OAuth.
                            </li>
                            <li className="flex gap-3 text-sm text-white/80">
                                <CheckCircle2 className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **Encryption:** All tokens are AES-256 encrypted before storage in the <code>integrations</code> table.
                            </li>
                            <li className="flex gap-3 text-sm text-white/80">
                                <AlertCircle className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **Account Status:** Ad Accounts with status <code>DISABLED (2)</code> cannot be used for pixel creation.
                            </li>
                        </ul>
                    </Card>

                    <Card className="bg-card border-border p-8 overflow-hidden relative shadow-sm">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] dark:opacity-[0.1]">
                            <Database className="w-24 h-24 text-success" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Hierarchy Snapshot</h3>
                        <p className="text-sm text-text-secondary mb-8 font-medium">Validating connection hierarchy for active user.</p>
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>BM Managed</span>
                                    <span className="text-success font-mono">128 assets</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-3/4 bg-success rounded-full" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>Ad Accounts</span>
                                    <span className="text-primary font-mono">42 active</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-1/2 bg-primary rounded-full" />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
