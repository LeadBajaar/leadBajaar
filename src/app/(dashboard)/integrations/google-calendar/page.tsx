"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { RoleGuard } from "@/components/RoleGuard";
import { googleIntegrationApi } from "@/lib/api";

interface GoogleStatus {
  connected: boolean;
  email: string | null;
  calendar: boolean;
}

export default function GoogleCalendarPage() {
  const router = useRouter();
  const [status, setStatus] = useState<GoogleStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setStatus(await googleIntegrationApi.getStatus());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const connect = async () => {
    setBusy(true);
    try {
      window.location.href = await googleIntegrationApi.getConnectUrl("calendar");
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    try {
      await googleIntegrationApi.disconnectFeature("calendar");
      toast.success("Google Calendar disconnected");
      window.dispatchEvent(new Event("integrationsUpdated"));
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

  const connected = !!status?.connected && !!status.calendar;

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="google_calendar" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Google Calendar</h1>
            <p className="text-text-secondary text-sm">Your booked meetings appear on your Google Calendar and stay up to date.</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
          {connected ? (
            <>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div className="text-sm">
                  <p className="font-semibold">Connected as {status?.email}</p>
                  <p className="text-text-secondary">Meetings you host are added to your primary calendar.</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={disconnect} disabled={busy} className="text-destructive hover:text-destructive shrink-0">
                <LogOut className="h-4 w-4 mr-2" /> Disconnect
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                {status?.connected
                  ? "Your Google account is connected, but it has not allowed access to Google Calendar yet."
                  : "Connect your Google account and allow access to Google Calendar."}
              </p>
              <Button onClick={connect} disabled={busy} className="bg-primary hover:bg-primary text-white font-bold shrink-0">
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Connect Google Calendar
              </Button>
            </>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-5 text-sm space-y-2">
          <h2 className="text-base font-semibold">How it works</h2>
          <ul className="list-disc pl-5 space-y-1 text-text-secondary">
            <li>When someone books a meeting with you, an event is added to your Google Calendar.</li>
            <li>If the meeting is rescheduled the event moves, and if it is cancelled or deleted the event is removed.</li>
            <li>The event shows who booked, their phone and email, and the video link when there is one.</li>
            <li>Google does not email anyone from this. The person who booked still gets LeadBajaar&apos;s own confirmation.</li>
            <li>If Google cannot be reached, the booking still goes through. The calendar is updated in the background and retried.</li>
          </ul>
          <p className="text-text-tertiary">
            Each person connects their own calendar, and a meeting goes on the calendar of the person who owns the meeting type. Only meetings booked after you connect are added.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}
