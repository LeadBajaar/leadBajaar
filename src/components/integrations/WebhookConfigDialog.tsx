"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Trash2,
  Plus,
  Webhook,
  CheckCircle2,
  ArrowDownToLine,
  ArrowRight,
  Send,
  ClipboardCopy,
  Loader2,
  Play,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { PUBLIC_API_BASE_URL } from '@/lib/config'

interface WebhookMapping {
  sourceField: string;
  targetField: string;
}

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  isActive: boolean;
  mapping: WebhookMapping[];
  /** What it reports: a new lead (the default) or a payment for a lead already in the CRM. */
  kind?: "lead" | "payment";
  uuid?: string;
  secret?: string;
  webhook_secret?: string;
  enrichment?: {
    enabled: boolean;
    url: string;
    method: string;
    headers: { key: string; value: string }[];
  };
}

interface WebhookConfigDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  webhookId: string | null;
  webhooks: WebhookConfig[];
  newWebhook: Partial<WebhookConfig>;
  setNewWebhook: React.Dispatch<React.SetStateAction<Partial<WebhookConfig>>>;
  setWebhooks: React.Dispatch<React.SetStateAction<WebhookConfig[]>>;
  isConnecting: boolean;
  isListening: boolean;
  availableFields: { key: string; value: any }[];
  onSave: (id: string) => Promise<void>;
  onAdd: () => Promise<void>;
  startListening: (id: string) => Promise<void>;
  addFieldMapping: (id: string) => void;
  updateFieldMapping: (id: string, index: number, field: "sourceField" | "targetField", value: string) => void;
  removeFieldMapping: (id: string, index: number) => void;
}

export function WebhookConfigDialog({
  isOpen,
  onOpenChange,
  webhookId,
  webhooks,
  newWebhook,
  setNewWebhook,
  setWebhooks,
  isConnecting,
  isListening,
  availableFields,
  onSave,
  onAdd,
  startListening,
  addFieldMapping,
  updateFieldMapping,
  removeFieldMapping,
}: WebhookConfigDialogProps) {
  const { toast } = useToast();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    toast({ title: "URL Copied!", description: "Paste this into your external service (e.g. n8n, Zapier)." });
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCopySecret = (secret: string) => {
    navigator.clipboard.writeText(secret);
    setCopiedSecret(true);
    toast({ title: "Secret Copied!" });
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const activeWebhook = (webhookId ? webhooks.find((w) => w.id === webhookId) : null) || (isOpen && !webhookId ? newWebhook : null);
  const mapping = activeWebhook?.mapping || [];

  const handleCancel = () => {
    onOpenChange(false);
  };

  const handleAction = async () => {
    if (webhookId) {
      await onSave(webhookId);
      onOpenChange(false);
    } else {
      await onAdd();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
 "flex flex-col p-0 overflow-hidden border border-border bg-card rounded-2xl shadow-2xl",
        webhookId ? "sm:max-w-[700px] h-[85vh] max-h-[750px]" : "sm:max-w-[480px] h-auto max-h-[85vh]"
      )}>
        {/* Header */}
        <div className="bg-muted border-b border-border px-6 py-5 shrink-0">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-info-bg border border-info-border flex items-center justify-center text-info ">
                <Webhook className="h-4.5 w-4.5" />
              </div>
              <div>
                <span>{webhookId ? "Edit Webhook" : "Create New Webhook"}</span>
                {webhookId && activeWebhook?.name && (
                  <span className="ml-2 text-xs font-normal text-text-secondary ">
                    ({activeWebhook.name})
                  </span>
                )}
              </div>
            </DialogTitle>
            <DialogDescription className="text-xs text-text-secondary mt-1 ml-12">
              {webhookId
                ? "Configure webhook payload mappings, security secrets, and data endpoints."
                : "Enter a name to create a new webhook endpoint."}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 custom-scrollbar space-y-4">
          {webhookId && activeWebhook ? (
            <Tabs defaultValue="incoming" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-5 bg-muted p-1 rounded-xl">
                <TabsTrigger
                  value="incoming"
                  className="gap-2 rounded-lg text-xs font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:text-foreground dark:data-[state=active]:text-white shadow-2xs"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" /> Receive Leads (Inbound)
                </TabsTrigger>
                <TabsTrigger
                  value="outgoing"
                  className="gap-2 rounded-lg text-xs font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-shell-bg data-[state=active]:text-foreground dark:data-[state=active]:text-white shadow-2xs"
                >
                  <Send className="h-3.5 w-3.5" /> Dispatch Leads (Outbound)
                </TabsTrigger>
              </TabsList>

              {/* Inbound Tab */}
              <TabsContent value="incoming" className="space-y-5 focus-visible:outline-none">
                {/* Receiver URL Box */}
                <div className="p-4 bg-muted rounded-2xl border border-border space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      RECEIVER WEBHOOK URL
                    </Label>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-success ">
                      <span className="h-2 w-2 rounded-full bg-success animate-pulse" /> Active Endpoint
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs p-2.5 bg-card border border-border rounded-xl flex-1 font-mono text-foreground break-all select-all shadow-2xs">
                      {`${PUBLIC_API_BASE_URL}/webhooks/incoming/${activeWebhook.uuid || ''}`}
                    </code>
                    <Button
                      variant="outline"
                      className={cn(
 "shrink-0 h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer",
                        copiedUrl
                          ? "bg-success-bg text-success border-success-border "
                          : "bg-card border-border hover:bg-muted text-foreground "
                      )}
                      onClick={() => handleCopyUrl(`${PUBLIC_API_BASE_URL}/webhooks/incoming/${activeWebhook.uuid || ''}`)}
                    >
                      {copiedUrl ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-success" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-4 w-4" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="flex items-start gap-2 pt-1">
                    <div className="h-4 w-4 rounded-sm bg-info-bg text-info flex items-center justify-center shrink-0 mt-0.5">
                      <Play className="h-2.5 w-2.5" />
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Send a POST request with JSON payload to this URL. The system will automatically parse and route incoming leads.
                    </p>
                  </div>
                </div>

                {/* Data Enrichment Box */}
                <div className="p-4 bg-muted rounded-2xl border border-border flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-foreground ">Data Enrichment (HubSpot / CRM)</h4>
                    <p className="text-xs text-text-secondary ">
                      Fetch full contact object details using <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">objectId</code> from incoming webhook payload.
                    </p>
                  </div>
                  <Switch
                    checked={activeWebhook.enrichment?.enabled || false}
                    onCheckedChange={(checked) => {
                      setWebhooks((prev) =>
                        prev.map((w) =>
                          w.id === webhookId
                            ? {
                                ...w,
                                enrichment: {
                                  url: "",
                                  method: "POST",
                                  headers: [],
                                  ...(w.enrichment || {}),
                                  enabled: checked,
                                },
                              }
                            : w
                        )
                      );
                    }}
                  />
                </div>

                {/* What the webhook reports */}
                {webhookId && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground ">What does this webhook report?</Label>
                    <Select
                      value={activeWebhook.kind === "payment" ? "payment" : "lead"}
                      onValueChange={(kind) => setWebhooks((prev) => prev.map((w) => (w.id === webhookId ? { ...w, kind: kind as "lead" | "payment" } : w)))}
                    >
                      <SelectTrigger className="h-8.5 bg-card border-border rounded-xl text-xs font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position="popper" className="z-[200] bg-card border-border ">
                        <SelectItem value="lead" className="text-xs">A new lead</SelectItem>
                        <SelectItem value="payment" className="text-xs">A payment for an existing lead</SelectItem>
                      </SelectContent>
                    </Select>
                    {activeWebhook.kind === "payment" && (
                      <p className="text-xs text-text-secondary ">
                        Map the customer&apos;s phone (or email) and the amount paid, in rupees, to <strong>Deal Value</strong>. The payment is added to the lead, and workflows with a Payment received trigger start. No lead is created or moved. Set your payment gateway to call this only when a payment succeeds.
                      </p>
                    )}
                  </div>
                )}

                {/* Mapping Section */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-foreground ">Incoming Data Mapping</h4>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Map incoming JSON properties to CRM fields (supports dot notation like <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">data.customer.email</code>).
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startListening(webhookId)}
                      disabled={isListening}
                      className={cn(
 "h-8 text-xs font-semibold rounded-xl border transition-all cursor-pointer shadow-2xs",
                        isListening
                          ? "bg-warning-bg text-warning border-warning-border "
                          : "bg-info-bg hover:bg-info-bg text-info border-info-border "
                      )}
                    >
                      {isListening ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Listening...
                        </>
                      ) : (
                        <>
                          <Zap className="h-3.5 w-3.5 mr-1.5" /> Auto-Detect Fields
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="space-y-2.5">
                    {mapping.length > 0 ? (
                      <div className="grid gap-2">
                        {mapping.map((map, index) => (
                          <div
                            key={index}
                            className="group flex gap-2.5 items-center bg-muted p-2.5 rounded-xl border border-border "
                          >
                            <div className="flex-1 space-y-1">
                              <Label className="text-xs font-bold text-text-secondary ml-1">
                                JSON PAYLOAD FIELD
                              </Label>
                              {availableFields.length > 0 ? (
                                <Select
                                  value={map.sourceField}
                                  onValueChange={(val) => updateFieldMapping(webhookId, index, "sourceField", val)}
                                >
                                  <SelectTrigger className="h-8.5 bg-card border-border rounded-xl font-mono text-xs">
                                    <SelectValue placeholder="Select field from payload" />
                                  </SelectTrigger>
                                  <SelectContent position="popper" className="z-[200] [--select-max:260px] bg-card border-border ">
                                    {availableFields.map((f) => {
                                      const preview = f.value === null ? "null" : f.value === "" ? "(empty)" : String(f.value);
                                      const truncated = preview.length > 60 ? preview.slice(0, 57) + "..." : preview;
                                      return (
                                        <SelectItem key={f.key} value={f.key} className="text-xs cursor-pointer">
                                          <div className="flex flex-col gap-0.5 py-0.5">
                                            <span className="font-mono font-semibold text-foreground ">{f.key}</span>
                                            <span className="text-xs text-text-tertiary font-mono truncate max-w-[260px]">
                                              = {truncated}
                                            </span>
                                          </div>
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Input
                                  className="h-8.5 bg-card border-border rounded-xl font-mono text-xs placeholder:text-text-tertiary"
                                  placeholder="e.g. data.email or user_phone"
                                  value={map.sourceField}
                                  onChange={(e) => updateFieldMapping(webhookId, index, "sourceField", e.target.value)}
                                />
                              )}
                            </div>

                            <div className="shrink-0 pt-4.5">
                              <ArrowRight className="h-4 w-4 text-text-tertiary" />
                            </div>

                            <div className="flex-1 space-y-1">
                              <Label className="text-xs font-bold text-text-secondary ml-1">
                                CRM DESTINATION FIELD
                              </Label>
                              <Select
                                value={map.targetField}
                                onValueChange={(val) => updateFieldMapping(webhookId, index, "targetField", val)}
                              >
                                <SelectTrigger className="h-8.5 bg-card border-border rounded-xl text-xs font-medium">
                                  <SelectValue placeholder="Select CRM Field" />
                                </SelectTrigger>
                                <SelectContent position="popper" className="z-[200] bg-card border-border ">
                                  <SelectItem value="full_name" className="text-xs">Full Name</SelectItem>
                                  <SelectItem value="email" className="text-xs">Email</SelectItem>
                                  <SelectItem value="phone" className="text-xs">Phone</SelectItem>
                                  <SelectItem value="company" className="text-xs">Company</SelectItem>
                                  <SelectItem value="city" className="text-xs">City</SelectItem>
                                  <SelectItem value="profession" className="text-xs">Profession</SelectItem>
                                  <SelectItem value="deal_value" className="text-xs">Deal Value</SelectItem>
                                  <SelectItem value="notes" className="text-xs">Notes/Comments</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8.5 w-8.5 shrink-0 mt-4.5 rounded-xl text-text-tertiary hover:text-destructive hover:bg-destructive-bg transition-colors"
                              onClick={() => removeFieldMapping(webhookId, index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 border border-dashed border-border rounded-2xl bg-muted ">
                        <div className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center mx-auto mb-2 text-text-tertiary">
                          <Webhook className="h-4 w-4" />
                        </div>
                        <p className="text-xs font-semibold text-foreground ">No field mappings configured</p>
                        <p className="text-xs text-text-tertiary mt-0.5">Click &quot;Auto-Detect Fields&quot; or add mapping rows manually below.</p>
                      </div>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-dashed border-border bg-card hover:bg-muted text-foreground font-semibold h-9 rounded-xl text-xs transition-colors cursor-pointer"
                      onClick={() => addFieldMapping(webhookId)}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Field Mapping Row
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Outbound Tab */}
              <TabsContent value="outgoing" className="space-y-5 focus-visible:outline-none">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground ">Destination Dispatch URL</Label>
                    <Input
                      type="url"
                      className="h-9.5 bg-card border-border rounded-xl text-xs font-mono"
                      placeholder="https://your-server.com/api/leads-callback"
                      value={activeWebhook.url || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWebhooks((prev) => prev.map((w) => (w.id === webhookId ? { ...w, url: val } : w)));
                      }}
                    />
                    <p className="text-xs text-text-secondary ">
                      LeadBajaar will send an HTTP POST payload with lead data to this URL whenever a lead is created or updated.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-border bg-muted space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-bold flex items-center gap-1.5 text-foreground ">
                        <ShieldCheck className="h-4 w-4 text-info" /> HMAC SECURITY SIGNATURE SECRET
                      </Label>
                      <Button
                        variant="outline"
                        className={cn(
 "h-8.5 px-3.5 text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs",
                          copiedSecret
                            ? "bg-success-bg text-success border-success-border "
                            : "bg-card border-border hover:bg-muted text-foreground "
                        )}
                        onClick={() => handleCopySecret(activeWebhook.webhook_secret || activeWebhook.secret || "")}
                      >
                        {copiedSecret ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCopy className="h-3.5 w-3.5" />
                            <span>Copy Secret</span>
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-card p-2.5 rounded-xl border border-border font-mono text-xs truncate select-all text-foreground shadow-2xs">
                      {activeWebhook.webhook_secret || activeWebhook.secret || "Auto-generated upon save"}
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Outgoing payloads are signed using HMAC-SHA256. Use this secret to verify the <code className="font-mono text-xs bg-secondary px-1 py-0.5 rounded">X-LeadBajaar-Signature</code> header on your server.
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          ) : (

            <div className="space-y-5 py-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground ">Webhook Name</Label>
                <Input
                  className="h-10 bg-card border-border rounded-xl text-xs"
                  value={newWebhook.name || ""}
                  onChange={(e) => setNewWebhook((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Website Contact Form, Zapier Lead Receiver, n8n Automation"
                />
                <p className="text-xs text-text-secondary ">Choose a clear, descriptive name to identify this lead stream.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground ">Destination URL <span className="text-text-tertiary font-normal">(Optional)</span></Label>
                <Input
                  type="url"
                  className="h-10 bg-card border-border rounded-xl text-xs font-mono"
                  value={newWebhook.url || ""}
                  onChange={(e) => setNewWebhook((prev) => ({ ...prev, url: e.target.value }))}
                  placeholder="https://your-domain.com/webhook-receiver"
                />
                <p className="text-xs text-text-secondary ">Leave blank if you are only receiving leads into LeadBajaar CRM.</p>
              </div>

              
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="shrink-0 px-6 py-4 bg-muted border-t border-border flex items-center justify-end gap-2.5">
          <Button
            variant="ghost"
            className="rounded-xl font-semibold text-text-secondary hover:text-foreground text-xs cursor-pointer"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            className="rounded-xl bg-shell-bg hover:bg-shell-bg text-white font-bold text-xs px-6 py-2.5 shadow-xs cursor-pointer"
            onClick={handleAction}
            disabled={isConnecting || (!webhookId && !newWebhook.name?.trim())}
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {webhookId ? "Saving Changes..." : "Creating Webhook..."}
              </>
            ) : (
              webhookId ? "Save Changes" : "Create Webhook"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
