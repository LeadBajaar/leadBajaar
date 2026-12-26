"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Loader2, Plus, Send, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { RoleGuard } from "@/components/RoleGuard";
import { outboundWebhookApi, OutboundWebhook, OutboundWebhookProvider } from "@/lib/api";

const COPY: Record<"zapier" | "pabbly", { name: string; logo: string; trigger: string; where: string }> = {
  zapier: {
    name: "Zapier",
    logo: "zapier",
    trigger: "Webhooks by Zapier → Catch Hook",
    where: "Create a Zap, pick “Webhooks by Zapier” as the trigger and choose “Catch Hook”. Zapier shows a URL: paste it below.",
  },
  pabbly: {
    name: "Pabbly Connect",
    logo: "pabbly",
    trigger: "Webhook by Pabbly → Catch Webhook",
    where: "Create a workflow, pick “Webhook by Pabbly” as the trigger and choose “Catch Webhook”. Pabbly shows a URL: paste it below.",
  },
};

export function OutboundWebhooksManager({ provider }: { provider: Exclude<OutboundWebhookProvider, "custom"> }) {
  const router = useRouter();
  const copy = COPY[provider];

  const [events, setEvents] = useState<{ key: string; label: string }[]>([]);
  const [hooks, setHooks] = useState<OutboundWebhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [toRemove, setToRemove] = useState<OutboundWebhook | null>(null);
  const [removing, setRemoving] = useState(false);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [selected, setSelected] = useState<string[]>(["lead.created"]);

  const load = useCallback(async () => {
    try {
      const data = await outboundWebhookApi.list();
      setEvents(data.events);
      setHooks(data.subscriptions.filter((h) => h.provider === provider));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleEvent = (key: string) =>
    setSelected((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));

  const add = async () => {
    setSaving(true);
    try {
      await outboundWebhookApi.create({ name: name.trim() || `${copy.name} hook`, provider, url: url.trim(), events: selected });
      toast.success("Connected. Send a test to see it in " + copy.name + ".");
      setName("");
      setUrl("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (hook: OutboundWebhook, active: boolean) => {
    try {
      await outboundWebhookApi.update(hook.id, { is_active: active });
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const sendTest = async (hook: OutboundWebhook) => {
    setTesting(hook.id);
    try {
      const result = await outboundWebhookApi.test(hook.id);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setTesting(null);
    }
  };

  const copySecret = async (hook: OutboundWebhook) => {
    await navigator.clipboard.writeText(hook.secret);
    setCopied(hook.id);
    setTimeout(() => setCopied(null), 1500);
  };

  const remove = async () => {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await outboundWebhookApi.remove(toRemove.id);
      toast.success("Webhook deleted");
      setToRemove(null);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setRemoving(false);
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
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id={copy.logo} className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">{copy.name}</h1>
            <p className="text-text-secondary text-sm">Send new leads, stage changes and meetings from LeadBajaar to {copy.name}.</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Add a connection</h2>
            <p className="text-xs text-text-secondary mt-1">
              <strong>{copy.trigger}.</strong> {copy.where}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Name</Label>
              <Input placeholder="e.g. Add leads to my CRM sheet" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-bold">{copy.name} webhook URL</Label>
              <Input placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold">Send when</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {events.map((e) => (
                <label key={e.key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={selected.includes(e.key)} onCheckedChange={() => toggleEvent(e.key)} />
                  {e.label}
                </label>
              ))}
            </div>
            <p className="text-xs text-text-tertiary">Leads brought in by a file import are not sent.</p>
          </div>

          <Button onClick={add} disabled={saving || !url.trim() || selected.length === 0} className="bg-primary hover:bg-primary text-white font-bold">
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
            Connect
          </Button>
        </div>

        {hooks.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Connections</h2>
            {hooks.map((hook) => (
              <div key={hook.id} className="bg-card border border-border rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{hook.name}</p>
                    <p className="text-xs text-text-secondary truncate">{hook.url}</p>
                    <p className="text-xs text-text-tertiary mt-1">
                      {hook.events.map((k) => events.find((e) => e.key === k)?.label ?? k).join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-text-secondary">{hook.is_active ? "On" : "Off"}</span>
                    <Switch checked={hook.is_active} onCheckedChange={(v) => setActive(hook, v)} />
                  </div>
                </div>

                {hook.last_error && (
                  <div className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-px" />
                    <span>
                      {hook.last_error}
                      {!hook.is_active && " It was switched off after repeated failures. Fix the address and turn it on again."}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => sendTest(hook)} disabled={testing === hook.id}>
                    {testing === hook.id ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Send className="h-3.5 w-3.5 mr-1.5" />}
                    Send test
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => copySecret(hook)} title="Used to check that a request really came from LeadBajaar (X-LeadBajaar-Signature)">
                    {copied === hook.id ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                    Copy signing secret
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setToRemove(hook)}>
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-muted border border-border rounded-xl p-5 text-sm text-text-secondary space-y-1">
          <p className="font-semibold text-foreground">Want {copy.name} to add leads into LeadBajaar instead?</p>
          <p>
            Use the incoming webhook address on the{" "}
            <button className="underline text-info" onClick={() => router.push("/integrations/webhooks")}>
              General Webhook
            </button>{" "}
            page as the destination of your {copy.name} action.
          </p>
        </div>

        <DeleteConfirmationModal
          isOpen={!!toRemove}
          onOpenChange={(open) => !open && setToRemove(null)}
          onConfirm={remove}
          isLoading={removing}
          title="Delete webhook"
          description={`${copy.name} will stop receiving events from LeadBajaar.`}
          confirmText="Delete"
        />
      </div>
    </RoleGuard>
  );
}
