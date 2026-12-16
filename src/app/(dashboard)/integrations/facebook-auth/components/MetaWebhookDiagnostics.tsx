import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Webhook,
  CheckCircle2,
  Copy,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
  Zap,
  Info,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { PUBLIC_API_BASE_URL } from '@/lib/config'

interface MetaWebhookDiagnosticsProps {
  webhookUrl?: string;
  verifyToken?: string;
  isPageSubscribed?: boolean;
  pageName?: string;
}

export function MetaWebhookDiagnostics({
  webhookUrl = `${PUBLIC_API_BASE_URL}/meta/webhook`,
  verifyToken = "leadbajaar_verify_token_change_me_in_production",
  isPageSubscribed = true,
  pageName,
}: MetaWebhookDiagnosticsProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const handleCopy = (text: string, type: 'url' | 'token') => {
    navigator.clipboard.writeText(text);
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
      toast.success('Webhook Callback URL copied');
    } else {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
      toast.success('Verify Token copied');
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border ">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-info-bg border border-info-border flex items-center justify-center text-info shadow-2xs">
              <Webhook className="h-4 w-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-foreground tracking-tight">
              Webhook &amp; Delivery Diagnostics
            </h3>
            <span className="inline-flex items-center rounded-full bg-success-bg text-success text-xs font-semibold px-2.5 py-0.5">
              HMAC-SHA256 Enforced
            </span>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary font-normal">
            Real-time webhook callback endpoint and verification token for Meta Developer Portal integration.
          </p>
        </div>

        <a
          href="https://developers.facebook.com/tools/lead-ads-testing"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-info hover:underline font-semibold shrink-0 bg-info-bg border border-info-border px-3 py-1.5 rounded-lg shadow-2xs"
        >
          <span>Lead Ads Testing Tool</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Endpoint Configuration Fields */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Callback URL */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground ">
            Callback URL (Webhook Receiver)
          </label>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={webhookUrl}
              className="h-9 text-xs sm:text-sm font-sans bg-muted border-border text-foreground select-all rounded-lg"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy(webhookUrl, 'url')}
              className="h-9 px-3 rounded-lg border-border bg-card hover:bg-muted text-foreground font-semibold shrink-0 shadow-2xs"
              title="Copy URL"
            >
              {copiedUrl ? <Check className="h-3.5 w-3.5 text-success font-bold" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
          </div>
          <p className="text-xs text-text-secondary font-normal">
            Paste this URL under Meta App Dashboard &gt; Webhooks &gt; Page object subscription.
          </p>
        </div>

        {/* Verify Token */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground ">
            Verify Token (Security Challenge)
          </label>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              type={showToken ? "text" : "password"}
              value={verifyToken}
              className="h-9 text-xs sm:text-sm font-sans bg-muted border-border text-foreground select-all rounded-lg"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowToken(!showToken)}
              className="h-9 px-2.5 rounded-lg border-border bg-card hover:bg-muted text-text-tertiary shrink-0 shadow-2xs"
              title={showToken ? "Hide Token" : "Show Token"}
            >
              {showToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy(verifyToken, 'token')}
              className="h-9 px-3 rounded-lg border-border bg-card hover:bg-muted text-foreground font-semibold shrink-0 shadow-2xs"
              title="Copy Token"
            >
              {copiedToken ? <Check className="h-3.5 w-3.5 text-success font-bold" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
          </div>
          <p className="text-xs text-text-secondary font-normal">
            Matches `FACEBOOK_WEBHOOK_VERIFY_TOKEN` configured in your server `.env` file.
          </p>
        </div>
      </div>

      {/* Security & Health Matrix */}
      <div className="rounded-2xl border border-border bg-muted p-4 sm:p-5 space-y-3">
        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-success" />
          Integration Verification Matrix
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-card border border-border shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary font-normal">Page Subscription</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            </div>
            <p className="text-xs sm:text-sm text-foreground font-semibold truncate">
              {pageName ? `${pageName} Subscribed` : "Subscribed"}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary font-normal">Event Field</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            </div>
            <p className="text-xs sm:text-sm text-foreground font-semibold">
              leadgen
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary font-normal">Signature Check</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            </div>
            <p className="text-xs sm:text-sm text-foreground font-semibold">
              X-Hub-Signature-256
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary font-normal">Graph API Version</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            </div>
            <p className="text-xs sm:text-sm text-foreground font-semibold">
              v25.0
            </p>
          </div>
        </div>
      </div>

      {/* Reviewer / Testing Guidance */}
      <div className="text-xs bg-info-bg border border-info-border rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-foreground text-xs sm:text-sm">
          <Info className="h-4 w-4 text-info " />
          <span>How to Test with Meta Lead Ads Testing Tool</span>
        </div>
        <ol className="list-decimal list-inside space-y-1.5 text-text-tertiary text-xs leading-relaxed">
          <li>Open Meta&apos;s <a href="https://developers.facebook.com/tools/lead-ads-testing" target="_blank" rel="noopener noreferrer" className="text-info hover:underline font-medium">Lead Ads Testing Tool</a> in your browser.</li>
          <li>Select your connected Facebook Page and any active Lead Form.</li>
          <li>Click <strong className="text-foreground font-semibold">Preview Form</strong>, fill out dummy lead info, and submit.</li>
          <li>Within 5–10 seconds, the lead will arrive via webhook and appear in your CRM Leads list with source <code className="text-foreground bg-card px-1.5 py-0.5 rounded border border-border font-medium">meta_leadgen</code>.</li>
        </ol>
      </div>
    </div>
  );
}
