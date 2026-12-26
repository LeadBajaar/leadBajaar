"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, LogOut, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { RoleGuard } from "@/components/RoleGuard";
import { zoomApi, ZoomStatus } from "@/lib/api";

const ERRORS: Record<string, string> = {
  denied: "You cancelled the Zoom connection.",
  invalid_state: "The connection expired. Please try again.",
  auth_failed: "Zoom did not accept the connection. Please try again.",
};

export default function ZoomIntegrationPage() {
  const router = useRouter();
  const [status, setStatus] = useState<ZoomStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setStatus(await zoomApi.status());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Zoom sends the browser back here with the result in the address.
    const params = new URLSearchParams(window.location.search);
    if (params.get("zoom_connected") === "true") toast.success("Zoom connected");
    const error = params.get("zoom_error");
    if (error) toast.error(ERRORS[error] || "Could not connect Zoom.");
    if (params.has("zoom_connected") || error) window.history.replaceState({}, "", "/integrations/zoom");
    load();
  }, [load]);

  const connect = async () => {
    setBusy(true);
    try {
      window.location.href = await zoomApi.getConnectUrl();
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    try {
      await zoomApi.disconnect();
      toast.success("Zoom disconnected");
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

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="zoom" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Zoom</h1>
            <p className="text-text-secondary text-sm">A Zoom meeting is created for each booking, and its link goes into the confirmation and reminders.</p>
          </div>
        </div>

        {status && !status.configured && (
          <div className="flex items-start gap-2 rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            Zoom is not set up on this server yet. Ask your administrator to add the Zoom app keys.
          </div>
        )}

        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
          {status?.connected ? (
            <>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div className="text-sm">
                  <p className="font-semibold">Connected as {status.name || status.email}</p>
                  {status.name && status.email && <p className="text-text-secondary">{status.email}</p>}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={disconnect} disabled={busy} className="text-destructive hover:text-destructive">
                <LogOut className="h-4 w-4 mr-2" /> Disconnect
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-text-secondary">Connect the Zoom account that will host your meetings.</p>
              <Button onClick={connect} disabled={busy || !status?.configured} className="bg-primary hover:bg-primary text-white font-bold shrink-0">
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Connect Zoom
              </Button>
            </>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-5 text-sm space-y-2">
          <h2 className="text-base font-semibold">How it works</h2>
          <ol className="list-decimal pl-5 space-y-1 text-text-secondary">
            <li>Connect your Zoom account above.</li>
            <li>
              Open a meeting type, choose <strong>Video Call</strong> as the location and <strong>Zoom</strong> as the platform.
            </li>
            <li>Each booking gets its own Zoom meeting. Rescheduling moves it and cancelling removes it.</li>
            <li>People who join the same group session share one meeting.</li>
          </ol>
          <p className="text-text-tertiary">Each meeting is created on the Zoom account of the person who owns the meeting type.</p>
        </div>
      </div>
    </RoleGuard>
  );
}
