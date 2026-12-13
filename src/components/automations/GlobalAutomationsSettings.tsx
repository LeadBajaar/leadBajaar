'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { AlertCircle, Loader2, CheckCircle2 } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { integrationApi, companyApi } from '@/lib/api'

export default function GlobalAutomationsSettings() {
  const { toast } = useToast()
  const [welcomeSettings, setWelcomeSettings] = useState({
    whatsapp_welcome_enabled: false,
    whatsapp_welcome_message: '',
    whatsapp_mode: 'cloud',
    whatsapp_welcome_template_id: '',
    whatsapp_meeting_enabled: false,
    whatsapp_meeting_message: '',
    whatsapp_meeting_mode: 'cloud',
    whatsapp_meeting_template_id: '',
    stage_email_enabled: false
  })
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [templates, setTemplates] = useState<any[]>([])
  const [waConnected, setWaConnected] = useState(false)
  const [payperwaConnected, setPayperwaConnected] = useState(false)
  
  useEffect(() => {
    fetchAccountsAndTemplates()
    fetchWelcomeSettings()
  }, [])

  const fetchAccountsAndTemplates = async () => {
    try {
      let combinedTemplates: any[] = []
      
      try {
        const responseWA = await integrationApi.getWhatsAppAccounts()
        if (responseWA.accounts && responseWA.accounts.length > 0) {
          setWaConnected(true)
          const waTemplates = responseWA.accounts[0].templates || []
          combinedTemplates = [...combinedTemplates, ...waTemplates.map((t: any) => ({ ...t, provider: 'cloud' }))]
        }
      } catch (e) {
        console.error("Failed to fetch WhatsApp templates", e)
      }

      try {
        const responsePP = await integrationApi.getPayperwaAccounts()
        if (responsePP.accounts && responsePP.accounts.length > 0) {
          setPayperwaConnected(true)
          const ppTemplates = responsePP.accounts[0].templates || []
          combinedTemplates = [...combinedTemplates, ...ppTemplates.map((t: any) => ({ ...t, provider: 'payperwa' }))]
        }
      } catch (e) {
        // Silently catch so we don't throw console errors when they just haven't connected yet
      }

      setTemplates(combinedTemplates)
    } catch (error) {
      console.error('Failed to fetch accounts and templates', error)
    }
  }

  const fetchWelcomeSettings = async () => {
    try {
      const settings = await companyApi.getSettings()
      setWelcomeSettings({
        whatsapp_welcome_enabled: settings.whatsapp_welcome_enabled || false,
        whatsapp_welcome_message: settings.whatsapp_welcome_message || '',
        whatsapp_mode: settings.whatsapp_mode || 'cloud',
        whatsapp_welcome_template_id: settings.whatsapp_welcome_template_id || '',
        whatsapp_meeting_enabled: settings.whatsapp_meeting_enabled || false,
        whatsapp_meeting_message: settings.whatsapp_meeting_message || '',
        whatsapp_meeting_mode: settings.whatsapp_meeting_mode || 'cloud',
        whatsapp_meeting_template_id: settings.whatsapp_meeting_template_id || '',
        stage_email_enabled: settings.stage_email_enabled || false
      })
    } catch (error) {
      console.error('Failed to fetch welcome settings', error)
    }
  }

  const saveWelcomeSettings = async (settingsToSave = welcomeSettings) => {
    try {
      setIsSavingSettings(true)
      await companyApi.updateSettings(settingsToSave)
      toast({
        title: "Success",
        description: "Automation settings saved successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save settings",
        variant: "destructive",
      })
    } finally {
      setIsSavingSettings(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between p-6 bg-muted rounded-2xl border border-border transition-all hover:shadow-md hover:group">
        <div className="space-y-1">
          <Label className="text-base font-bold text-foreground group-hover:text-primary transition-colors">Welcome Message Automation</Label>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md">Automatically trigger a personalized WhatsApp message immediately when a new lead enters your pipeline.</p>
        </div>
        <Switch
          checked={welcomeSettings.whatsapp_welcome_enabled}
          onCheckedChange={(checked) => {
            const newSettings = { ...welcomeSettings, whatsapp_welcome_enabled: checked };
            setWelcomeSettings(newSettings);
            saveWelcomeSettings(newSettings);
          }}
          className="data-[state=checked]:bg-primary shadow-sm"
        />
      </div>

      {welcomeSettings.whatsapp_welcome_enabled && (
        <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-500 p-6 rounded-2xl border border-brand-soft dark:border-brand-soft bg-card ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-[0.2em] text-text-tertiary">Integration Provider</Label>
              <Select 
                value={welcomeSettings.whatsapp_mode} 
                onValueChange={(val: any) => setWelcomeSettings(prev => ({ ...prev, whatsapp_mode: val }))}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted border-none ring-1 ring-border    focus:border-info font-medium transition-all">
                  <SelectValue placeholder="Select Provider" />
                </SelectTrigger>
                 <SelectContent className="rounded-xl border-border ">
                  <SelectItem value="cloud" className="focus:bg-info-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">WhatsApp Cloud API</span>
                        {!waConnected && <Badge variant="secondary" className="text-xs h-4 px-1.5 py-0 bg-muted text-text-secondary">Not connected</Badge>}
                      </div>
                      <span className="text-xs text-text-tertiary mt-0.5">Official Meta Business API (Reliable)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="personal" className="focus:bg-info-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <span className="font-bold">Personal WhatsApp Bot</span>
                      <span className="text-xs text-text-tertiary mt-0.5">Your connected WhatsApp account</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="evolution" className="focus:bg-info-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <span className="font-bold">⚡ Evolution WhatsApp</span>
                      <span className="text-xs text-text-tertiary mt-0.5">Send via your linked Evolution device</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="payperwa" className="focus:bg-success-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-success ">🚀 PayPerWA</span>
                        {!payperwaConnected && <Badge variant="secondary" className="text-xs h-4 px-1.5 py-0 bg-muted text-text-secondary">Not connected</Badge>}
                      </div>
                      <span className="text-xs text-text-tertiary mt-0.5">Send via PayPerWA API</span>
                    </div>
                  </SelectItem>
                </SelectContent>
               </Select>
             </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-info-bg border border-info-border ">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-card flex items-center justify-center shadow-sm">
                <AlertCircle className="h-5 w-5 text-info " />
              </div>
              <p className="text-xs text-foreground leading-relaxed font-medium">
                {welcomeSettings.whatsapp_mode === 'cloud'
                  ? 'This mode uses your official Meta Business Account. Ensure you have an active WhatsApp integration configured.'
                  : welcomeSettings.whatsapp_mode === 'evolution'
                  ? 'This mode sends via your Evolution-linked WhatsApp device. Ensure it is connected under Integrations > Evolution WhatsApp.'
                  : welcomeSettings.whatsapp_mode === 'payperwa'
                  ? 'This mode sends via PayPerWA. Ensure it is connected under Integrations > PayPerWA Integration.'
                  : 'This mode uses your personal WhatsApp. Ensure your device is connected via QR code in the WhatsApp Bot page.'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-bold uppercase tracking-[0.2em] text-text-tertiary">
                {(welcomeSettings.whatsapp_mode === 'cloud' || welcomeSettings.whatsapp_mode === 'payperwa') ? 'Select Template' : 'Message Content'}
              </Label>
              <Badge variant="outline" className="bg-info-bg text-info border-info-border text-xs font-bold py-0.5">
                Tip: Use {"{{name}}"} for personalization
              </Badge>
            </div>
            {(welcomeSettings.whatsapp_mode === 'cloud' || welcomeSettings.whatsapp_mode === 'payperwa') ? (
              <Select
                value={welcomeSettings.whatsapp_welcome_template_id?.toString()}
                onValueChange={(val: any) => setWelcomeSettings(prev => ({ ...prev, whatsapp_welcome_template_id: val }))}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted border-none ring-1 ">
                  <SelectValue placeholder="Select a WhatsApp/PayPerWA Template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.length > 0 ? (
                    templates.map((template) => (
                      <SelectItem key={template.id} value={template.id.toString()}>
                        {template.name} {template.provider === 'payperwa' ? '(PayPerWA)' : '(Cloud)'}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>No templates available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            ) : (
              <div className="relative group">
                <Textarea
                  placeholder={welcomeSettings.whatsapp_mode === 'evolution'
                    ? 'Hi {{name}}, thank you for reaching out! We will contact you shortly via WhatsApp.'
                    : 'Hi {{name}}, thank you for reaching out! We will contact you soon.'}
                  className="min-h-[160px] rounded-2xl bg-muted border-transparent focus:bg-card   focus:border-info transition-all resize-none p-6 font-medium text-foreground "
                  value={welcomeSettings.whatsapp_welcome_message}
                  onChange={(e) => setWelcomeSettings(prev => ({ ...prev, whatsapp_welcome_message: e.target.value }))}
                />
                <div className="absolute bottom-4 right-4 text-xs font-bold text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity">
                  {welcomeSettings.whatsapp_welcome_message.length} characters
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-border ">
            <Button 
              onClick={() => saveWelcomeSettings()} 
              disabled={isSavingSettings}
              className="bg-primary hover:bg-brand-hover text-white font-bold px-10 h-12 rounded-xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] gap-2"
            >
              {isSavingSettings ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Save Welcome Config</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Meeting Automation Block */}
      <div className="flex items-center justify-between p-6 bg-muted rounded-2xl border border-border transition-all hover:shadow-md hover:group mt-8">
        <div className="space-y-1">
          <Label className="text-base font-bold text-foreground group-hover:text-success transition-colors">Meeting Confirmation Automation</Label>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md">Automatically trigger a WhatsApp message immediately when a lead books a meeting.</p>
        </div>
        <Switch
          checked={welcomeSettings.whatsapp_meeting_enabled}
          onCheckedChange={(checked) => {
            const newSettings = { ...welcomeSettings, whatsapp_meeting_enabled: checked };
            setWelcomeSettings(newSettings);
            saveWelcomeSettings(newSettings);
          }}
          className="data-[state=checked]:bg-success shadow-sm"
        />
      </div>

      {welcomeSettings.whatsapp_meeting_enabled && (
        <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-500 p-6 rounded-2xl border border-success-border bg-card ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-[0.2em] text-text-tertiary">Integration Provider</Label>
              <Select 
                value={welcomeSettings.whatsapp_meeting_mode} 
                onValueChange={(val: any) => setWelcomeSettings(prev => ({ ...prev, whatsapp_meeting_mode: val }))}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted border-none ring-1 ring-border    focus:border-success font-medium transition-all">
                  <SelectValue placeholder="Select Provider" />
                </SelectTrigger>
                 <SelectContent className="rounded-xl border-border ">
                  <SelectItem value="cloud" className="focus:bg-success-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">WhatsApp Cloud API</span>
                        {!waConnected && <Badge variant="secondary" className="text-xs h-4 px-1.5 py-0 bg-muted text-text-secondary">Not connected</Badge>}
                      </div>
                      <span className="text-xs text-text-tertiary mt-0.5">Official Meta Business API (Reliable)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="personal" className="focus:bg-success-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <span className="font-bold">Personal WhatsApp Bot</span>
                      <span className="text-xs text-text-tertiary mt-0.5">Your connected WhatsApp account</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="evolution" className="focus:bg-success-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <span className="font-bold">⚡ Evolution WhatsApp</span>
                      <span className="text-xs text-text-tertiary mt-0.5">Send via your linked Evolution device</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="payperwa" className="focus:bg-success-bg rounded-lg py-3">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-success ">🚀 PayPerWA</span>
                        {!payperwaConnected && <Badge variant="secondary" className="text-xs h-4 px-1.5 py-0 bg-muted text-text-secondary">Not connected</Badge>}
                      </div>
                      <span className="text-xs text-text-tertiary mt-0.5">Send via PayPerWA API</span>
                    </div>
                  </SelectItem>
                </SelectContent>
               </Select>
             </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-success-bg border border-success-border ">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-card flex items-center justify-center shadow-sm">
                <AlertCircle className="h-5 w-5 text-success" />
              </div>
              <p className="text-xs text-success leading-relaxed font-medium">
                {welcomeSettings.whatsapp_meeting_mode === 'cloud'
                  ? 'This mode uses your official Meta Business Account. Ensure you have an active WhatsApp integration configured.'
                  : welcomeSettings.whatsapp_meeting_mode === 'evolution'
                  ? 'This mode sends via your Evolution-linked WhatsApp device. Ensure it is connected under Integrations > Evolution WhatsApp.'
                  : welcomeSettings.whatsapp_meeting_mode === 'payperwa'
                  ? 'This mode sends via PayPerWA. Ensure it is connected under Integrations > PayPerWA Integration.'
                  : 'This mode uses your personal WhatsApp. Ensure your device is connected via QR code in the WhatsApp Bot page.'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-bold uppercase tracking-[0.2em] text-text-tertiary">
                {(welcomeSettings.whatsapp_meeting_mode === 'cloud' || welcomeSettings.whatsapp_meeting_mode === 'payperwa') ? 'Select Template' : 'Message Content'}
              </Label>
              <Badge variant="outline" className="bg-success-bg text-success border-success-border text-xs font-bold py-0.5">
                Tip: Use {"{{name}}"} and {"{{time}}"} for personalization
              </Badge>
            </div>
            {(welcomeSettings.whatsapp_meeting_mode === 'cloud' || welcomeSettings.whatsapp_meeting_mode === 'payperwa') ? (
              <Select
                value={welcomeSettings.whatsapp_meeting_template_id?.toString()}
                onValueChange={(val: any) => setWelcomeSettings(prev => ({ ...prev, whatsapp_meeting_template_id: val }))}
              >
                <SelectTrigger className="h-12 rounded-xl bg-muted border-none ring-1 ">
                  <SelectValue placeholder="Select a WhatsApp/PayPerWA Template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.length > 0 ? (
                    templates.map((template) => (
                      <SelectItem key={template.id} value={template.id.toString()}>
                        {template.name} {template.provider === 'payperwa' ? '(PayPerWA)' : '(Cloud)'}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>No templates available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            ) : (
              <div className="relative group">
                <Textarea
                  placeholder={welcomeSettings.whatsapp_meeting_mode === 'evolution'
                    ? 'Hi {{name}}, your meeting is confirmed for {{time}}. We will reach you on WhatsApp shortly.'
                    : 'Hi {{name}}, your meeting is confirmed for {{time}}.'}
                  className="min-h-[160px] rounded-2xl bg-muted border-transparent focus:bg-card   focus:border-success transition-all resize-none p-6 font-medium text-foreground "
                  value={welcomeSettings.whatsapp_meeting_message}
                  onChange={(e) => setWelcomeSettings(prev => ({ ...prev, whatsapp_meeting_message: e.target.value }))}
                />
                <div className="absolute bottom-4 right-4 text-xs font-bold text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity">
                  {welcomeSettings.whatsapp_meeting_message.length} characters
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-border ">
            <Button 
              onClick={() => saveWelcomeSettings()} 
              disabled={isSavingSettings}
              className="bg-success hover:bg-success text-white font-bold px-10 h-12 rounded-xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] gap-2"
            >
              {isSavingSettings ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Save Meeting Config</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Stage change email */}
      <div className="flex items-center justify-between p-6 bg-muted rounded-2xl border border-border transition-all hover:shadow-md hover:group mt-8">
        <div className="space-y-1">
          <Label htmlFor="stage-email" className="text-base font-bold text-foreground group-hover:text-primary transition-colors">Stage Change Email</Label>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md">Email the lead every time their stage changes. Leads who unsubscribed are skipped.</p>
        </div>
        <Switch
          id="stage-email"
          checked={welcomeSettings.stage_email_enabled}
          onCheckedChange={(checked) => {
            const newSettings = { ...welcomeSettings, stage_email_enabled: checked };
            setWelcomeSettings(newSettings);
            saveWelcomeSettings(newSettings);
          }}
          className="data-[state=checked]:bg-primary shadow-sm"
        />
      </div>
    </div>
  )
}
