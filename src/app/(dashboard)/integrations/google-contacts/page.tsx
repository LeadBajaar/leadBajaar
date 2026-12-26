"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, LogOut, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { RoleGuard } from "@/components/RoleGuard";
import { googleContactsApi, googleIntegrationApi, GoogleContactsOverview } from "@/lib/api";

export default function GoogleContactsPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<GoogleContactsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setOverview(await googleContactsApi.overview());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    try {
      const result = await action();
      if (success) toast.success(typeof result === "string" && result ? result : success);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const connectGoogle = async () => {
    setBusy(true);
    try {
      window.location.href = await googleIntegrationApi.getConnectUrl("contacts");
    } catch (error) {
      toast.error((error as Error).message);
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

  const ready = !!overview?.google_connected && !!overview.contacts_access;
  const sync = overview?.sync ?? null;

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="google_contacts" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Google Contacts</h1>
            <p className="text-text-secondary text-sm">Every new lead is saved as a contact in your Google account.</p>
          </div>
        </div>

        {/* Step 1: Google access */}
        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
          {ready ? (
            <>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>
                  Connected as <strong>{overview?.email}</strong>
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={busy}
                className="text-destructive hover:text-destructive shrink-0"
                onClick={() =>
                  run(async () => {
                    if (sync?.connected_by_you) await googleContactsApi.turnOff();
                    await googleIntegrationApi.disconnectFeature("contacts");
                    window.dispatchEvent(new Event("integrationsUpdated"));
                  }, "Google Contacts disconnected")
                }
              >
                <LogOut className="h-4 w-4 mr-2" /> Disconnect
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                {overview?.google_connected
                  ? "Your Google account is connected, but it has not allowed access to Google Contacts yet."
                  : "Connect your Google account and allow access to Google Contacts."}
              </p>
              <Button onClick={connectGoogle} disabled={busy} className="bg-primary hover:bg-primary text-white font-bold shrink-0">
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Connect Google Contacts
              </Button>
            </>
          )}
        </div>

        {/* Step 2: switch it on */}
        {ready && !sync && (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
            <p className="text-sm text-text-secondary">Start saving new leads as contacts in {overview?.email}.</p>
            <Button
              onClick={() => run(() => googleContactsApi.enable(), "New leads will now be saved as contacts")}
              disabled={busy}
              className="bg-primary hover:bg-primary text-white font-bold shrink-0"
            >
              Turn on
            </Button>
          </div>
        )}

        {ready && sync && (
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">Saving new leads as contacts</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {sync.contacts_synced} {sync.contacts_synced === 1 ? "contact" : "contacts"} saved
                  {sync.last_synced_at && ` · last ${new Date(sync.last_synced_at).toLocaleString()}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-text-secondary">{sync.is_active ? "On" : "Paused"}</span>
                <Switch
                  checked={sync.is_active}
                  disabled={busy || !sync.connected_by_you}
                  onCheckedChange={(v) => run(() => googleContactsApi.setActive(v))}
                />
              </div>
            </div>

            {!sync.connected_by_you && (
              <p className="text-xs text-text-secondary">Another person on your team connected their Google account for this. Only they can change it.</p>
            )}

            {sync.last_error && (
              <div className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning">
                <AlertCircle className="h-4 w-4 shrink-0 mt-px" />
                <span>{sync.last_error}</span>
              </div>
            )}

            {sync.connected_by_you && (
              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" disabled={busy || !sync.is_active} onClick={() => run(() => googleContactsApi.exportLeads(), "Sending started")}>
                  <Upload className="h-3.5 w-3.5 mr-1.5" /> Send existing leads
                </Button>
                <Button variant="ghost" size="sm" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => run(() => googleContactsApi.turnOff(), "Turned off")}>
                  Turn off
                </Button>
              </div>
            )}
          </div>
        )}

        <div className="bg-card border border-border rounded-xl p-5 text-sm space-y-2">
          <h2 className="text-base font-semibold">Good to know</h2>
          <ul className="list-disc pl-5 space-y-1 text-text-secondary">
            <li>A lead is saved once. Sending existing leads again skips the ones already sent.</li>
            <li>The contact gets the name, phone, email, company, job title and city. Leads with none of name, phone or email are skipped.</li>
            <li>Contacts already in your Google account are not checked, so a person you saved by hand before can appear twice.</li>
            <li>Later changes to a lead are not copied to its contact, and turning this off does not delete any contact.</li>
            <li>Google allows about 90 new contacts a minute, so a large list takes a while.</li>
          </ul>
        </div>
      </div>
    </RoleGuard>
  );
}
