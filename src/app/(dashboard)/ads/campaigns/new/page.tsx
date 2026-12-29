"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, ArrowLeft, ArrowRight, Check, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { getAdAccounts, createCampaign, createAdSet, createAd, uploadAdImage } from "@/lib/api/ads.api";
import { integrationApi } from "@/lib/api/integrations.api";
import { AdAccount } from "@/lib/api/types/ads.types";
import { adImageHash } from "@/lib/adImageHash";
import { explainMetaError, AdStage, MetaErrorExplanation } from "@/lib/metaErrorExplanation";
import { ErrorDialog } from "@/components/ui/ErrorDialog";

// Meta: a lead ad's button may only be one of these.
const CALL_TO_ACTIONS = [
  ["SIGN_UP", "Sign up"], ["APPLY_NOW", "Apply now"], ["GET_QUOTE", "Get quote"],
  ["LEARN_MORE", "Learn more"], ["SUBSCRIBE", "Subscribe"], ["DOWNLOAD", "Download"],
];
const COUNTRIES = [
  ["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["AE", "United Arab Emirates"],
  ["AU", "Australia"], ["CA", "Canada"], ["SG", "Singapore"], ["SA", "Saudi Arabia"],
];

export default function CreateCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [failure, setFailure] = useState<MetaErrorExplanation | null>(null);
  
  // Data
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  
  // Form State
  const [adAccountId, setAdAccountId] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [category, setCategory] = useState("NONE");
  const [country, setCountry] = useState("IN"); // where the ad is shown (Meta needs at least one country)
  
  const [adSetName, setAdSetName] = useState("");
  const [dailyBudget, setDailyBudget] = useState(500); // UI amount
  const [pageId, setPageId] = useState("");
  const [formId, setFormId] = useState("");
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(65);
  
  const [adName, setAdName] = useState("");
  const [primaryText, setPrimaryText] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [cta, setCta] = useState("SIGN_UP");
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const accs = await getAdAccounts();
        setAdAccounts(accs);
        if (accs.length > 0) setAdAccountId(accs[0].id);
        
        const pgs = await integrationApi.getMetaPages();
        // The API answers { pages: [...] } (or { error } when Facebook is not connected).
        const list = pgs?.pages ?? pgs?.data;
        if (Array.isArray(list)) setPages(list);
        if (pgs?.status === 'error') toast.error(pgs.error || "Connect Facebook first");
      } catch (err: any) {
        toast.error(err.message || "Failed to load initial data");
      }
    }
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!pageId) return;
    async function loadForms() {
      try {
        const result = await integrationApi.getMetaPageForms(pageId);
        const list = result?.forms ?? result?.data;
        setForms(Array.isArray(list) ? list : []);
      } catch (err: any) {
        toast.error("Failed to load forms");
      }
    }
    loadForms();
  }, [pageId]);

  const handleSubmit = async () => {
    if (!adAccountId) return toast.error("Select an Ad Account");
    const missing = [
      [campaignName, "Campaign name"], [adSetName, "Ad set name"], [adName, "Ad name"],
      [dailyBudget > 0, "Daily budget"], [country, "Country"],
      [pageId, "Facebook Page"], [formId, "Lead Form"], [primaryText, "Primary text"], [imageFile, "Ad image"],
    ].filter(([value]) => !value).map(([, label]) => label as string);
    if (missing.length) {
      return toast.error(`Still needed: ${missing.join(", ")}`);
    }
    // missing is empty, so the image is set
    const image = imageFile as File;

    // Meta does not allow age targeting for credit, employment and housing ads.
    const special = category !== "NONE";

    let stage: AdStage = "campaign";
    setIsLoading(true);
    try {
      // 1. Create Campaign
      toast.loading("Creating Campaign...", { id: "create-progress" });
      const campResult = await createCampaign(adAccountId, {
        name: campaignName,
        objective: "OUTCOME_LEADS",
        status: "PAUSED",
        // Meta requires this field: an empty list when the ad is not in a special category.
        special_ad_categories: special ? [category] : [],
        ...(special ? { special_ad_category_country: [country] } : {}),
      });
      const campaignId = campResult.campaign_id || campResult.id;

      // 2. Create Ad Set
      stage = "adset";
      toast.loading("Creating Ad Set...", { id: "create-progress" });
      const adSetResult = await createAdSet(adAccountId, {
        campaign_id: campaignId,
        name: adSetName,
        daily_budget: Math.round(dailyBudget * 100), // Meta wants the smallest currency unit (paise, cents)
        billing_event: "IMPRESSIONS",
        optimization_goal: "LEAD_GENERATION",
        bid_strategy: "LOWEST_COST_WITHOUT_CAP",
        destination_type: "ON_AD",
        promoted_object: { page_id: pageId },
        targeting: {
          geo_locations: { countries: [country] },
          ...(special ? {} : { age_min: ageMin, age_max: ageMax }),
        },
      });
      const adSetId = adSetResult.adset_id || adSetResult.id;

      // 3. Upload Image
      stage = "image";
      toast.loading("Uploading Ad Image...", { id: "create-progress" });
      const imageResult = await uploadAdImage(adAccountId, image);
      const imageHash = adImageHash(imageResult);

      if (!imageHash) throw new Error("Failed to get image hash");

      // 4. Create Ad (and Creative)
      stage = "ad";
      toast.loading("Generating Creative and Ad...", { id: "create-progress" });
      await createAd(adAccountId, {
        adset_id: adSetId,
        name: adName,
        creative: {
          name: `${adName} - Creative`,
          page_id: pageId,
          form_id: formId,
          image_hash: imageHash,
          message: primaryText,
          headline,
          ...(description ? { description } : {}),
          call_to_action: cta,
          link: "https://fb.me/", // Meta: a lead ad's link can only be https://fb.me/
        }
      });

      toast.success("Campaign created successfully!", { id: "create-progress" });
      router.push("/ads/campaigns");
    } catch (err: any) {
      toast.dismiss("create-progress");
      setFailure(explainMetaError(err.message, stage));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-full p-6 space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Create Lead Campaign"
        description="Launch a new lead generation campaign on Meta"
        breadcrumbs={
          <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-1 text-sm text-text-secondary hover:text-foreground transition-colors p-0 h-auto w-auto hover:bg-transparent">
            <ArrowLeft className="h-4 w-4" /> Back to Campaigns
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Steps */}
        <div className="col-span-1 space-y-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`flex items-center gap-3 p-3 rounded-lg border ${step === s ? "border-purple bg-purple-bg text-purple" : step > s ? "border-success-border bg-success-bg text-success" : "border-border bg-muted text-text-tertiary"}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? "bg-purple text-white" : step > s ? "bg-success text-white" : "bg-secondary text-text-secondary"}`}>
                {step > s ? <Check className="w-3 h-3" /> : s}
              </div>
              <span className="font-semibold text-sm">
                {s === 1 ? "Campaign" : s === 2 ? "Ad Set" : "Ad & Creative"}
              </span>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="col-span-3 rounded-[var(--r-lg)] border border-border bg-card shadow-sm p-6">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-bold text-foreground">Campaign Details</h2>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Ad Account</label>
                <select value={adAccountId} onChange={e => setAdAccountId(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                  {adAccounts.map(a => <option key={a.id} value={a.id}>{a.name || a.id}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Campaign Name</label>
                <Input value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="e.g. Summer Lead Gen" className="border-border  bg-card" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Special Ad Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                  <option value="NONE">None</option>
                  <option value="CREDIT">Credit</option>
                  <option value="EMPLOYMENT">Employment</option>
                  <option value="HOUSING">Housing</option>
                  <option value="ISSUES_ELECTIONS_POLITICS">Social issues, elections or politics</option>
                </select>
                <p className="text-xs text-text-secondary">Required if advertising credit, employment, housing, or social issues.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-bold text-foreground">Ad Set Details</h2>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Ad Set Name</label>
                <Input value={adSetName} onChange={e => setAdSetName(e.target.value)} placeholder="e.g. US 18-65+" className="border-border  bg-card" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Daily Budget (amount in local currency, e.g. INR)</label>
                <Input type="number" value={dailyBudget} onChange={e => setDailyBudget(Number(e.target.value))} min={1} className="border-border  bg-card" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Country to show the ad in</label>
                <select value={country} onChange={e => setCountry(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                  {COUNTRIES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
                <p className="text-xs text-text-secondary">Meta needs at least one country to run an ad.</p>
              </div>
              {category !== "NONE" && (
                <p className="text-xs text-warning">Meta does not allow age targeting for this special ad category, so the age range is not sent.</p>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-foreground">Min Age</label>
                  <Input type="number" value={ageMin} onChange={e => setAgeMin(Number(e.target.value))} min={18} max={65} disabled={category !== "NONE"} className="border-border  bg-card" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-foreground">Max Age</label>
                  <Input type="number" value={ageMax} onChange={e => setAgeMax(Number(e.target.value))} min={18} max={65} disabled={category !== "NONE"} className="border-border  bg-card" />
                </div>
              </div>

              <div className="space-y-1 pt-4 border-t border-border">
                <label className="text-sm font-semibold text-foreground">Facebook Page</label>
                <select value={pageId} onChange={e => setPageId(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                  <option value="">Select a Page...</option>
                  {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {pageId && (
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-foreground">Lead Form</label>
                  <select value={formId} onChange={e => setFormId(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                    <option value="">Select a Form...</option>
                    {forms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                  {forms.length === 0 && <p className="text-xs text-warning">No forms found for this page. Create one in Meta Business Suite.</p>}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-bold text-foreground">Ad & Creative</h2>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Ad Name</label>
                <Input value={adName} onChange={e => setAdName(e.target.value)} placeholder="e.g. Lead Gen Ad 1" className="border-border  bg-card" />
              </div>
              
              <div className="space-y-1 pt-2">
                <label className="text-sm font-semibold text-foreground">Primary Text</label>
                <textarea 
                  value={primaryText} onChange={e => setPrimaryText(e.target.value)} 
                  placeholder="Tell people what you're offering..." 
                  className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  min-h-[80px] bg-card"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Headline</label>
                <Input value={headline} onChange={e => setHeadline(e.target.value)} placeholder="e.g. Get a Free Quote" className="border-border  bg-card" />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Description <span className="font-normal text-text-secondary">(optional)</span></label>
                <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="A short line under the headline" className="border-border  bg-card" />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-foreground">Button</label>
                <select value={cta} onChange={e => setCta(e.target.value)} className="w-full rounded-md border border-border p-2 text-sm focus:border-purple  bg-card">
                  {CALL_TO_ACTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>

              <div className="space-y-1 pt-2">
                <label className="text-sm font-semibold text-foreground">Image Upload</label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer bg-muted hover:bg-muted">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      {imageFile ? (
                        <>
                          <CheckCircle2 className="w-8 h-8 text-success mb-2" />
                          <p className="text-sm text-text-secondary">{imageFile.name}</p>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-8 h-8 text-text-tertiary mb-2" />
                          <p className="text-sm text-text-secondary"><span className="font-semibold">Click to upload</span></p>
                          <p className="text-xs text-text-tertiary">PNG, JPG or JPEG</p>
                        </>
                      )}
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                      if (e.target.files && e.target.files[0]) setImageFile(e.target.files[0]);
                    }} />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-border">
            <Button variant="outline" onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1 || isLoading}>
              Previous
            </Button>
            {step < 3 ? (
              <Button className="bg-purple hover:bg-purple text-white" onClick={() => setStep(s => Math.min(3, s + 1))}>
                Next Step <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button className="bg-success hover:bg-success text-white min-w-[120px]" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Launch Campaign"}
              </Button>
            )}
          </div>
        </div>
      </div>
      {failure && (
        <ErrorDialog
          isOpen
          onOpenChange={(open) => { if (!open) setFailure(null); }}
          title={failure.title}
          description={failure.description}
          action={failure.action}
          url={failure.url}
          refId={failure.refId}
        />
      )}
    </div>
  );
}
