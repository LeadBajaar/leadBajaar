"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { RoleGuard } from "@/components/RoleGuard";
import { leadSourceApi, LeadSourceStatus } from "@/lib/api";
import { PUBLIC_API_BASE_URL } from "@/lib/config";

/** The script a person pastes into their form. Question titles become the keys LeadBajaar reads. */
const scriptFor = (url: string) => `// LeadBajaar: sends every new answer of this form to your CRM as a lead.
// Paste into the form's Apps Script (Form menu > three dots > Apps Script), then add the trigger.
const WEBHOOK_URL = '${url}';

function onFormSubmit(e) {
  const form = FormApp.getActiveForm();
  const answers = { _source: 'google-forms', _form: form.getTitle() };

  e.response.getItemResponses().forEach(function (item) {
    answers[item.getItem().getTitle()] = item.getResponse();
  });

  // When the form collects email addresses, pass it on too.
  const email = e.response.getRespondentEmail();
  if (email && !answers['Email']) answers['Email'] = email;

  UrlFetchApp.fetch(WEBHOOK_URL, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(answers),
    muteHttpExceptions: true,
  });
}
`;

function CopyBlock({ label, value, rows }: { label: string; value: string; rows?: number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold">{label}</p>
        <Button variant="outline" size="sm" onClick={copy}>
          {copied ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <textarea
        readOnly
        rows={rows ?? 1}
        value={value}
        onFocus={(e) => e.target.select()}
        className="w-full rounded-xl border border-border bg-muted p-3 font-mono text-xs outline-none resize-none"
      />
    </div>
  );
}

export default function GoogleFormsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<LeadSourceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      setStatus(await leadSourceApi.status("google-forms"));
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

  const webhookUrl = status?.uuid ? `${PUBLIC_API_BASE_URL}/webhooks/incoming/${status.uuid}` : "";

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="google_forms" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Google Forms</h1>
            <p className="text-text-secondary text-sm">Every answer sent to a Google Form arrives in LeadBajaar as a lead.</p>
          </div>
        </div>

        {!status?.enabled ? (
          <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
            <p className="text-sm text-text-secondary">Turn this on to get your webhook address and the script to paste into your form.</p>
            <Button onClick={() => run(() => leadSourceApi.enable("google-forms"), "Turned on")} disabled={busy} className="bg-primary hover:bg-primary text-white font-bold shrink-0">
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Turn on
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Your form script</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {status.received ?? 0} {status.received === 1 ? "answer" : "answers"} received
                    {status.last_received_at && ` · last ${new Date(status.last_received_at).toLocaleString()}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-text-secondary">{status.is_active ? "On" : "Off"}</span>
                  <Switch
                    checked={!!status.is_active}
                    disabled={busy}
                    onCheckedChange={(v) => run(() => leadSourceApi.setActive("google-forms", v), v ? "Turned on" : "Turned off")}
                  />
                </div>
              </div>

              <CopyBlock label="Apps Script" value={scriptFor(webhookUrl)} rows={22} />
              <CopyBlock label="Webhook URL (already inside the script)" value={webhookUrl} />

              <Button variant="ghost" size="sm" disabled={busy} className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Disconnect
              </Button>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 text-sm space-y-2">
              <h2 className="text-base font-semibold">Set it up (about 2 minutes)</h2>
              <ol className="list-decimal pl-5 space-y-1 text-text-secondary">
                <li>Open your Google Form in edit mode.</li>
                <li>
                  Click the three dots at the top right and choose <strong>Apps Script</strong>.
                </li>
                <li>Delete the sample code, paste the script above, and click Save.</li>
                <li>
                  Open <strong>Triggers</strong> (the clock icon) and choose <strong>Add Trigger</strong>. Pick the function <strong>onFormSubmit</strong>, event source <strong>From form</strong>, event type <strong>On form submit</strong>, then Save.
                </li>
                <li>Google asks you to allow the script. Allow it, since it needs to read the form and call LeadBajaar.</li>
                <li>Submit the form once yourself. The lead should appear in your Leads list within a few seconds.</li>
              </ol>
              <p className="text-text-tertiary">
                Ask for a <strong>phone number</strong> or an <strong>email</strong>, because an answer with neither cannot become a lead. Questions titled like Name, Full Name, Phone, Mobile Number, Email, City or Company fill those lead fields. Every other answer is saved in the lead&apos;s notes.
                Anyone who has this address can add leads, so keep the script private.
              </p>
            </div>
          </>
        )}

        <DeleteConfirmationModal
          isOpen={confirmDelete}
          onOpenChange={setConfirmDelete}
          onConfirm={async () => {
            await run(() => leadSourceApi.remove("google-forms"), "Disconnected");
            setConfirmDelete(false);
          }}
          isLoading={busy}
          title="Disconnect Google Forms"
          description="The script in your form stops working, so new answers will not arrive. Leads already received are kept."
          confirmText="Disconnect"
        />
      </div>
    </RoleGuard>
  );
}
