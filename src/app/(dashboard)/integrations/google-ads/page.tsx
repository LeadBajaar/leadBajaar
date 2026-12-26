"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Eye, EyeOff, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { RoleGuard } from "@/components/RoleGuard";
import { leadSourceApi, LeadSourceStatus } from "@/lib/api";
import { PUBLIC_API_BASE_URL } from "@/lib/config";

function CopyField({ label, value, secret = false }: { label: string; value: string; secret?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(!secret);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold">{label}</p>
      <div className="flex gap-2">
        <Input readOnly value={shown ? value : "•".repeat(Math.min(value.length, 32))} className="font-mono text-xs" onFocus={(e) => e.target.select()} />
        {secret && (
          <Button variant="outline" size="icon" onClick={() => setShown((s) => !s)} title={shown ? "Hide" : "Show"}>
            {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        )}
        <Button variant="outline" size="icon" onClick={copy} title="Copy">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

export default function GoogleAdsLeadFormsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<LeadSourceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);

  const load = useCallback(async () => {
    try {
      setStatus(await leadSourceApi.status("google-ads"));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-text-tertiary" />
      </div>
    );
  }

  const webhookUrl = status?.uuid ? `${PUBLIC_API_BASE_URL}/webhooks/google-ads/${status.uuid}` : "";

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="google_ads" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Google Ads lead forms</h1>
            <p className="text-text-secondary text-sm">People who fill in a lead form on your Google ads arrive in LeadBajaar as new leads.</p>
          </div>
        </div>

        {!status?.enabled ? (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
            <p className="text-sm text-text-secondary">Turn this on to get a webhook address and key to give to Google Ads.</p>
            <Button
              onClick={() => run(() => leadSourceApi.enable("google-ads"), "Turned on")}
              disabled={busy}
              className="bg-primary hover:bg-primary text-white font-bold shrink-0"
            >
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Turn on
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Give these to Google Ads</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {status.received ?? 0} {status.received === 1 ? "lead" : "leads"} received
                    {!!status.test_received && ` · ${status.test_received} test`}
                    {status.last_received_at && ` · last ${new Date(status.last_received_at).toLocaleString()}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-text-secondary">{status.is_active ? "On" : "Off"}</span>
                  <Switch
                    checked={!!status.is_active}
                    disabled={busy}
                    onCheckedChange={(v) => run(() => leadSourceApi.setActive("google-ads", v), v ? "Turned on" : "Turned off")}
                  />
                </div>
              </div>

              <CopyField label="Webhook URL" value={webhookUrl} />
              <CopyField label="Key" value={status.google_key ?? ""} secret />

              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirmRotate(true)}>
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Make a new key
                </Button>
                <Button variant="ghost" size="sm" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Disconnect
                </Button>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 text-sm space-y-2">
              <h2 className="text-base font-semibold">Set it up in Google Ads</h2>
              <ol className="list-decimal pl-5 space-y-1 text-text-secondary">
                <li>In Google Ads, open your lead form (the lead form asset on your campaign).</li>
                <li>
                  Find the <strong>Webhook integration</strong> section of the form and paste the <strong>Webhook URL</strong> and the <strong>Key</strong> above.
                </li>
                <li>
                  Choose <strong>Send test data</strong>. A lead marked <strong>Test lead</strong> should appear in your Leads list. Check that its name, phone and email are filled in. A success message from Google alone does not prove that.
                </li>
                <li>Save the form. Real leads now arrive within seconds.</li>
              </ol>
              <p className="text-text-tertiary">
                Test leads are saved so you can see them, but they do not start automations, WhatsApp messages, sheet rows or webhooks. Google can send the same lead twice; LeadBajaar keeps only one.
                If someone you already have fills the form again, their lead is updated instead of duplicated. If the key may have been seen by someone else, make a new one and paste it into Google Ads.
              </p>
            </div>
          </>
        )}

        <DeleteConfirmationModal
          isOpen={confirmDelete}
          onOpenChange={setConfirmDelete}
          onConfirm={async () => {
            await run(() => leadSourceApi.remove("google-ads"), "Disconnected");
            setConfirmDelete(false);
          }}
          isLoading={busy}
          title="Disconnect Google Ads lead forms"
          description="The webhook address and key stop working, so new form leads will not arrive. Leads already received are kept."
          confirmText="Disconnect"
        />
        <DeleteConfirmationModal
          isOpen={confirmRotate}
          onOpenChange={setConfirmRotate}
          onConfirm={async () => {
            await run(() => leadSourceApi.rotateKey(), "New key made. Paste it into Google Ads.");
            setConfirmRotate(false);
          }}
          isLoading={busy}
          title="Make a new key"
          description="The old key stops working right away, so leads are refused until you paste the new key into Google Ads."
          confirmText="Make new key"
        />
      </div>
    </RoleGuard>
  );
}
