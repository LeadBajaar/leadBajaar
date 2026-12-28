"use client"

import React from 'react'
import {
    ShieldCheck,
    Terminal,
    Code2,
    Lock,
    Eye,
    ArrowLeft,
    Copy,
    CheckCircle2,
    AlertCircle,
    FileCode,
    ArrowRight,
    Fingerprint,
    UserCheck,
    ShieldAlert
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function SecurityDocsPage() {
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success("Code snippet copied!")
    }

    const hashingCode = `// PHP SHA-256 PII Hashing
public function hashData($data) {
  $normalized = trim(strtolower($data));
  return hash('sha256', $normalized);
}

// Result for 'John@Example.Com':
// b7e233... (64 character hex)`

    const encryptionNote = `// Database Layer
// Tokens stored via Eloquent $casts = ['access_token' => 'encrypted']
// Uses AES-256-CBC with APP_KEY`

    return (
        <div className="h-full overflow-y-auto p-6 lg:p-10 space-y-8 bg-muted text-text-secondary ">
            <Link href="/developer" className="inline-flex items-center gap-2 text-primary hover:text-primary transition-colors font-bold text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Console
            </Link>

            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-destructive text-white flex items-center justify-center shadow-lg dark:border border-destructive">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground tracking-tight">Security & Compliance</h1>
                        <p className="text-text-secondary font-medium">Data privacy, PII hashing, and token lifecycle security.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Tabs defaultValue="privacy" className="w-full">
                        <TabsList className="bg-card border border-border p-1 rounded-xl w-full justify-start overflow-x-auto shadow-sm">
                            <TabsTrigger value="privacy" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">PII Hashing</TabsTrigger>
                            <TabsTrigger value="tokens" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">Token Security</TabsTrigger>
                            <TabsTrigger value="gdpr" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg px-6 font-bold">GDPR/CCPA</TabsTrigger>
                        </TabsList>

                        <TabsContent value="privacy" className="mt-8 space-y-6">
                            <div className="prose prose-slate max-w-none">
                                <p className="text-lg leading-relaxed text-text-secondary font-medium">
                                    Meta's Business Tools Policy requires that all Personally Identifiable Information (PII) be hashed locally before being sent to their servers.
                                </p>
                                <div className="rounded-2xl border border-border bg-card p-8 space-y-6 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-destructive-bg flex items-center justify-center border border-destructive-border ">
                                            <Fingerprint className="w-6 h-6 text-destructive " />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-foreground ">Mandatory SHA-256</h4>
                                            <p className="text-xs text-text-secondary font-medium">Emails, Phone Numbers, and Names must be lowercase, trimmed, and hashed.</p>
                                        </div>
                                    </div>
                                    <div className="relative rounded-2xl overflow-hidden border border-border bg-shell-bg p-6 shadow-2xl">
                                        <pre className="text-xs text-white/80 leading-relaxed font-mono overflow-x-auto selection:bg-destructive-bg">{hashingCode}</pre>
                                        <Button variant="ghost" size="icon" className="absolute bottom-4 right-4 text-text-tertiary hover:text-white hover:bg-card" onClick={() => copyToClipboard(hashingCode)}>
                                            <Copy className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="tokens" className="mt-8 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-xl font-bold text-foreground ">Secure Token Storage</h3>
                                <p className="text-text-secondary font-medium">We treat Meta Access Tokens as highly sensitive. They are never stored in plaintext.</p>
                                <div className="p-8 rounded-2xl bg-card border border-border space-y-6 shadow-sm">
                                    <div className="flex items-center gap-4 text-sm font-bold text-foreground flex-1">
                                        <CheckCircle2 className="w-5 h-5 text-success" />
                                        <span>At-Rest Encryption: AES-256-CBC with an HMAC integrity check.</span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm font-bold text-foreground flex-1">
                                        <CheckCircle2 className="w-5 h-5 text-success" />
                                        <span>Strict Scopes: We request only the permissions this app is reviewed for, including <code>ads_management</code> and <code>leads_retrieval</code>.</span>
                                    </div>
                                    <div className="relative rounded-xl overflow-hidden border border-border bg-muted p-4 font-mono text-xs text-text-secondary ">
                                        {encryptionNote}
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="gdpr" className="mt-8 space-y-6">
                            <div className="p-10 rounded-2xl bg-shell-bg text-white shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Lock className="w-40 h-40 text-destructive" />
                                </div>
                                <div className="relative z-10 space-y-6">
                                    <h3 className="text-2xl font-bold tracking-tight">Compliance Readiness</h3>
                                    <p className="text-text-tertiary leading-relaxed font-medium max-w-xl">
                                        LeadBajaar's Meta bridge is built with GDPR 'Privacy by Design' principles. We provide automated opt-out syncing and data deletion handlers.
                                    </p>
                                    <div className="flex flex-wrap gap-3">
                                        <Badge className="bg-card text-white border-white/20 px-4 py-1">GDPR Ready</Badge>
                                        <Badge className="bg-card text-white border-white/20 px-4 py-1">CCPA Compliant</Badge>
                                        <Badge className="bg-success-bg text-white/80 border-success px-4 py-1">SSL Encrypted</Badge>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="space-y-6">
                    <Card className="bg-destructive p-8 space-y-6 border-none text-white shadow-xl dark:">
                        <h3 className="text-lg font-bold uppercase tracking-widest flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-white/80" />
                            Security Alerts
                        </h3>
                        <ul className="space-y-4 font-medium">
                            <li className="flex gap-3 text-sm text-white/80">
                                <AlertCircle className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **Token Leakage:** Never log full access tokens to cloud logging services like Sentry/Loggly.
                            </li>
                            <li className="flex gap-3 text-sm text-white/80">
                                <CheckCircle2 className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **IP Whitelisting:** Our outbound CAPI requests come from a dedicated Static IP for extra security.
                            </li>
                            <li className="flex gap-3 text-sm text-white/80">
                                <AlertCircle className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                                **SSL Pinning:** Use HTTPS only for all webhook listeners.
                            </li>
                        </ul>
                    </Card>

                    <Card className="bg-card border-border p-8 overflow-hidden relative shadow-sm">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] dark:opacity-[0.1]">
                            <UserCheck className="w-24 h-24 text-destructive" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Audit Logs</h3>
                        <p className="text-sm text-text-secondary mb-8 font-medium">Reviewing last 24h security events.</p>
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>Hashing Accuracy</span>
                                    <span className="text-success font-mono">100% Correct</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-full bg-success rounded-full" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-text-tertiary ">
                                    <span>Threat Blocking</span>
                                    <span className="text-destructive font-mono">Active</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full w-1/3 bg-destructive rounded-full" />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
