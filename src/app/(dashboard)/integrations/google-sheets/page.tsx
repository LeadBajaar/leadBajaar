"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Loader2, Plus, Trash2, Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { BrandLogo } from "@/components/integrations/BrandLogos";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { RoleGuard } from "@/components/RoleGuard";
import { googleIntegrationApi, googleSheetsApi, GoogleSheetsOverview, GoogleSheetSync } from "@/lib/api";

type Mode = "existing" | "new";

export default function GoogleSheetsPage() {
  const router = useRouter();
  const [overview, setOverview] = useState<GoogleSheetsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState<Mode>("existing");
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("LeadBajaar Leads");
  const [tab, setTab] = useState("Leads");
  const [columns, setColumns] = useState<string[]>([]);
  const [toRemove, setToRemove] = useState<GoogleSheetSync | null>(null);
  const [removing, setRemoving] = useState(false);
  const [askDisconnectGoogle, setAskDisconnectGoogle] = useState(false);
  const [disconnectingGoogle, setDisconnectingGoogle] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await googleSheetsApi.overview();
      setOverview(data);
      setColumns((current) => (current.length ? current : data.default_columns));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const connectGoogle = async () => {
    setConnecting(true);
    try {
      window.location.href = await googleIntegrationApi.getConnectUrl("sheets");
    } catch (error) {
      toast.error((error as Error).message);
      setConnecting(false);
    }
  };

  const toggleColumn = (key: string) =>
    setColumns((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));

  const canSave = columns.length > 0 && (mode === "new" ? title.trim() !== "" : link.trim() !== "");

  const addSheet = async () => {
    setSaving(true);
    try {
      const ordered = overview!.available_columns.map((c) => c.key).filter((k) => columns.includes(k));
      await googleSheetsApi.connect(
        mode === "new"
          ? { create_new: true, title: title.trim(), sheet_name: tab.trim() || "Leads", columns: ordered }
          : { spreadsheet: link.trim(), sheet_name: tab.trim() || "Leads", columns: ordered }
      );
      toast.success("Sheet connected. New leads will appear as rows.");
      setLink("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (sync: GoogleSheetSync, active: boolean) => {
    try {
      await googleSheetsApi.setActive(sync.id, active);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const exportAll = async (sync: GoogleSheetSync) => {
    try {
      toast.success(await googleSheetsApi.exportLeads(sync.id));
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const remove = async () => {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await googleSheetsApi.remove(toRemove.id);
      toast.success("Sheet disconnected");
      setToRemove(null);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setRemoving(false);
    }
  };

  const disconnectGoogle = async () => {
    setDisconnectingGoogle(true);
    try {
      await googleIntegrationApi.disconnectFeature("sheets");
      toast.success("Google Sheets disconnected");
      window.dispatchEvent(new Event("integrationsUpdated"));
      setAskDisconnectGoogle(false);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setDisconnectingGoogle(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-text-tertiary" />
      </div>
    );
  }

  const ready = overview?.google_connected && overview.sheets_access;

  return (
    <RoleGuard allowedFeatures={["integrations"]}>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/integrations")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <BrandLogo id="google_sheets" className="w-10 h-10" />
          <div>
            <h1 className="text-2xl font-bold">Google Sheets</h1>
            <p className="text-text-secondary text-sm">Every new lead is added as a row in your spreadsheet.</p>
          </div>
        </div>

        {/* Step 1: Google access */}
        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between gap-4">
          {ready ? (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>
                Connected as <strong>{overview?.email}</strong>
              </span>
            </div>
          ) : (
            <div className="text-sm text-text-secondary">
              {overview?.google_connected
                ? "Your Google account is connected, but it has not allowed access to Google Sheets yet."
                : "Connect your Google account and allow access to Google Sheets."}
            </div>
          )}
          {ready && (
            <Button variant="outline" size="sm" onClick={() => setAskDisconnectGoogle(true)} className="shrink-0 text-destructive hover:text-destructive">
              Disconnect Google Sheets
            </Button>
          )}
          {!ready && (
            <Button onClick={connectGoogle} disabled={connecting} className="bg-primary hover:bg-primary text-white font-bold shrink-0">
              {connecting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Connect Google
            </Button>
          )}
        </div>

        {/* Step 2: add a sheet */}
        {ready && (
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold">Add a sheet</h2>

            <div className="flex gap-2">
              {(["existing", "new"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    mode === m ? "bg-shell-bg text-white border-shell-bg" : "bg-card text-text-secondary border-border hover:bg-muted"
                  }`}
                >
                  {m === "existing" ? "Use an existing sheet" : "Create a new sheet"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mode === "existing" ? (
                <div className="sm:col-span-2 space-y-1.5">
                  <Label className="text-xs font-bold">Spreadsheet link</Label>
                  <Input placeholder="https://docs.google.com/spreadsheets/d/..." value={link} onChange={(e) => setLink(e.target.value)} />
                  <p className="text-xs text-text-tertiary">The Google account above must be able to edit it.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">Spreadsheet name</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tab name</Label>
                <Input value={tab} onChange={(e) => setTab(e.target.value)} />
                <p className="text-xs text-text-tertiary">Created if it does not exist.</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold">Columns</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {overview!.available_columns.map((c) => (
                  <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={columns.includes(c.key)} onCheckedChange={() => toggleColumn(c.key)} />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>

            <Button onClick={addSheet} disabled={saving || !canSave} className="bg-primary hover:bg-primary text-white font-bold">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              Connect sheet
            </Button>
          </div>
        )}

        {/* Connected sheets */}
        {overview && overview.syncs.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Connected sheets</h2>
            {overview.syncs.map((sync) => (
              <div key={sync.id} className="bg-card border border-border rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <a href={sync.url} target="_blank" rel="noreferrer" className="font-semibold hover:underline inline-flex items-center gap-1.5">
                      <span className="truncate">{sync.title || "Spreadsheet"}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Tab “{sync.sheet_name}” · {sync.rows_synced} {sync.rows_synced === 1 ? "row" : "rows"} added
                      {sync.last_synced_at && ` · last ${new Date(sync.last_synced_at).toLocaleString()}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-text-secondary">{sync.is_active ? "Syncing" : "Paused"}</span>
                    <Switch checked={sync.is_active} onCheckedChange={(v) => toggle(sync, v)} />
                  </div>
                </div>

                {sync.last_error && (
                  <div className="flex items-start gap-2 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-px" />
                    <span>{sync.last_error}</span>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => exportAll(sync)} disabled={!sync.is_active}>
                    <Upload className="h-3.5 w-3.5 mr-1.5" /> Send existing leads
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setToRemove(sync)}>
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Disconnect
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <DeleteConfirmationModal
          isOpen={askDisconnectGoogle}
          onOpenChange={setAskDisconnectGoogle}
          onConfirm={disconnectGoogle}
          isLoading={disconnectingGoogle}
          title="Disconnect Google Sheets"
          description="LeadBajaar stops adding leads to your spreadsheets. Your sheet links are kept, and the spreadsheets and their rows stay as they are. Your other Google features keep working."
          confirmText="Disconnect"
        />

        <DeleteConfirmationModal
          isOpen={!!toRemove}
          onOpenChange={(open) => !open && setToRemove(null)}
          onConfirm={remove}
          isLoading={removing}
          title="Disconnect sheet"
          description="New leads will stop being added. The spreadsheet and its rows stay as they are."
          confirmText="Disconnect"
        />
      </div>
    </RoleGuard>
  );
}
