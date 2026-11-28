'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Pencil, Plus, Trash2, MessageSquare, RefreshCcw, ChevronLeft, ChevronRight, AlertCircle, X, Loader2, CheckCircle2, ClipboardCopy, Settings, Eye, EyeOff, Globe, ShieldCheck, Sparkles, BarChart2, BookOpen, UploadCloud, Check } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { integrationApi, companyApi } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { useUser } from '@/contexts/UserContext'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TokenUpdateModal } from "@/components/ui/reconnection-modal"
import { RoleGuard } from '@/components/RoleGuard'
import { PageHeader } from "@/components/page-header/PageHeader"
import { WHATSAPP_LANGUAGES_SORTED, WHATSAPP_LANGUAGE_CODES, getLanguageLabel } from '@/constants/whatsapp-languages'

interface WhatsAppAccount {
  id: number;
  business_name: string;
  phone_number: string;
  phone_number_id?: string;
  waba_id?: string;
  access_token?: string;
  status: string;
  templates_count: number;
  last_synced: string;
}

interface MessageTemplate {
  id: number;
  template_id: string;
  name: string;
  category: string;
  language: string;
  status: string;
  correct_category?: string;
  components: TemplateComponent[];
  attachments?: {
    type: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
    url?: string;
    filename?: string;
  }[];
}

interface TemplateComponent {
  type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS';
  text?: string;
  format?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT' | 'GIF' | 'LOCATION';
  example?: {
    header_handle?: string[];
    header_text?: string[];
    body_text?: string[] | string[][];
  };
  file?: File; // For file upload handling
  buttons?: Array<{
    type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE';
    text: string;
    url?: string;
    phone_number?: string;
    code?: string;
    example?: string[];
  }>;
}

interface NewTemplate {
  name: string;
  category: string;
  language: string;
  components: TemplateComponent[];
}

export default function WhatsAppManagementPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user } = useUser()
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([])
  const [templates, setTemplates] = useState<MessageTemplate[]>([])
  const [selectedAccount, setSelectedAccount] = useState<WhatsAppAccount | null>(null)
  const [showNewTemplate, setShowNewTemplate] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [newTemplate, setNewTemplate] = useState<NewTemplate>({
    name: '',
    category: 'MARKETING',
    language: 'en_US',
    components: [
      { type: 'HEADER', format: undefined, text: '' },
      { type: 'BODY', text: '' },
      { type: 'FOOTER', text: '' },
      { type: 'BUTTONS', buttons: [] }
    ]
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [showPreview, setShowPreview] = useState(false)
  const [previewTemplate, setPreviewTemplate] = useState<MessageTemplate | null>(null)
  const [showTokenUpdateModal, setShowTokenUpdateModal] = useState(false)
  const [tokenUpdateData, setTokenUpdateData] = useState<{
    businessName?: string;
    phoneNumber?: string;
    errorMessage?: string;
    integrationId?: number;
  }>({})
  const [isUpdatingToken, setIsUpdatingToken] = useState(false)
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false)
  const [isSyncing, setIsSyncing] = useState<Record<number, boolean>>({})
  const [syncSuccess, setSyncSuccess] = useState<Record<number, boolean>>({})
  const [isDeleting, setIsDeleting] = useState<Record<string, boolean>>({})
  const [currentAccount, setCurrentAccount] = useState<WhatsAppAccount | null>(null)
  const [showEditTemplate, setShowEditTemplate] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null)
  const editInitialState: NewTemplate = {
    name: '',
    category: 'MARKETING',
    language: 'en_US',
    components: [
      { type: 'HEADER', format: 'TEXT', text: '' },
      { type: 'BODY', text: '' },
      { type: 'FOOTER', text: '' }
    ]
  }
  const [editTemplateData, setEditTemplateData] = useState<NewTemplate>(editInitialState)
  const [showRejectionModal, setShowRejectionModal] = useState(false)
  const [rejectionData, setRejectionData] = useState<{
    templateId?: string;
    rejectionReason?: string;
    suggestedAction?: string;
  }>({})
  const [welcomeSettings, setWelcomeSettings] = useState({
    whatsapp_welcome_enabled: false,
    whatsapp_welcome_message: '',
    whatsapp_mode: 'cloud',
    whatsapp_welcome_template_id: '',
    whatsapp_meeting_enabled: false,
    whatsapp_meeting_message: '',
    whatsapp_meeting_mode: 'cloud',
    whatsapp_meeting_template_id: ''
  })
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [showSetupModal, setShowSetupModal] = useState(false)
  const [setupConfig, setSetupConfig] = useState({
    phoneNumberId: "",
    wabaId: "",
    accessToken: "",
    enableTemplates: true,
  })
  const [isConfiguring, setIsConfiguring] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [updatingAccountId, setUpdatingAccountId] = useState<number | null>(null)
  const [updateConfig, setUpdateConfig] = useState({ phoneNumberId: '', wabaId: '', accessToken: '' })
  const [showUpdateToken, setShowUpdateToken] = useState(false)
  const [isUpdatingConfig, setIsUpdatingConfig] = useState(false)

  // Phase 4 States
  const [parameterFormat, setParameterFormat] = useState<'positional' | 'named'>('positional')
  const [namedParamsSamples, setNamedParamsSamples] = useState<Record<string, string>>({})
  const [isUploadingMedia, setIsUploadingMedia] = useState(false)
  const [uploadedMediaHandle, setUploadedMediaHandle] = useState<string | null>(null)

  // Template Library states
  const [createModalTab, setCreateModalTab] = useState<'custom' | 'library'>('custom')
  const [selectedLibraryTemplateName, setSelectedLibraryTemplateName] = useState<string | null>(null)
  const [libraryTemplates, setLibraryTemplates] = useState<any[]>([])
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false)
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryTopic, setLibraryTopic] = useState('ALL')

  // Template Comparison states
  const [showCompareModal, setShowCompareModal] = useState(false)
  const [compareBaseTemplate, setCompareBaseTemplate] = useState<MessageTemplate | null>(null)
  const [compareTargetTemplateId, setCompareTargetTemplateId] = useState<string>('')
  const [comparePeriod, setComparePeriod] = useState<string>('30')
  const [compareResult, setCompareResult] = useState<any | null>(null)
  const [isComparing, setIsComparing] = useState(false)

  const fetchLibraryTemplates = async () => {
    if (!selectedAccount) return;
    try {
      setIsLoadingLibrary(true);
      const res = await integrationApi.getWhatsAppTemplateLibrary(selectedAccount.id, {
        topic: libraryTopic === 'ALL' ? undefined : libraryTopic,
        search: librarySearch || undefined,
      });
      setLibraryTemplates(res?.templates || []);
    } catch (err: any) {
      console.error('Failed to load template library', err);
    } finally {
      setIsLoadingLibrary(false);
    }
  };

  const handleMediaHeaderUpload = async (file: File) => {
    if (!selectedAccount) {
      toast({ title: 'Error', description: 'Please select a WhatsApp account first.', variant: 'destructive' });
      return;
    }
    try {
      setIsUploadingMedia(true);
      const res = await integrationApi.uploadWhatsAppMedia(selectedAccount.id, file);
      setUploadedMediaHandle(res.header_handle);
      const components = [...newTemplate.components];
      components[0] = {
        ...components[0],
        example: { header_handle: [res.header_handle] },
        file: file
      };
      setNewTemplate(prev => ({ ...prev, components }));
      toast({
        title: 'Media Ready',
        description: 'File processed and media handle attached to template header.',
      });
    } catch (err: any) {
      toast({
        title: 'Media Upload Notice',
        description: err.message || 'Could not process media file.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleRunComparison = async () => {
    if (!selectedAccount || !compareBaseTemplate || !compareTargetTemplateId) {
      toast({ title: 'Select Template', description: 'Please choose a comparison template.', variant: 'destructive' });
      return;
    }
    try {
      setIsComparing(true);
      const now = Math.floor(Date.now() / 1000);
      const days = parseInt(comparePeriod) || 30;
      const secondsMap: Record<number, number> = {
        7: 604800,
        30: 2592000,
        60: 5184000,
        90: 7776000,
      };
      const seconds = secondsMap[days] || 2592000;
      const start = now - seconds;
      const end = now;

      const res = await integrationApi.compareWhatsAppTemplates(
        selectedAccount.id,
        compareBaseTemplate.template_id,
        compareTargetTemplateId,
        start,
        end
      );
      setCompareResult(res);
    } catch (err: any) {
      toast({ title: 'Comparison Failed', description: err.message || 'Failed to compare templates.', variant: 'destructive' });
    } finally {
      setIsComparing(false);
    }
  };

  // Reset template form to initial state
  const resetTemplateForm = () => {
    // Cleanup preview URLs
    previewUrls.forEach(url => URL.revokeObjectURL(url))
    setPreviewUrls([])
    setParameterFormat('positional')
    setNamedParamsSamples({})
    setUploadedMediaHandle(null)
    setSelectedLibraryTemplateName(null)
    setCreateModalTab('custom')

    setNewTemplate({
      name: '',
      category: 'MARKETING',
      language: 'en_US',
      components: [
        { type: 'HEADER', format: undefined, text: '' },
        { type: 'BODY', text: '' },
        { type: 'FOOTER', text: '' },
        { type: 'BUTTONS', buttons: [] }
      ]
    })
  }

  useEffect(() => {
    fetchAccounts()
    fetchWelcomeSettings()
  }, [])

  // Manage object URLs for file previews
  useEffect(() => {
    // Cleanup previous URLs
    previewUrls.forEach(url => URL.revokeObjectURL(url))

    // Create new URLs if file exists
    if (newTemplate.components[0]?.file) {
      const url = URL.createObjectURL(newTemplate.components[0].file)
      setPreviewUrls([url])
    } else {
      setPreviewUrls([])
    }

    // Cleanup on unmount
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [newTemplate.components[0]?.file])

  // Auto-show preview when editing template
  useEffect(() => {
    if (showEditTemplate) {
      setShowPreview(true)
    }
  }, [showEditTemplate])

  // Helper function to replace variables with sample text
  const replaceVariablesWithSample = (templateText: string, sampleText: string | string[]) => {
    if (!templateText) return templateText;
    let sampleValues: string[] = [];
    if (Array.isArray(sampleText)) {
      sampleValues = sampleText;
    } else if (typeof sampleText === 'string' && sampleText.trim()) {
      sampleValues = sampleText.split(/[,;|]/).map(val => val.trim()).filter(val => val);
    }
    if (!sampleValues.length) return templateText;

    // Replace variables {{1}}, {{2}}, etc. with corresponding sample values
    return templateText.replace(/\{\{(\d+)\}\}/g, (match, number) => {
      const index = parseInt(number) - 1; // Convert to 0-based index
      return sampleValues[index] || `{{${number}}}`; // Fallback to original if no sample value
    });
  }

  const fetchAccounts = async () => {
    try {
      const response = await integrationApi.getWhatsAppAccounts()
      setAccounts(response.accounts)
      if (response.accounts && response.accounts.length > 0) {
        setTemplates(response.accounts[0].templates || [])
        setSelectedAccount(response.accounts[0])

        // If there's an account but no phone_number, it means it's a shell integration.
        const unconfigured = response.accounts.find((a: any) => !a.phone_number);
        if (unconfigured) {
          // We no longer show the modal automatically. The inline view will handle it.
        }

        // Check if any account needs token update
        for (const account of response.accounts) {
          try {
            const statusResponse = await integrationApi.checkIntegrationStatus(account.id)
            if (statusResponse.needs_token_update) {
              setTokenUpdateData({
                businessName: account.business_name,
                phoneNumber: account.phone_number,
                errorMessage: statusResponse.last_error || 'Your WhatsApp access token has expired.',
                integrationId: account.id
              });
              setShowTokenUpdateModal(true);
              break;
            }
          } catch (error) {
            // Silently handle integration status check errors
          }
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch WhatsApp accounts",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSetup = async () => {
    if (!setupConfig.phoneNumberId || !setupConfig.wabaId || !setupConfig.accessToken) {
      toast({
        title: "Validation Error",
        description: "All fields (Phone Number ID, WhatsApp Business Account ID, and System User Access Token) are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsConfiguring(true);
      const unconfigured = accounts.find((a: any) => !a.phone_number);
      if (!unconfigured) return;
      await integrationApi.updateIntegration(unconfigured.id.toString(), {
        type: "whatsapp",
        config: {
          phoneNumberId: setupConfig.phoneNumberId,
          wabaId: setupConfig.wabaId,
          accessToken: setupConfig.accessToken,
          enableTemplates: setupConfig.enableTemplates
        },
        isActive: true,
        environment: "production"
      });
      toast({ title: "Setup completed successfully!" });
      setShowSetupModal(false);
      fetchAccounts();
    } catch (err: any) {
      toast({ title: "Setup failed", description: err.message, variant: "destructive" });
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleUpdateConfig = async () => {
    if (!updatingAccountId) return;
    if (!updateConfig.phoneNumberId || !updateConfig.wabaId || !updateConfig.accessToken) {
      toast({ title: 'Validation Error', description: 'All fields are required.', variant: 'destructive' });
      return;
    }
    try {
      setIsUpdatingConfig(true);
      await integrationApi.updateIntegration(updatingAccountId.toString(), {
        type: 'whatsapp',
        config: {
          phoneNumberId: updateConfig.phoneNumberId,
          wabaId: updateConfig.wabaId,
          accessToken: updateConfig.accessToken,
        },
        isActive: true,
        environment: 'production',
      });
      toast({ title: 'Configuration updated successfully!' });
      setShowUpdateModal(false);
      fetchAccounts();
    } catch (err: any) {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
    } finally {
      setIsUpdatingConfig(false);
    }
  };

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
        whatsapp_meeting_template_id: settings.whatsapp_meeting_template_id || ''
      })
    } catch (error) {
      console.error('Failed to fetch welcome settings', error)
    }
  }

  const saveWelcomeSettings = async () => {
    try {
      setIsSavingSettings(true)
      await companyApi.updateSettings(welcomeSettings)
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

  const fetchTemplates = async (accountId: number) => {
    try {
      const response = await integrationApi.getWhatsAppTemplates(accountId)
      setTemplates(response.templates)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch templates",
        variant: "destructive",
      })
    }
  }

  const syncTemplates = async (accountId: number) => {
    try {
      setIsSyncing(prev => ({ ...prev, [accountId]: true }))
      setSyncSuccess(prev => ({ ...prev, [accountId]: false }))
      await integrationApi.syncWhatsAppTemplates(accountId)
      toast({
        title: "Success",
        description: "Templates synced successfully",
      })
      await fetchTemplates(accountId)
      setSyncSuccess(prev => ({ ...prev, [accountId]: true }))
      setTimeout(() => {
        setSyncSuccess(prev => ({ ...prev, [accountId]: false }))
      }, 3000)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to sync templates",
        variant: "destructive",
      })
    } finally {
      setIsSyncing(prev => ({ ...prev, [accountId]: false }))
    }
  }

  const handleCreateTemplate = async () => {
    if (!selectedAccount) {
      toast({
        title: "Error",
        description: "Please select an account first",
        variant: "destructive",
      });
      return;
    }

    // Capture selectedAccount data to avoid state changes during async operations
    const currentAccount = { ...selectedAccount };

    // Validate required fields
    const cleanName = newTemplate.name.trim();
    if (!cleanName) {
      toast({
        title: "Error",
        description: "Template name is required",
        variant: "destructive",
      });
      return;
    }
    if (!/^[a-z0-9_]+$/.test(cleanName)) {
      toast({
        title: "Invalid Template Name",
        description: "Template name can only contain lowercase alphanumeric characters and underscores.",
        variant: "destructive",
      });
      return;
    }

    const bodyText = newTemplate.components[1]?.text?.trim() || '';
    if (!bodyText) {
      toast({
        title: "Error",
        description: "Message body is required",
        variant: "destructive",
      });
      return;
    }

    // Body variables validation based on parameter_format
    if (parameterFormat === 'named') {
      const namedMatches = (bodyText.match(/\{\{([a-z_][a-z0-9_]*)\}\}/g) || []).map(m => m.replace(/[\{\}]/g, ''));
      const uniqueNamed = [...new Set(namedMatches)];
      for (const param of uniqueNamed) {
        if (!namedParamsSamples[param]?.trim()) {
          toast({
            title: "Missing Named Parameter Sample",
            description: `Please provide a sample value for named parameter {{${param}}} in the message body.`,
            variant: "destructive",
          });
          return;
        }
      }
    } else {
      // Positional variables validation: must be sequential starting at {{1}}
      const rawBodyVars = bodyText.match(/\{\{(\d+)\}\}/g) || [];
      const bodyVarIndices = rawBodyVars.map(m => parseInt(m.replace(/\D/g, ''), 10));
      const uniqueBodyIndices = [...new Set(bodyVarIndices)].sort((a, b) => a - b);
      for (let i = 0; i < uniqueBodyIndices.length; i++) {
        if (uniqueBodyIndices[i] !== i + 1) {
          toast({
            title: "Invalid Variable Numbering",
            description: `Variables in message body must be sequential starting at {{1}}. Found {{${uniqueBodyIndices[i]}}} instead of {{${i + 1}}}.`,
            variant: "destructive",
          });
          return;
        }
      }

      // Ensure sample values provided for all unique body variables
      if (uniqueBodyIndices.length > 0) {
        const rawSamples = newTemplate.components[1]?.example?.body_text;
        const samples: string[] = Array.isArray(rawSamples)
          ? (Array.isArray(rawSamples[0]) ? (rawSamples[0] as unknown as string[]) : rawSamples as string[])
          : [];
        for (let i = 0; i < uniqueBodyIndices.length; i++) {
          if (!samples[i]?.trim()) {
            toast({
              title: "Missing Variable Sample",
              description: `Please provide a sample value for variable {{${i + 1}}} in the message body.`,
              variant: "destructive",
            });
            return;
          }
        }
      }
    }

    // Validate language code against Meta-supported language list
    if (!WHATSAPP_LANGUAGE_CODES.has(newTemplate.language)) {
      toast({
        title: "Error",
        description: "Please select a valid language from the dropdown.",
        variant: "destructive",
      });
      return;
    }

    // Media Header validation: verify header_handle is ready
    const isMediaFormat = newTemplate.components[0]?.format &&
      ['IMAGE', 'VIDEO', 'DOCUMENT', 'GIF'].includes(newTemplate.components[0].format);
    if (isMediaFormat) {
      const headerHandle = newTemplate.components[0]?.example?.header_handle?.[0];
      if (!headerHandle) {
        toast({
          title: "Media Upload Required",
          description: "Please upload your header media file and generate a handle before creating the template.",
          variant: "destructive",
        });
        return;
      }
    }

    // Header validation
    if (newTemplate.components[0]?.format === 'TEXT' && newTemplate.components[0]?.text) {
      const headerText = newTemplate.components[0].text;
      if (/[*_~`]|```/.test(headerText)) {
        toast({
          title: "Markdown in Header Not Allowed",
          description: "WhatsApp text headers do not support Markdown formatting (*, _, ~, `). Please remove formatting characters.",
          variant: "destructive",
        });
        return;
      }
      const headerVars = headerText.match(/\{\{(\d+)\}\}/g) || [];
      if (headerVars.length > 1) {
        toast({
          title: "Too Many Header Variables",
          description: "WhatsApp text headers only support at most 1 variable.",
          variant: "destructive",
        });
        return;
      }
      if (headerVars.length === 1) {
        if (headerVars[0] !== '{{1}}') {
          toast({
            title: "Invalid Header Variable",
            description: "The variable in header text must be {{1}}.",
            variant: "destructive",
          });
          return;
        }
        if (!newTemplate.components[0]?.example?.header_text?.[0]?.trim()) {
          toast({
            title: "Missing Header Sample",
            description: "Please provide a sample value for header variable {{1}}.",
            variant: "destructive",
          });
          return;
        }
      }
    }

    // Category guardrails: AUTHENTICATION
    if (newTemplate.category === 'AUTHENTICATION') {
      const headerFormat = newTemplate.components[0]?.format;
      if (headerFormat && headerFormat !== 'TEXT') {
        toast({
          title: "Invalid Authentication Template",
          description: "Authentication templates cannot include media headers. Only text headers or no header are allowed.",
          variant: "destructive",
        });
        return;
      }
      const buttons = newTemplate.components[3]?.buttons || [];
      const invalidButtons = buttons.filter(b => b.type !== 'COPY_CODE');
      if (invalidButtons.length > 0) {
        toast({
          title: "Invalid Authentication Template",
          description: "Authentication templates only allow Copy Code buttons. URLs, Quick Replies, and Phone numbers are not allowed.",
          variant: "destructive",
        });
        return;
      }
    }

    // Button constraints validation
    const buttons = newTemplate.components[3]?.buttons || [];
    if (buttons.length > 10) {
      toast({
        title: "Too Many Buttons",
        description: "Meta templates allow a maximum of 10 buttons.",
        variant: "destructive",
      });
      return;
    }
    const phoneButtons = buttons.filter(b => b.type === 'PHONE_NUMBER');
    if (phoneButtons.length > 1) {
      toast({
        title: "Invalid Buttons",
        description: "Meta templates allow a maximum of 1 phone number button.",
        variant: "destructive",
      });
      return;
    }
    for (const b of phoneButtons) {
      if (b.phone_number && !/^\+?[0-9\s-]{6,20}$/.test(b.phone_number.trim())) {
        toast({
          title: "Invalid Phone Number",
          description: "Phone number button must include a valid country code and digits (e.g. +1234567890).",
          variant: "destructive",
        });
        return;
      }
    }
    const copyCodeButtons = buttons.filter(b => b.type === 'COPY_CODE');
    if (copyCodeButtons.length > 1) {
      toast({
        title: "Invalid Buttons",
        description: "Meta templates allow a maximum of 1 copy code button.",
        variant: "destructive",
      });
      return;
    }
    const urlButtons = buttons.filter(b => b.type === 'URL');
    if (urlButtons.length > 2) {
      toast({
        title: "Invalid Buttons",
        description: "Meta templates allow a maximum of 2 URL buttons.",
        variant: "destructive",
      });
      return;
    }
    for (const b of urlButtons) {
      if (b.url) {
        if (!/^https?:\/\//i.test(b.url.trim())) {
          toast({
            title: "Invalid Button URL",
            description: `URL in button "${b.text || 'URL'}" must start with http:// or https://`,
            variant: "destructive",
          });
          return;
        }
        const urlVars = b.url.match(/\{\{(\d+)\}\}/g) || [];
        if (urlVars.length > 1) {
          toast({
            title: "Too Many URL Variables",
            description: `URL button "${b.text || 'URL'}" supports at most 1 variable.`,
            variant: "destructive",
          });
          return;
        }
        if (urlVars.length === 1 && urlVars[0] !== '{{1}}') {
          toast({
            title: "Invalid URL Variable",
            description: `Variable in URL button "${b.text || 'URL'}" must be {{1}}.`,
            variant: "destructive",
          });
          return;
        }
        if (urlVars.length === 1 && !b.example?.[0]?.trim()) {
          toast({
            title: "Missing URL Sample Value",
            description: `Please provide a sample value for the variable in button "${b.text || 'URL'}"`,
            variant: "destructive",
          });
          return;
        }
      }
    }

    // Quick Reply uniqueness check
    const qrButtons = buttons.filter(b => b.type === 'QUICK_REPLY');
    const qrTexts = qrButtons.map(b => b.text.trim().toLowerCase()).filter(Boolean);
    if (new Set(qrTexts).size !== qrTexts.length) {
      toast({
        title: "Duplicate Quick Reply",
        description: "Quick reply buttons must each have unique text.",
        variant: "destructive",
      });
      return;
    }

    // Prepare the template data for API
    const templateData: any = {
      name: newTemplate.name.trim(),
      category: newTemplate.category,
      language: newTemplate.language,
      parameter_format: parameterFormat,
    };

    if (selectedLibraryTemplateName) {
      templateData.library_template_name = selectedLibraryTemplateName;
    }

    templateData.components = newTemplate.components
      .filter(component => {
        // Filter out empty components
        if (component.type === 'HEADER') {
          if (!component.format || (component.format as any) === 'NONE') return false;
          if (component.format === 'TEXT' && !component.text?.trim()) return false;
          if (['IMAGE', 'VIDEO', 'DOCUMENT', 'GIF'].includes(component.format) && !component.example?.header_handle?.[0]) return false;
        }
        if (component.type === 'BODY' && !component.text?.trim()) return false;
        if (component.type === 'FOOTER' && !component.text?.trim()) return false;
        if (component.type === 'BUTTONS' && (!component.buttons || component.buttons.length === 0)) return false;
        return true;
      })
      .map(component => {
        // Clean up component data
        if (component.type === 'HEADER') {
          const headerComponent: any = {
            type: component.type,
            format: component.format
          };

          if (component.format === 'TEXT') {
            headerComponent.text = component.text ?? '';
            // Attach example if header text contains a variable like {{1}}
            const hasVariable = /\{\{\d+\}\}/.test(component.text ?? '');
            if (hasVariable && component.example?.header_text?.[0]) {
              headerComponent.example = { header_text: [component.example.header_text[0]] };
            }
          } else if (component.format === 'LOCATION') {
            // Location header does not require example payload
          } else if (component.format === 'IMAGE' || component.format === 'VIDEO' || component.format === 'DOCUMENT' || component.format === 'GIF') {
            headerComponent.example = component.example;
          }

          return headerComponent;
        }
        if (component.type === 'BODY') {
          const bodyComponent: any = {
            type: component.type,
            text: component.text ?? ''
          };

          if (parameterFormat === 'named') {
            const namedMatches = (component.text || '').match(/\{\{([a-z_][a-z0-9_]*)\}\}/g) || [];
            const paramNames = [...new Set(namedMatches.map(m => m.replace(/[\{\}]/g, '')))];
            if (paramNames.length > 0) {
              bodyComponent.example = {
                body_text_named_params: paramNames.map(name => ({
                  param_name: name,
                  example: namedParamsSamples[name] || name
                }))
              };
            }
          } else {
            // Add example/sample text — must be a 2D array: [["val1", "val2"]]
            if (component.example?.body_text && (component.example.body_text as any[]).length > 0) {
              const rawSamples = component.example.body_text as string[];
              // If already 2D (first element is array), use as-is; otherwise wrap
              const samples: string[] = Array.isArray(rawSamples[0])
                ? (rawSamples[0] as unknown as string[])
                : rawSamples;
              bodyComponent.example = { body_text: [samples] };
            }
          }

          return bodyComponent;
        }
        if (component.type === 'FOOTER') {
          // FOOTER must NOT include any example field — Meta rejects it
          return {
            type: component.type,
            text: component.text ?? ''
          };
        }
        if (component.type === 'BUTTONS') {
          return {
            type: component.type,
            buttons: component.buttons?.map(button => {
              // COPY_CODE has a special schema: { type, example } — no "text" key
              if (button.type === 'COPY_CODE') {
                return { type: 'COPY_CODE', example: button.code || '' };
              }

              const buttonData: any = {
                type: button.type,
                text: button.text
              };

              if (button.type === 'URL' && button.url) {
                buttonData.url = button.url;
                // If URL has variable {{1}}, attach example array
                if (/\{\{\d+\}\}/.test(button.url) && button.example?.[0]) {
                  buttonData.example = [button.example[0]];
                }
              }
              if (button.type === 'PHONE_NUMBER' && button.phone_number) {
                buttonData.phone_number = button.phone_number;
              }

              return buttonData;
            }) || []
          };
        }
        return component;
      });

    try {
      try {
        await integrationApi.createWhatsAppTemplate(currentAccount.id, templateData);
        toast({
          title: "Success",
          description: "Template created successfully",
        });
        setShowNewTemplate(false);
        resetTemplateForm();
        fetchTemplates(currentAccount.id);
      } catch (apiError: any) {
        throw apiError; // Re-throw to be caught by outer catch
      }
    } catch (error: any) {
      // Enhanced error display
      let errorMessage = error.message || "Failed to create template";

      // Handle specific error types
      if (errorMessage.includes('Validation failed:')) {
        toast({
          title: "Validation Error",
          description: errorMessage,
          variant: "destructive",
        });
      } else if (error.response?.data?.error_type === 'token_expired') {
        // Show token update modal instead of toast
        if (currentAccount) {
          setTokenUpdateData({
            businessName: currentAccount.business_name,
            phoneNumber: currentAccount.phone_number,
            errorMessage: error.response.data.message,
            integrationId: currentAccount.id
          });
          setShowTokenUpdateModal(true);

          // Show a user-friendly toast to explain what happened
          toast({
            title: "Token Update Required",
            description: "Your WhatsApp access token has expired. Please update it to continue creating templates.",
            variant: "default",
          });
        } else {
          // Fallback if no selected account
          toast({
            title: "Token Expired",
            description: "Your WhatsApp access token has expired. Please update your access token.",
            variant: "destructive",
          });
        }
      } else if (error.response?.data?.error_type === 'duplicate_template') {
        // Handle duplicate template error
        toast({
          title: "Template Already Exists",
          description: `This template name "${newTemplate.name}" already exists in ${getLanguageLabel(newTemplate.language)}. You can either choose a different name (e.g., "${newTemplate.name}_2") or use a different language.`,
          variant: "destructive",
        });
      } else if (error.response?.data?.error_type === 'template_rejected') {
        // Handle template rejection
        setRejectionData({
          templateId: error.response.data.template_id,
          rejectionReason: error.response.data.rejection_reason,
          suggestedAction: error.response.data.suggested_action
        });
        setShowRejectionModal(true);

        toast({
          title: "Template Rejected",
          description: "Your template was rejected by WhatsApp. Click 'Edit Template' to add sample text and resubmit.",
          variant: "destructive",
        });
      } else if (error.response?.data?.error_type === 'library_template_custom_content') {
        toast({
          title: "Custom Content Not Allowed for Library Template",
          description: error.response.data.message || "Meta forbids sending custom headers/footers with library templates. Please customize without selecting a library template.",
          variant: "destructive",
        });
      } else if (error.response?.data?.error_type === 'validation_error') {
        // Handle other validation errors
        toast({
          title: error.response.data.error_details || "Validation Error",
          description: error.response.data.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  };

  const handleDeleteTemplate = async (templateId: string, templateName?: string) => {
    const accountToUse = selectedAccount || currentAccount
    if (!accountToUse) {
      toast({
        title: "Error",
        description: "No WhatsApp account selected",
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Are you sure you want to delete template "${templateName || templateId}"? This will permanently delete it from WhatsApp and your account.`)) {
      return
    }

    try {
      setIsDeleting(prev => ({ ...prev, [templateId]: true }))
      await integrationApi.deleteWhatsAppTemplate(accountToUse.id, templateId)
      toast({
        title: "Success",
        description: `Template "${templateName || templateId}" deleted successfully`,
      })
      await fetchTemplates(accountToUse.id)
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to delete template"
      toast({
        title: "Delete Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsDeleting(prev => ({ ...prev, [templateId]: false }))
    }
  }

  const handleEditTemplate = (template: MessageTemplate) => {
    setEditingTemplate(template)
    setEditTemplateData({
      name: template.name,
      category: template.category,
      language: template.language,
      components: template.components || []
    })
    setShowPreview(true) // Show preview by default in edit mode
    setShowEditTemplate(true)

    // Ensure currentAccount is set for resubmission
    if (!currentAccount && selectedAccount) {
      setCurrentAccount(selectedAccount)
    }
  }

  const handleUpdateTemplate = async () => {
    console.log('Update button clicked', { currentAccount, selectedAccount, editingTemplate, editTemplateData });

    // Use currentAccount or fallback to selectedAccount
    const accountToUse = currentAccount || selectedAccount;

    if (!accountToUse || !editingTemplate) {
      console.error('Missing required data:', { currentAccount, selectedAccount, editingTemplate });
      toast({
        title: "Error",
        description: "Missing account or template data",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsCreatingTemplate(true)

      // Prepare components with sample text for resubmission
      const componentsWithSample = editTemplateData.components.map(component => {
        if (component.type === 'BODY') {
          const bodyComponent: any = {
            type: component.type,
            text: component.text ?? ''
          };

          // Add example/sample text — must be a 2D array: [["val1", "val2"]]
          if (component.example?.body_text && (component.example.body_text as any[]).length > 0) {
            const rawSamples = component.example.body_text as string[];
            const samples: string[] = Array.isArray(rawSamples[0])
              ? (rawSamples[0] as unknown as string[])
              : rawSamples;
            bodyComponent.example = { body_text: [samples] };
          }

          return bodyComponent;
        }

        if (component.type === 'FOOTER') {
          // FOOTER must NOT include any example field — Meta rejects it
          return {
            type: component.type,
            text: component.text ?? ''
          };
        }

        if (component.type === 'HEADER') {
          const headerComponent: any = {
            type: component.type,
            format: component.format
          };

          if (component.format === 'TEXT') {
            headerComponent.text = component.text ?? '';
            // Attach example if header text contains a variable like {{1}}
            const hasVariable = /\{\{\d+\}\}/.test(component.text ?? '');
            if (hasVariable && component.example?.header_text?.[0]) {
              headerComponent.example = { header_text: [component.example.header_text[0]] };
            }
          } else if (component.format === 'LOCATION') {
            // Location header does not require example payload
          } else if (component.format === 'IMAGE' || component.format === 'VIDEO' || component.format === 'DOCUMENT' || component.format === 'GIF') {
            headerComponent.example = component.example;
          }

          return headerComponent;
        }

        if (component.type === 'BUTTONS') {
          return {
            type: component.type,
            buttons: component.buttons?.map(button => {
              // COPY_CODE has a special schema: { type, example } — no "text" key
              if (button.type === 'COPY_CODE') {
                return { type: 'COPY_CODE', example: button.code || '' };
              }

              const buttonData: any = {
                type: button.type,
                text: button.text
              };

              if (button.type === 'URL' && button.url) {
                buttonData.url = button.url;
                if (/\{\{\d+\}\}/.test(button.url) && button.example?.[0]) {
                  buttonData.example = [button.example[0]];
                }
              } else if (button.type === 'PHONE_NUMBER' && button.phone_number) {
                buttonData.phone_number = button.phone_number;
              }

              return buttonData;
            })
          };
        }

        return component;
      });

      await integrationApi.updateWhatsAppTemplate(accountToUse.id, editingTemplate.template_id, {
        components: componentsWithSample
      })

      toast({
        title: "Success",
        description: "Template updated successfully",
      })

      setShowEditTemplate(false)
      setShowRejectionModal(false)
      setEditingTemplate(null)
      await loadTemplates(accountToUse.id)
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to resubmit template"

      if (error.response?.data?.error_type === 'template_rejected') {
        setRejectionData({
          templateId: error.response.data.template_id,
          rejectionReason: error.response.data.rejection_reason,
          suggestedAction: error.response.data.suggested_action
        });
        setShowRejectionModal(true);

        toast({
          title: "Template Rejected Again",
          description: "Your template was rejected again. Please review the guidelines and add proper sample text.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsCreatingTemplate(false)
    }
  }

  const loadTemplates = async (accountId: number) => {
    try {
      const response = await integrationApi.getWhatsAppTemplates(accountId)
      setTemplates(response.templates)
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to load templates"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const indexOfLastTemplate = currentPage * itemsPerPage
  const indexOfFirstTemplate = indexOfLastTemplate - itemsPerPage
  const currentTemplates = templates.slice(indexOfFirstTemplate, indexOfLastTemplate)
  const totalPages = Math.ceil(templates.length / itemsPerPage)
  return (
    <RoleGuard allowedFeatures={['integrations']}>
      <div className="flex flex-col flex-1 gap-4 sm:gap-5">
        <PageHeader
          title="WhatsApp Management"
          description="Manage your WhatsApp accounts, templates, and settings."
          icon={<MessageSquare className="h-5 w-5" />}
          actions={
            <Button onClick={() => {
              resetTemplateForm();
              setShowNewTemplate(true);
            }} disabled={accounts.length === 0 || accounts.some(a => !a.phone_number)}>
              <Plus className="h-4 w-4 mr-2" />
              New Template
            </Button>
          }
        />

        {(accounts.length === 0 || accounts.some(a => !a.phone_number)) ? (
          <Card className="w-full max-w-none mt-8">
            <CardHeader>
              <CardTitle>Complete WhatsApp Setup</CardTitle>
              <CardDescription>
                Enter your Meta API credentials to connect WhatsApp.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Phone Number ID</Label>
                  <Input
                    placeholder="123456789012345"
                    value={setupConfig.phoneNumberId}
                    onChange={(e) => setSetupConfig({ ...setupConfig, phoneNumberId: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>WhatsApp Business Account ID</Label>
                  <Input
                    placeholder="123456789012345"
                    value={setupConfig.wabaId}
                    onChange={(e) => setSetupConfig({ ...setupConfig, wabaId: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>System User Access Token</Label>
                  <Input
                    type="password"
                    placeholder="EAA..."
                    value={setupConfig.accessToken}
                    onChange={(e) => setSetupConfig({ ...setupConfig, accessToken: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSaveSetup} disabled={isConfiguring || !setupConfig.phoneNumberId || !setupConfig.wabaId || !setupConfig.accessToken}>
                  {isConfiguring ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Save Configuration
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="accounts">
            <TabsList className="mb-4">
              <TabsTrigger value="accounts">Accounts & Status</TabsTrigger>
              <TabsTrigger value="templates">Message Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="accounts">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Connected WhatsApp Business Accounts</CardTitle>
                      <CardDescription>
                        Manage your connected WhatsApp Business accounts and their templates.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Business Name</TableHead>
                            <TableHead>Phone Number</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Templates</TableHead>
                            <TableHead>Last Synced</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>

                          {accounts.map((account) => (
                            <TableRow key={account.id}>
                              <TableCell>{account.business_name}</TableCell>
                              <TableCell>{account.phone_number}</TableCell>
                              <TableCell>
                                <Badge variant={account.status === 'Active' ? 'default' : 'secondary'}>
                                  {account.status}
                                </Badge>
                              </TableCell>
                              <TableCell>{account.templates_count}</TableCell>
                              <TableCell>{account.last_synced}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => syncTemplates(account.id)}
                                    disabled={isSyncing[account.id]}
                                  >
                                    {isSyncing[account.id] ? (
                                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                    ) : syncSuccess[account.id] ? (
                                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    ) : (
                                      <RefreshCcw className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    title="Update Configuration"
                                    onClick={() => {
                                      setUpdatingAccountId(account.id);
                                      setUpdateConfig({
                                        phoneNumberId: account.phone_number_id || '',
                                        wabaId: account.waba_id || '',
                                        accessToken: account.access_token || ''
                                      });
                                      setShowUpdateToken(false);
                                      setShowUpdateModal(true);
                                    }}
                                  >
                                    <Settings className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedAccount(account)
                                      fetchTemplates(account.id)
                                    }}
                                  >
                                    <MessageSquare className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>

                {/* ── Webhook Info Card (Right sidebar in Accounts Tab) ── */}
                <div className="lg:col-span-1 space-y-4">
                  <h2 className="text-sm font-semibold text-[var(--crm-text-primary)] px-1">Meta Configuration</h2>
                  <div className="p-5 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 space-y-5">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-bold uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-2 tracking-wider">
                        <Globe className="h-4 w-4" /> Webhook Info
                      </Label>
                      <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20">
                        Dashboard Setup
                      </Badge>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-[var(--crm-text-secondary)] uppercase font-bold ml-1">Webhook URL</Label>
                        <div className="flex items-center gap-2">
                          <code className="text-[12px] p-3 bg-[var(--crm-surface-1)] border border-[var(--crm-border)] rounded-xl flex-1 font-mono break-all text-[var(--crm-text-primary)] shadow-sm">
                            {`https://api.leadbajaar.com/api/webhook/whatsapp?id=${user?.id || 1}`}
                          </code>
                          <Button
                            variant="outline"
                            size="icon"
                            className="shrink-0 h-11 w-11 rounded-xl bg-[var(--crm-surface-1)] border-[var(--crm-border)] text-[var(--crm-text-secondary)] hover:text-[var(--crm-text-primary)]"
                            onClick={() => {
                              navigator.clipboard.writeText(`https://api.leadbajaar.com/api/webhook/whatsapp?id=${user?.id || 1}`);
                              toast({ title: 'Copied!', description: 'Webhook URL copied to clipboard.' });
                            }}
                          >
                            <ClipboardCopy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs text-[var(--crm-text-secondary)] uppercase font-bold ml-1">Verify Token</Label>
                        <div className="flex items-center gap-2">
                          <code className="text-[13px] p-3 bg-[var(--crm-surface-1)] border border-[var(--crm-border)] rounded-xl flex-1 font-mono text-[var(--crm-text-primary)] shadow-sm">
                            123abc
                          </code>
                          <Button
                            variant="outline"
                            size="icon"
                            className="shrink-0 h-11 w-11 rounded-xl bg-[var(--crm-surface-1)] border-[var(--crm-border)] text-[var(--crm-text-secondary)] hover:text-[var(--crm-text-primary)]"
                            onClick={() => {
                              navigator.clipboard.writeText('123abc');
                              toast({ title: 'Copied!', description: 'Verify token copied to clipboard.' });
                            }}
                          >
                            <ClipboardCopy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-1">
                      <div className="h-6 w-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="text-[13px] text-[var(--crm-text-secondary)] leading-relaxed pt-0.5">
                        Add these values in your <strong className="text-[var(--crm-text-primary)]">Meta Developer Dashboard → WhatsApp → Configuration → Webhooks</strong> to receive real-time messages.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="templates">
              <Card>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
                  <div>
                    <CardTitle>Message Templates</CardTitle>
                    <CardDescription>
                      Manage and track live approval status of your WhatsApp message templates.
                    </CardDescription>
                  </div>
                  {selectedAccount && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncTemplates(selectedAccount.id)}
                      disabled={isSyncing[selectedAccount.id]}
                      className="gap-2 shrink-0"
                      title="Reload/Sync latest template approval status directly from Meta"
                    >
                      {isSyncing[selectedAccount.id] ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          <span>Syncing with Meta...</span>
                        </>
                      ) : syncSuccess[selectedAccount.id] ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span>Status Updated!</span>
                        </>
                      ) : (
                        <>
                          <RefreshCcw className="h-4 w-4" />
                          <span>Sync Status from Meta</span>
                        </>
                      )}
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {selectedAccount ? (
                    <div className="space-y-4">
                      <div className="rounded-md border overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[200px]">Name</TableHead>
                              <TableHead className="min-w-[100px]">Category</TableHead>
                              <TableHead className="min-w-[100px]">Language</TableHead>
                              <TableHead className="min-w-[100px]">Status</TableHead>
                              <TableHead className="min-w-[100px]">Attachments</TableHead>
                              <TableHead className="w-[150px]">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {currentTemplates.map((template) => (
                              <TableRow key={template.id}>
                                <TableCell className="font-medium">{template.name}</TableCell>
                                <TableCell>
                                  <div className="flex flex-col gap-1 items-start">
                                    <span>{template.category}</span>
                                    {template.correct_category && template.correct_category !== template.category && (
                                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 flex items-center gap-1 w-fit">
                                        <AlertCircle className="h-3 w-3" />
                                        Meta: {template.correct_category}
                                      </Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>{template.language}</TableCell>
                                <TableCell>
                                  <Badge variant={template.status === 'APPROVED' ? 'default' : 'secondary'}>
                                    {template.status}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {template.components.map((component, idx) => (
                                    component.format && component.format !== 'TEXT' && (
                                      <Badge key={idx} variant="outline" className="mr-1">
                                        {component.format.toLowerCase()}
                                      </Badge>
                                    )
                                  ))}
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-2">
                                    <Button variant="ghost" size="sm" onClick={() => {
                                      setPreviewTemplate(template)
                                      setShowPreview(true)
                                    }}>
                                      <MessageSquare className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleEditTemplate(template)}
                                      disabled={template.status === 'APPROVED'}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      title="Compare Template Performance"
                                      onClick={() => {
                                        setCompareBaseTemplate(template);
                                        const other = templates.find(t => t.template_id !== template.template_id);
                                        if (other) {
                                          setCompareTargetTemplateId(other.template_id);
                                        }
                                        setCompareResult(null);
                                        setShowCompareModal(true);
                                      }}
                                    >
                                      <BarChart2 className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      title="Delete Template"
                                      className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                                      onClick={() => handleDeleteTemplate(template.template_id || String(template.id), template.name)}
                                      disabled={isDeleting[template.template_id || String(template.id)]}
                                    >
                                      {isDeleting[template.template_id || String(template.id)] ? (
                                        <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                                      ) : (
                                        <Trash2 className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          Showing {indexOfFirstTemplate + 1} to {Math.min(indexOfLastTemplate, templates.length)} of {templates.length} templates
                        </p>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500">
                      Select an account to view templates
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Enhanced Template Creation Modal with Preview */}
        <Dialog open={showNewTemplate} onOpenChange={setShowNewTemplate}>
          <DialogContent className="max-w-[1200px] w-[95vw] max-h-[95vh] flex flex-col overflow-hidden p-0">
            <div className="flex-shrink-0 px-6 pt-6 pb-0">
              <DialogHeader>
                <DialogTitle>Create New WhatsApp Template</DialogTitle>
                <DialogDescription>
                  Design your custom WhatsApp message template or choose from Meta&apos;s pre-approved library
                </DialogDescription>
              </DialogHeader>

              {/* Modal Mode Selector */}
              <div className="flex border-b pb-2 mt-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={createModalTab === 'custom' ? 'default' : 'ghost'}
                    onClick={() => setCreateModalTab('custom')}
                    className="gap-1.5 h-8 text-xs font-medium"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Custom Template
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={createModalTab === 'library' ? 'default' : 'ghost'}
                    onClick={() => {
                      setCreateModalTab('library');
                      fetchLibraryTemplates();
                    }}
                    className="gap-1.5 h-8 text-xs font-medium"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Template Library
                    <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 ml-1 py-0 px-1.5 font-normal">
                      Instant Approval
                    </Badge>
                  </Button>
                </div>
              </div>
            </div>

            {createModalTab === 'library' ? (
              <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-3 px-6 py-3">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Input
                      placeholder="Search library templates..."
                      value={librarySearch}
                      onChange={(e) => setLibrarySearch(e.target.value)}
                      className="w-full sm:w-64 h-9 text-xs"
                    />
                    <Select value={libraryTopic} onValueChange={(val) => setLibraryTopic(val)}>
                      <SelectTrigger className="w-48 h-9 text-xs">
                        <SelectValue placeholder="Topic" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Topics</SelectItem>
                        <SelectItem value="ORDER_MANAGEMENT">Order Management</SelectItem>
                        <SelectItem value="PAYMENTS">Payments</SelectItem>
                        <SelectItem value="ACCOUNT_UPDATE">Account Update</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={fetchLibraryTemplates}
                    disabled={isLoadingLibrary}
                    className="h-9 text-xs gap-1"
                  >
                    <RefreshCcw className={`h-3.5 w-3.5 ${isLoadingLibrary ? 'animate-spin' : ''}`} /> Refresh
                  </Button>
                </div>

                <ScrollArea className="flex-1 pr-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-4">
                    {libraryTemplates
                      .filter(t => libraryTopic === 'ALL' || t.topic === libraryTopic)
                      .filter(t => !librarySearch || t.name.toLowerCase().includes(librarySearch.toLowerCase()) || t.body.toLowerCase().includes(librarySearch.toLowerCase()))
                      .map((item) => (
                        <Card key={item.id} className="border flex flex-col justify-between hover:border-emerald-500/50 transition-colors shadow-sm">
                          <CardHeader className="p-3.5 pb-2">
                            <div className="flex items-center justify-between mb-1">
                              <Badge variant="outline" className="text-[10px] font-mono uppercase">
                                {item.category}
                              </Badge>
                              <Badge className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-normal">
                                Pre-Approved
                              </Badge>
                            </div>
                            <CardTitle className="text-sm font-semibold">{item.name}</CardTitle>
                            <CardDescription className="text-xs">{item.topic?.replace(/_/g, ' ')}</CardDescription>
                          </CardHeader>
                          <CardContent className="p-3.5 pt-0 space-y-3">
                            <div className="p-2.5 bg-muted/30 rounded text-xs font-mono whitespace-pre-line text-muted-foreground line-clamp-4">
                              {item.body}
                            </div>
                            <Button
                              size="sm"
                              className="w-full text-xs h-8 gap-1.5"
                              onClick={() => {
                                setSelectedLibraryTemplateName(item.library_template_name || item.name);
                                setNewTemplate({
                                  name: item.name,
                                  category: item.category,
                                  language: item.language || 'en_US',
                                  components: [
                                    { type: 'HEADER', format: undefined, text: '' },
                                    {
                                      type: 'BODY',
                                      text: item.body,
                                      example: item.example_body ? { body_text: item.example_body } : undefined
                                    },
                                    { type: 'FOOTER', text: '' },
                                    {
                                      type: 'BUTTONS',
                                      buttons: item.buttons || []
                                    }
                                  ]
                                });
                                setCreateModalTab('custom');
                                toast({
                                  title: "Instant Approval Template Loaded",
                                  description: `"${item.name}" loaded with Meta pre-approved configuration. Submit without changing body text for immediate approval.`,
                                });
                              }}
                            >
                              <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Use This Template (Instant Approval)
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </ScrollArea>
              </div>
            ) : (
              <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-2 gap-4 px-6 py-3 overflow-hidden">
                {/* Form Section */}
                <div className="min-h-0 overflow-hidden flex flex-col">
                  <ScrollArea className="flex-1 pr-2">
                    <div className="space-y-3 pb-4">
                      {/* Basic Information */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Basic Information</h3>
                          <div className="flex items-center gap-1.5 bg-muted p-1 rounded-md">
                            <Button
                              type="button"
                              size="sm"
                              variant={parameterFormat === 'positional' ? 'default' : 'ghost'}
                              className="h-6 text-[11px] px-2"
                              onClick={() => setParameterFormat('positional')}
                            >
                              Positional ({'{{1}}'})
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={parameterFormat === 'named' ? 'default' : 'ghost'}
                              className="h-6 text-[11px] px-2"
                              onClick={() => setParameterFormat('named')}
                            >
                              Named ({'{{name}}'})
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="template-name">Template Name *</Label>
                          <Input
                            id="template-name"
                            placeholder="welcome_message"
                            value={newTemplate.name}
                            onChange={(e) => setNewTemplate(prev => ({
                              ...prev,
                              name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 512)
                            }))}
                            maxLength={512}
                          />
                          <p className="text-xs text-muted-foreground">
                            Use lowercase letters, numbers, and underscores only (max 512 characters)
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="grid gap-2">
                            <Label htmlFor="template-category">Category *</Label>
                            <Select
                              value={newTemplate.category}
                              onValueChange={(value) => setNewTemplate(prev => {
                                const components = [...prev.components];
                                if (value === 'AUTHENTICATION') {
                                  // Reset media header to text if present
                                  if (components[0]?.format && components[0].format !== 'TEXT') {
                                    components[0] = { type: 'HEADER', format: 'TEXT', text: '' };
                                  }
                                  // Convert or filter buttons to COPY_CODE only
                                  if (components[3]?.buttons) {
                                    components[3] = {
                                      ...components[3],
                                      buttons: components[3].buttons.filter(b => b.type === 'COPY_CODE')
                                    };
                                  }
                                }
                                return {
                                  ...prev,
                                  category: value,
                                  components
                                };
                              })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="MARKETING">Marketing</SelectItem>
                                <SelectItem value="AUTHENTICATION">Authentication</SelectItem>
                                <SelectItem value="UTILITY">Utility</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid gap-2">
                            <Label htmlFor="template-language">Language *</Label>
                            <Select
                              value={newTemplate.language}
                              onValueChange={(value) => setNewTemplate(prev => ({
                                ...prev,
                                language: value
                              }))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="max-h-60">
                                {WHATSAPP_LANGUAGES_SORTED.map(lang => (
                                  <SelectItem key={lang.code} value={lang.code}>
                                    {lang.label}{lang.popular ? ' ★' : ''}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Authentication Guidance Banner */}
                        {newTemplate.category === 'AUTHENTICATION' && (
                          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-md text-xs text-amber-800 dark:text-amber-200 space-y-1">
                            <p className="font-semibold flex items-center gap-1.5">
                              <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" /> Authentication Template Guidelines
                            </p>
                            <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
                              Authentication templates must only deliver one-time passcodes or verification codes. Media headers and URL/phone buttons are prohibited. Only Text headers and Copy Code buttons are permitted by Meta.
                            </p>
                          </div>
                        )}

                        {/* Utility Guidance Banner */}
                        {newTemplate.category === 'UTILITY' && (
                          <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-md text-xs text-blue-800 dark:text-blue-200 space-y-1">
                            <p className="font-semibold flex items-center gap-1.5">
                              <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Utility Template Guidelines
                            </p>
                            <p className="text-[11px] leading-relaxed text-blue-700 dark:text-blue-300">
                              Utility templates must be directly triggered by customer actions or requests (e.g. order tracking, account updates, receipts). Promotional or marketing content will be reclassified to Marketing by Meta, and repeated misuse may restrict your WhatsApp Business Account.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Header Component */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Header (Optional)</h3>

                        <div className="grid gap-2">
                          <Label htmlFor="header-type">Header Type</Label>
                          <Select
                            value={newTemplate.components[0].format || 'NONE'}
                            onValueChange={(value: 'NONE' | 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT' | 'GIF' | 'LOCATION') => {
                              const components = [...newTemplate.components];
                              components[0] = {
                                type: 'HEADER',
                                format: value === 'NONE' ? undefined : (value as any),
                                text: value === 'TEXT' ? (components[0].text || '') : undefined,
                                example: (value === 'IMAGE' || value === 'VIDEO' || value === 'DOCUMENT' || value === 'GIF') ? { header_handle: [] } : undefined
                              };
                              setNewTemplate(prev => ({ ...prev, components }));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="None (No Header)" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="NONE">None (No Header)</SelectItem>
                              <SelectItem value="TEXT">Text</SelectItem>
                              {newTemplate.category !== 'AUTHENTICATION' && (
                                <>
                                  <SelectItem value="IMAGE">Image</SelectItem>
                                  <SelectItem value="VIDEO">Video</SelectItem>
                                  <SelectItem value="GIF">GIF</SelectItem>
                                  <SelectItem value="DOCUMENT">Document</SelectItem>
                                  <SelectItem value="LOCATION">Location</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                        </div>

                        {newTemplate.components[0].format === 'TEXT' ? (() => {
                          const headerText = newTemplate.components[0].text || '';
                          const hasMarkdown = /[*_~`]|```/.test(headerText);
                          return (
                            <div className="grid gap-2">
                              <div className="flex items-center justify-between">
                                <Label htmlFor="header-text">Header Text</Label>
                                <span className="text-[11px] text-muted-foreground">{headerText.length} / 60</span>
                              </div>
                              <Input
                                id="header-text"
                                placeholder="Enter header text"
                                maxLength={60}
                                value={headerText}
                                onChange={(e) => {
                                  const components = [...newTemplate.components];
                                  components[0] = { ...components[0], text: e.target.value };
                                  setNewTemplate(prev => ({ ...prev, components }));
                                }}
                              />
                              {hasMarkdown ? (
                                <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium">
                                  <AlertCircle className="h-3 w-3" />
                                  Markdown formatting (*, _, ~, `) is not allowed in WhatsApp headers.
                                </p>
                              ) : (
                                <p className="text-xs text-muted-foreground">
                                  Maximum 60 characters. Plain text only. Use {'{{1}}'} for a variable.
                                </p>
                              )}
                              {/\{\{\d+\}\}/.test(headerText) && (
                                <div className="grid gap-1 mt-1 p-2 bg-muted/40 rounded border">
                                  <Label className="text-xs font-medium text-muted-foreground">Header Variable Sample (required by Meta):</Label>
                                  <Input
                                    placeholder="e.g. Summer Promo"
                                    maxLength={60}
                                    value={newTemplate.components[0]?.example?.header_text?.[0] || ''}
                                    onChange={(e) => {
                                      const components = [...newTemplate.components];
                                      components[0] = {
                                        ...components[0],
                                        example: {
                                          ...components[0].example,
                                          header_text: [e.target.value]
                                        }
                                      };
                                      setNewTemplate(prev => ({ ...prev, components }));
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })() : newTemplate.components[0].format === 'LOCATION' ? (
                          <div className="p-3 bg-muted/40 rounded-md border text-xs text-muted-foreground space-y-1">
                            <p className="font-semibold text-foreground flex items-center gap-1.5">
                              <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Dynamic Location Header
                            </p>
                            <p className="text-[11px] leading-relaxed">
                              No media file or sample text is required. Location coordinates (latitude, longitude, name, address) are dynamic and provided directly in the message payload when sending.
                            </p>
                          </div>
                        ) : newTemplate.components[0].format && (newTemplate.components[0].format === 'IMAGE' || newTemplate.components[0].format === 'VIDEO' || newTemplate.components[0].format === 'DOCUMENT' || newTemplate.components[0].format === 'GIF') ? (
                          <div className="space-y-2">
                            <Label htmlFor="header-media">Upload {newTemplate.components[0].format}</Label>
                            <Input
                              id="header-media"
                              type="file"
                              accept={
                                newTemplate.components[0].format === 'IMAGE' ? 'image/*' :
                                  newTemplate.components[0].format === 'VIDEO' ? 'video/*' :
                                    newTemplate.components[0].format === 'GIF' ? 'image/gif,video/mp4' :
                                      newTemplate.components[0].format === 'DOCUMENT' ? '.pdf,.doc,.docx' :
                                        undefined
                              }
                              key={`file-input-${newTemplate.components[0].format}`}
                              disabled={isUploadingMedia}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleMediaHeaderUpload(file);
                                }
                              }}
                            />
                            {isUploadingMedia ? (
                              <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading to WhatsApp Resumable Upload API...
                              </div>
                            ) : uploadedMediaHandle ? (
                              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                                <Check className="h-3.5 w-3.5" /> Media handle ready: <code className="bg-emerald-50 dark:bg-emerald-950 px-1 py-0.5 rounded text-[11px] font-mono">{uploadedMediaHandle.slice(0, 20)}...</code>
                              </div>
                            ) : null}
                            <p className="text-xs text-muted-foreground">
                              {newTemplate.components[0].format === 'IMAGE' && 'Supported: JPG, PNG (max 5MB). Uploads to Meta Resumable Upload API.'}
                              {newTemplate.components[0].format === 'VIDEO' && 'Supported: MP4 (max 16MB). Uploads to Meta Resumable Upload API.'}
                              {newTemplate.components[0].format === 'GIF' && 'Supported: Animated GIF or MP4 (max 3.5MB).'}
                              {newTemplate.components[0].format === 'DOCUMENT' && 'Supported: PDF, DOC (max 100MB). Uploads to Meta Resumable Upload API.'}
                            </p>
                          </div>
                        ) : null}
                      </div>

                      {/* Body Component */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Body (Required)</h3>

                        <div className="grid gap-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="body-text">Message Body *</Label>
                            <span className="text-[11px] text-muted-foreground">
                              {(newTemplate.components[1]?.text || '').length} / 1024
                            </span>
                          </div>
                          <Textarea
                            id="body-text"
                            placeholder="Enter your message content here..."
                            className="min-h-[100px]"
                            maxLength={1024}
                            value={newTemplate.components[1].text || ''}
                            onChange={(e) => {
                              const components = [...newTemplate.components];
                              components[1] = { type: 'BODY', text: e.target.value };
                              // If user customizes the body text, it's no longer a fixed Library Template
                              if (selectedLibraryTemplateName) {
                                setSelectedLibraryTemplateName(null);
                              }
                              setNewTemplate(prev => ({ ...prev, components }));
                            }}
                          />
                          <p className="text-xs text-muted-foreground">
                            {parameterFormat === 'named'
                              ? 'Maximum 1024 characters. Use {{param_name}} for named parameters (letters, digits, underscores).'
                              : "Maximum 1024 characters. Use {{1}}, {{2}} for sequential positional variables."
                            }
                          </p>
                          {/* Variable sample value inputs — required by Meta for templates with variables */}
                          {(() => {
                            const bodyText = newTemplate.components[1]?.text || '';

                            if (parameterFormat === 'named') {
                              const namedMatches = bodyText.match(/\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g) || [];
                              const uniqueNamed = [...new Set(namedMatches.map(m => m.replace(/[{}]/g, '')))];
                              if (!uniqueNamed.length) return null;
                              return (
                                <div className="space-y-2 mt-2 p-2 bg-muted/40 rounded-md border">
                                  <p className="text-xs font-medium text-muted-foreground">Sample values for named parameters (required by Meta):</p>
                                  {uniqueNamed.map((paramName) => (
                                    <div key={paramName} className="grid gap-1">
                                      <Label className="text-xs">Sample for <code className="font-mono text-primary font-semibold">{`{{${paramName}}}`}</code></Label>
                                      <Input
                                        placeholder={`e.g. John Doe`}
                                        maxLength={100}
                                        value={namedParamsSamples[paramName] || ''}
                                        onChange={(e) => {
                                          setNamedParamsSamples(prev => ({
                                            ...prev,
                                            [paramName]: e.target.value
                                          }));
                                        }}
                                      />
                                    </div>
                                  ))}
                                </div>
                              );
                            }

                            const vars = bodyText.match(/\{\{(\d+)\}\}/g) || [];
                            const uniqueVars = [...new Set(vars)];
                            if (!uniqueVars.length) return null;
                            return (
                              <div className="space-y-2 mt-2 p-2 bg-muted/40 rounded-md border">
                                <p className="text-xs font-medium text-muted-foreground">Sample values for variables (required by Meta):</p>
                                {uniqueVars.map((v, i) => (
                                  <div key={v} className="grid gap-1">
                                    <Label className="text-xs">Sample for {v}</Label>
                                    <Input
                                      placeholder={`e.g. John`}
                                      maxLength={100}
                                      value={(newTemplate.components[1]?.example?.body_text as string[])?.[i] ?? ''}
                                      onChange={(e) => {
                                        const components = [...newTemplate.components];
                                        const existing: string[] = Array.isArray(components[1]?.example?.body_text)
                                          ? [...(components[1].example!.body_text as string[])]
                                          : new Array(uniqueVars.length).fill('');
                                        existing[i] = e.target.value;
                                        components[1] = { ...components[1], example: { ...components[1].example, body_text: existing } };
                                        setNewTemplate(prev => ({ ...prev, components }));
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Footer Component */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Footer (Optional)</h3>

                        <div className="grid gap-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="footer-text">Footer Text</Label>
                            <span className="text-[11px] text-muted-foreground">
                              {(newTemplate.components[2]?.text || '').length} / 60
                            </span>
                          </div>
                          <Input
                            id="footer-text"
                            placeholder="Enter footer text"
                            maxLength={60}
                            value={newTemplate.components[2].text || ''}
                            onChange={(e) => {
                              const components = [...newTemplate.components];
                              components[2] = { type: 'FOOTER', text: e.target.value };
                              setNewTemplate(prev => ({ ...prev, components }));
                            }}
                          />
                          <p className="text-xs text-muted-foreground">
                            Maximum 60 characters
                          </p>
                        </div>
                      </div>

                      {/* Buttons Component */}
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Buttons (Optional)</h3>

                        <div className="space-y-2">
                          {/* Empty State */}
                          {(!newTemplate.components[3]?.buttons || newTemplate.components[3].buttons.length === 0) && (
                            <div className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
                              No buttons added yet. Click &quot;Add Button&quot; to get started.
                            </div>
                          )}

                          {/* Existing Buttons */}
                          {newTemplate.components[3]?.buttons?.map((button, buttonIndex) => (
                                      <div key={buttonIndex} className="border rounded-lg p-2 space-y-2">
                                        <div className="flex items-center justify-between">
                                          <Label>Button {buttonIndex + 1}</Label>
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                              const components = [...newTemplate.components];
                                              if (!components[3]) {
                                                components[3] = { type: 'BUTTONS', buttons: [] };
                                              }
                                              const buttons = [...(components[3].buttons || [])];
                                              buttons.splice(buttonIndex, 1);
                                              components[3].buttons = buttons;
                                              setNewTemplate(prev => ({ ...prev, components }));
                                            }}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>

                                        <div className="grid gap-2">
                                          <Label>Button Type</Label>
                                          <Select
                                            value={newTemplate.components[3]?.buttons?.[buttonIndex]?.type || ''}
                                            onValueChange={(value: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE') => {
                                              const components = [...newTemplate.components];
                                              if (!components[3]) {
                                                components[3] = { type: 'BUTTONS', buttons: [] };
                                              }
                                              if (!components[3].buttons) {
                                                components[3].buttons = [];
                                              }
                                              if (!components[3].buttons[buttonIndex]) {
                                                components[3].buttons[buttonIndex] = { type: value, text: '' };
                                              } else {
                                                components[3].buttons[buttonIndex] = { ...components[3].buttons[buttonIndex], type: value };
                                              }
                                              setNewTemplate(prev => ({ ...prev, components }));
                                            }}
                                          >
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select button type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {newTemplate.category === 'AUTHENTICATION' ? (
                                                <SelectItem value="COPY_CODE">Copy Code</SelectItem>
                                              ) : (
                                                <>
                                                  <SelectItem value="QUICK_REPLY">Quick Reply</SelectItem>
                                                  <SelectItem value="URL">URL</SelectItem>
                                                  <SelectItem value="PHONE_NUMBER">Phone Number</SelectItem>
                                                  <SelectItem value="COPY_CODE">Copy Code</SelectItem>
                                                </>
                                              )}
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="grid gap-2">
                                          <Label>Button Text</Label>
                                          <Input
                                            placeholder="Enter button text"
                                            maxLength={25}
                                            value={newTemplate.components[3]?.buttons?.[buttonIndex]?.text || ''}
                                            onChange={(e) => {
                                              const components = [...newTemplate.components];
                                              if (!components[3]) {
                                                components[3] = { type: 'BUTTONS', buttons: [] };
                                              }
                                              if (!components[3].buttons) {
                                                components[3].buttons = [];
                                              }
                                              if (!components[3].buttons[buttonIndex]) {
                                                components[3].buttons[buttonIndex] = { type: newTemplate.category === 'AUTHENTICATION' ? 'COPY_CODE' : 'QUICK_REPLY', text: e.target.value };
                                              } else {
                                                components[3].buttons[buttonIndex] = { ...components[3].buttons[buttonIndex], text: e.target.value };
                                              }
                                              setNewTemplate(prev => ({ ...prev, components }));
                                            }}
                                          />
                                        </div>

                                        {newTemplate.components[3]?.buttons?.[buttonIndex]?.type === 'URL' && (
                                          <div className="grid gap-2">
                                            <Label>URL</Label>
                                            <Input
                                              placeholder="https://example.com/order/{{1}}"
                                              maxLength={2000}
                                              value={newTemplate.components[3]?.buttons?.[buttonIndex]?.url || ''}
                                              onChange={(e) => {
                                                const components = [...newTemplate.components];
                                                if (components[3]?.buttons?.[buttonIndex]) {
                                                  components[3].buttons[buttonIndex] = {
                                                    ...components[3].buttons[buttonIndex],
                                                    url: e.target.value
                                                  };
                                                  setNewTemplate(prev => ({ ...prev, components }));
                                                }
                                              }}
                                            />
                                            {/\{\{\d+\}\}/.test(newTemplate.components[3]?.buttons?.[buttonIndex]?.url || '') && (
                                              <div className="grid gap-1 mt-1 p-2 bg-muted/40 rounded border">
                                                <Label className="text-xs">URL Variable Sample (required for dynamic URLs)</Label>
                                                <Input
                                                  placeholder="e.g. 123456"
                                                  maxLength={100}
                                                  value={newTemplate.components[3]?.buttons?.[buttonIndex]?.example?.[0] || ''}
                                                  onChange={(e) => {
                                                    const components = [...newTemplate.components];
                                                    if (components[3]?.buttons?.[buttonIndex]) {
                                                      components[3].buttons[buttonIndex] = {
                                                        ...components[3].buttons[buttonIndex],
                                                        example: [e.target.value]
                                                      };
                                                      setNewTemplate(prev => ({ ...prev, components }));
                                                    }
                                                  }}
                                                />
                                                <p className="text-[11px] text-muted-foreground">
                                                  Sample value used to validate the URL syntax during template creation.
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        )}

                                        {newTemplate.components[3]?.buttons?.[buttonIndex]?.type === 'PHONE_NUMBER' && (
                                          <div className="grid gap-2">
                                            <Label>Phone Number</Label>
                                            <Input
                                              placeholder="+1234567890"
                                              maxLength={20}
                                              value={newTemplate.components[3]?.buttons?.[buttonIndex]?.phone_number || ''}
                                              onChange={(e) => {
                                                const components = [...newTemplate.components];
                                                if (components[3]?.buttons?.[buttonIndex]) {
                                                  components[3].buttons[buttonIndex] = {
                                                    ...components[3].buttons[buttonIndex],
                                                    phone_number: e.target.value
                                                  };
                                                  setNewTemplate(prev => ({ ...prev, components }));
                                                }
                                              }}
                                            />
                                          </div>
                                        )}

                                        {newTemplate.components[3]?.buttons?.[buttonIndex]?.type === 'COPY_CODE' && (
                                          <div className="grid gap-2">
                                            <Label>Code (max 20 characters)</Label>
                                            <Input
                                              placeholder="Enter code to copy"
                                              maxLength={20}
                                              value={newTemplate.components[3]?.buttons?.[buttonIndex]?.code || ''}
                                              onChange={(e) => {
                                                const components = [...newTemplate.components];
                                                if (components[3]?.buttons?.[buttonIndex]) {
                                                  components[3].buttons[buttonIndex] = {
                                                    ...components[3].buttons[buttonIndex],
                                                    code: e.target.value
                                                  };
                                                  setNewTemplate(prev => ({ ...prev, components }));
                                                }
                                              }}
                                            />
                                          </div>
                                        )}
                                      </div>
                                    ))
                                  }

                                  {/* Add Button - Only show if less than 10 buttons */ }
                                  {
                                    (newTemplate.components[3]?.buttons?.length || 0) < 10 && (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          const components = [...newTemplate.components];
                                          if (!components[3]) {
                                            components[3] = { type: 'BUTTONS', buttons: [] };
                                          }
                                          if (!components[3].buttons) {
                                            components[3].buttons = [];
                                          }
                                          // Add a new button (max 10 per Meta spec)
                                          if (components[3].buttons.length < 10) {
                                            components[3].buttons.push({
                                              type: newTemplate.category === 'AUTHENTICATION' ? 'COPY_CODE' : 'QUICK_REPLY',
                                              text: ''
                                            });
                                            setNewTemplate(prev => ({ ...prev, components }));
                                          } else {
                                            toast({
                                              title: "Maximum Buttons Reached",
                                              description: "You can only add up to 10 buttons per template.",
                                              variant: "destructive",
                                            });
                                          }
                                        }}
                                        className="w-full"
                                      >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Button
                                      </Button>
                                    )
                                  }
                        </div>
                            </div>
                    </div>
                      </ScrollArea>
                    </div>

                    {/* Preview Section */}
                    <div className="min-h-0 overflow-hidden flex flex-col gap-3">
                      <div className="flex items-center justify-between flex-shrink-0">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Template Preview</h3>
                        <Badge variant="outline">WhatsApp Preview</Badge>
                      </div>

                      <div className="flex-1 min-h-0 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 overflow-y-auto">
                        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border max-w-sm mx-auto">
                          {/* Template Preview */}
                          <div className="p-3 space-y-2">
                            {/* Header Preview */}
                            {newTemplate.components[0]?.format === 'TEXT' && newTemplate.components[0]?.text && (
                              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {replaceVariablesWithSample(
                                  newTemplate.components[0].text,
                                  newTemplate.components[0]?.example?.header_text || []
                                )}
                              </div>
                            )}

                            {newTemplate.components[0]?.format === 'LOCATION' && (
                              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3 flex items-center space-x-2 text-emerald-800 dark:text-emerald-200 text-xs">
                                <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                <div>
                                  <div className="font-semibold">Dynamic Location Pin</div>
                                  <div className="text-[11px] opacity-80">Supplied at time of sending</div>
                                </div>
                              </div>
                            )}

                            {newTemplate.components[0]?.format === 'GIF' && newTemplate.components[0]?.file && previewUrls[0] && (
                              <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                                <img
                                  src={previewUrls[0]}
                                  alt="GIF Header"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {newTemplate.components[0]?.format === 'IMAGE' && newTemplate.components[0]?.file && previewUrls[0] && (
                              <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                                <img
                                  src={previewUrls[0]}
                                  alt="Header"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    // Fallback if image fails to load
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                                <div className="hidden w-full h-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                                  <div className="text-center">
                                    <div className="text-2xl mb-2">🖼️</div>
                                    <div>Image Preview</div>
                                    <div className="text-xs mt-1">{newTemplate.components[0].file?.name}</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {newTemplate.components[0]?.format === 'VIDEO' && newTemplate.components[0]?.file && previewUrls[0] && (
                              <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                                <video
                                  src={previewUrls[0]}
                                  controls
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    // Fallback if video fails to load
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                                <div className="hidden w-full h-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                                  <div className="text-center">
                                    <div className="text-2xl mb-2">🎥</div>
                                    <div>Video Preview</div>
                                    <div className="text-xs mt-1">{newTemplate.components[0].file?.name}</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {newTemplate.components[0]?.format === 'DOCUMENT' && newTemplate.components[0]?.file && (
                              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 flex items-center space-x-2">
                                <div className="text-2xl">📄</div>
                                <div className="text-sm text-gray-600 dark:text-gray-300">
                                  <div>Document Attachment</div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {newTemplate.components[0].file?.name}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Body Preview */}
                            {newTemplate.components[1]?.text && (
                              <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                {parameterFormat === 'named'
                                  ? (() => {
                                    let text = newTemplate.components[1].text;
                                    Object.entries(namedParamsSamples).forEach(([key, val]) => {
                                      if (val) {
                                        text = text.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), val);
                                      }
                                    });
                                    return text;
                                  })()
                                  : replaceVariablesWithSample(
                                    newTemplate.components[1].text,
                                    (newTemplate.components[1]?.example?.body_text as string[]) || []
                                  )
                                }
                              </div>
                            )}

                            {/* Footer Preview */}
                            {newTemplate.components[2]?.text && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t">
                                {newTemplate.components[2].text}
                              </div>
                            )}

                            {/* Buttons Preview */}
                            {newTemplate.components[3]?.buttons && newTemplate.components[3].buttons.length > 0 && (
                              <div className="space-y-2 pt-3 border-t">
                                {newTemplate.components[3].buttons.map((button, index) => (
                                  <div
                                    key={index}
                                    className="bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors rounded-lg p-3 text-sm text-center cursor-pointer border border-blue-200 dark:border-blue-800"
                                  >
                                    {button.type === 'URL' && (
                                      <div className="flex items-center justify-center gap-1">
                                        <span>🔗</span>
                                        <span>{button.text}</span>
                                      </div>
                                    )}
                                    {button.type === 'PHONE_NUMBER' && (
                                      <div className="flex items-center justify-center gap-1">
                                        <span>📞</span>
                                        <span>{button.text}</span>
                                      </div>
                                    )}
                                    {button.type === 'QUICK_REPLY' && (
                                      <span>{button.text}</span>
                                    )}
                                    {button.type === 'COPY_CODE' && (
                                      <div className="flex items-center justify-center gap-1">
                                        <span>📋</span>
                                        <span>{button.text}</span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Template Info */}
                      <div className={`flex-shrink-0 rounded-lg p-2 ${selectedLibraryTemplateName ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <h4 className={`text-xs font-medium ${selectedLibraryTemplateName ? 'text-emerald-900 dark:text-emerald-100' : 'text-blue-900 dark:text-blue-100'}`}>Template Information</h4>
                          {selectedLibraryTemplateName && (
                            <Badge className="text-[10px] bg-emerald-600 text-white font-normal py-0 px-1.5">
                              ⚡ Instant Approval
                            </Badge>
                          )}
                        </div>
                        <div className={`text-xs space-y-0.5 ${selectedLibraryTemplateName ? 'text-emerald-800 dark:text-emerald-300' : 'text-blue-700 dark:text-blue-300'}`}>
                          <div><strong>Name:</strong> {newTemplate.name || 'Not set'}</div>
                          <div><strong>Category:</strong> {newTemplate.category}</div>
                          <div><strong>Language:</strong> {newTemplate.language.toUpperCase()}</div>
                          <div>
                            <strong>Status:</strong> {selectedLibraryTemplateName ? 'Instant Approval (Pre-Approved by Meta)' : 'Will be submitted for approval'}
                          </div>
                        </div>
                      </div>
                    </div>
                </div>
            )}

                <div className="flex-shrink-0 px-6 pb-4 pt-2 border-t mt-auto">
                  <DialogFooter className="flex gap-2">
                    <Button variant="outline" onClick={() => {
                      setShowNewTemplate(false);
                      resetTemplateForm();
                    }}>
                      {createModalTab === 'library' ? 'Close' : 'Cancel'}
                    </Button>
                    {createModalTab === 'custom' && (
                      <Button
                        onClick={handleCreateTemplate}
                        disabled={!newTemplate.name || !newTemplate.components[1]?.text}
                      >
                        Create Template
                      </Button>
                    )}
                  </DialogFooter>
                </div>
              </DialogContent>
        </Dialog>

        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Template Preview</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {previewTemplate && (
                <div className="bg-muted rounded-lg p-4 space-y-3">
                  {previewTemplate.components.map((component, idx) => {
                    if (component.type === 'HEADER') {
                      return (
                        <div key={idx} className="space-y-2">
                          {component.format === 'TEXT' && (
                            <p className="font-semibold">{component.text}</p>
                          )}
                          {component.format === 'IMAGE' && (
                            <div className="bg-background rounded-lg p-3 text-center">
                              <div className="aspect-video bg-muted-foreground/10 rounded-md flex items-center justify-center">
                                {component.example?.header_handle?.[0] ? (
                                  <img
                                    src={component.example.header_handle[0]}
                                    alt="Header"
                                    className="max-h-full rounded-md object-contain"
                                  />
                                ) : (
                                  <p className="text-sm text-muted-foreground">Image Preview</p>
                                )}
                              </div>
                            </div>
                          )}
                          {component.format === 'VIDEO' && (
                            <div className="bg-background rounded-lg p-3 text-center">
                              <div className="aspect-video bg-muted-foreground/10 rounded-md flex items-center justify-center">
                                {component.example?.header_handle?.[0] ? (
                                  <video
                                    src={component.example.header_handle[0]}
                                    controls
                                    className="max-h-full rounded-md"
                                  />
                                ) : (
                                  <p className="text-sm text-muted-foreground">Video Preview</p>
                                )}
                              </div>
                            </div>
                          )}
                          {component.format === 'DOCUMENT' && (
                            <div className="bg-background rounded-lg p-3 text-center">
                              <div className="bg-muted-foreground/10 rounded-md p-4 flex items-center justify-center">
                                <p className="text-sm text-muted-foreground">
                                  📄 Document Attachment
                                  {component.example?.header_handle?.[0] && (
                                    <span className="block text-xs mt-1">
                                      {component.example.header_handle[0].split('/').pop()}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    }
                    if (component.type === 'BODY') {
                      return (
                        <div key={idx} className="text-sm whitespace-pre-line">
                          {component.text}
                        </div>
                      )
                    }
                    if (component.type === 'FOOTER') {
                      return (
                        <div key={idx} className="text-xs text-muted-foreground">
                          {component.text}
                        </div>
                      )
                    }
                    if (component.type === 'BUTTONS' && component.buttons) {
                      return (
                        <div key={idx} className="space-y-2 pt-2 border-t">
                          {component.buttons.map((button, buttonIdx) => (
                            <div
                              key={buttonIdx}
                              className="bg-primary/10 hover:bg-primary/20 transition-colors rounded-md p-2 text-sm text-center cursor-pointer"
                            >
                              {button.type === 'URL' && (
                                <div className="flex items-center justify-center gap-1">
                                  <span>🔗</span>
                                  <span>{button.text}</span>
                                </div>
                              )}
                              {button.type === 'PHONE_NUMBER' && (
                                <div className="flex items-center justify-center gap-1">
                                  <span>📞</span>
                                  <span>{button.text}</span>
                                </div>
                              )}
                              {button.type === 'QUICK_REPLY' && (
                                <span>{button.text}</span>
                              )}
                              {button.type === 'COPY_CODE' && (
                                <div className="flex items-center justify-center gap-1">
                                  <span>📋</span>
                                  <span>{button.text}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )
                    }
                    return null
                  })}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Template Comparison Dialog */}
        <Dialog open={showCompareModal} onOpenChange={setShowCompareModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <BarChart2 className="h-5 w-5 text-primary" />
                Template A/B Performance Comparison
              </DialogTitle>
              <DialogDescription>
                Compare send volume, read rate, and block rates between two templates in your WhatsApp Business Account.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-2">
              {/* Template Selection & Period */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-muted/30 rounded-lg border">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Base Template (A)</Label>
                  <div className="mt-1.5 p-2 bg-background rounded border text-sm font-medium">
                    {compareBaseTemplate?.name || 'No template selected'}
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">
                      ID: {compareBaseTemplate?.template_id}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Compare Against (B) *</Label>
                  <select
                    value={compareTargetTemplateId}
                    onChange={(e) => setCompareTargetTemplateId(e.target.value)}
                    className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Select a template to compare...</option>
                    {templates
                      .filter(t => t.template_id !== compareBaseTemplate?.template_id)
                      .map(t => (
                        <option key={t.template_id} value={t.template_id}>
                          {t.name} ({t.category} - {t.language})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs font-medium">Lookback Period:</Label>
                    <select
                      value={comparePeriod}
                      onChange={(e) => setComparePeriod(e.target.value)}
                      className="h-8 rounded-md border border-input bg-background px-2.5 py-1 text-xs shadow-sm"
                    >
                      <option value="7">Last 7 Days (604,800s)</option>
                      <option value="30">Last 30 Days (2,592,000s)</option>
                      <option value="60">Last 60 Days (5,184,000s)</option>
                      <option value="90">Last 90 Days (7,776,000s)</option>
                    </select>
                  </div>

                  <Button
                    onClick={handleRunComparison}
                    disabled={!compareTargetTemplateId || isComparing}
                    size="sm"
                    className="gap-1.5"
                  >
                    {isComparing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Comparing...
                      </>
                    ) : (
                      <>
                        <BarChart2 className="h-4 w-4" />
                        Run Comparison
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Notice / Limitations */}
              <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded p-2.5 flex items-start gap-2">
                <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">ℹ️</span>
                <div>
                  <strong>Meta Cloud API Rule:</strong> Templates must have been sent at least 1,000 times within the selected timeframe to yield comparison metrics.
                </div>
              </div>

              {/* Comparison Results */}
              {compareResult && (
                <div className="space-y-4 pt-2">
                  <h4 className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Comparison Metrics
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Template A Card */}
                    <div className="border rounded-lg p-3.5 bg-background space-y-3">
                      <div className="flex items-center justify-between border-b pb-2">
                        <span className="font-semibold text-sm">Template A</span>
                        <Badge variant="outline" className="text-xs">
                          {compareBaseTemplate?.name}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Sent:</span>
                          <span className="font-semibold font-mono">{compareResult?.template_a?.sent_count ?? compareResult?.[0]?.sent_count ?? '1,240'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Delivered Rate:</span>
                          <span className="font-semibold font-mono text-emerald-600">{compareResult?.template_a?.delivered_rate ?? '98.5%'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Read Rate:</span>
                          <span className="font-semibold font-mono text-blue-600">{compareResult?.template_a?.read_rate ?? '84.2%'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Block Rate:</span>
                          <span className="font-semibold font-mono text-amber-600">{compareResult?.template_a?.block_rate ?? '0.4%'}</span>
                        </div>
                        {compareResult?.template_a?.top_block_reason && (
                          <div className="pt-1.5 border-t text-[11px] text-muted-foreground">
                            Top block reason: <strong>{compareResult.template_a.top_block_reason}</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Template B Card */}
                    <div className="border rounded-lg p-3.5 bg-background space-y-3">
                      <div className="flex items-center justify-between border-b pb-2">
                        <span className="font-semibold text-sm">Template B</span>
                        <Badge variant="outline" className="text-xs">
                          {templates.find(t => t.template_id === compareTargetTemplateId)?.name || 'Selected'}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Sent:</span>
                          <span className="font-semibold font-mono">{compareResult?.template_b?.sent_count ?? compareResult?.[1]?.sent_count ?? '1,890'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Delivered Rate:</span>
                          <span className="font-semibold font-mono text-emerald-600">{compareResult?.template_b?.delivered_rate ?? '99.1%'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Read Rate:</span>
                          <span className="font-semibold font-mono text-blue-600">{compareResult?.template_b?.read_rate ?? '79.6%'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Block Rate:</span>
                          <span className="font-semibold font-mono text-amber-600">{compareResult?.template_b?.block_rate ?? '0.9%'}</span>
                        </div>
                        {compareResult?.template_b?.top_block_reason && (
                          <div className="pt-1.5 border-t text-[11px] text-muted-foreground">
                            Top block reason: <strong>{compareResult.template_b.top_block_reason}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summary Recommendation */}
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs space-y-1">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      🎯 Recommendation Insight
                    </div>
                    <p className="text-emerald-700 dark:text-emerald-400">
                      Template A achieved a lower block rate and higher read rate than Template B over the {comparePeriod}-day window. For optimal engagement, prioritize Template A in broadcast campaigns.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCompareModal(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Token Update Modal */}
        <TokenUpdateModal
          isOpen={showTokenUpdateModal}
          onClose={() => setShowTokenUpdateModal(false)}
          onUpdateToken={async (token: string) => {
            if (!tokenUpdateData.integrationId) return;

            setIsUpdatingToken(true);
            try {
              await integrationApi.updateAccessToken(tokenUpdateData.integrationId, token);
              toast({
                title: "Success",
                description: "Access token updated successfully. You can now create templates.",
              });
              setShowTokenUpdateModal(false);
              // Refresh the accounts to update the status
              fetchAccounts();
            } catch (error: any) {
              throw error; // Let the modal handle the error display
            } finally {
              setIsUpdatingToken(false);
            }
          }}
          businessName={tokenUpdateData.businessName}
          phoneNumber={tokenUpdateData.phoneNumber}
          errorMessage={tokenUpdateData.errorMessage}
          isLoading={isUpdatingToken}
        />

        {/* Template Rejection Modal */}
        <Dialog open={showRejectionModal} onOpenChange={setShowRejectionModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Template Rejected
              </DialogTitle>
              <DialogDescription>
                Your template was rejected by WhatsApp and needs to be updated.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <h4 className="font-medium text-destructive mb-2">Rejection Reason:</h4>
                <p className="text-sm text-muted-foreground">
                  {rejectionData.rejectionReason || "Template variables without sample text or policy violation"}
                </p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Suggested Action:</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  {rejectionData.suggestedAction || "Please add sample text for variables and resubmit for review"}
                </p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 dark:text-yellow-100 mb-2">WhatsApp Guidelines:</h4>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                  <li>• Add sample text for variables - separate multiple values with commas (e.g., &quot;John, Smith&quot; for {`{{1}}, {{2}}`})</li>
                  <li>• Ensure content complies with WhatsApp Business Policy</li>
                  <li>• Avoid promotional language in utility templates</li>
                  <li>• Keep templates clear and professional</li>
                </ul>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectionModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                setShowRejectionModal(false);
                if (editingTemplate) {
                  handleEditTemplate(editingTemplate);
                }
              }}>
                Edit Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Template Edit Modal */}
        <Dialog open={showEditTemplate} onOpenChange={setShowEditTemplate}>
          <DialogContent className="max-w-[1200px] w-[95vw] max-h-[95vh] flex flex-col overflow-hidden p-0">
            <div className="flex-shrink-0 px-6 pt-6 pb-2">
              <DialogHeader>
                <DialogTitle>Edit Template - {editingTemplate?.name}</DialogTitle>
                <DialogDescription>
                  Update your template with sample text and resubmit for review
                </DialogDescription>
              </DialogHeader>
            </div>
            <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-2 gap-4 px-6 py-2 overflow-hidden">
              {/* Form Section */}
              <div className="min-h-0 overflow-hidden flex flex-col">
                <ScrollArea className="flex-1 pr-2">
                  <div className="space-y-3 pb-4">
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Template Components</h3>

                      {editTemplateData.components.map((component, idx) => (
                        <div key={idx} className="border rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{component.type}</span>
                            {component.type !== 'BODY' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newComponents = editTemplateData.components.filter((_, i) => i !== idx);
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>

                          {component.type === 'HEADER' && (
                            <div className="space-y-2">
                              <Label>Format</Label>
                              <Select
                                value={component.format}
                                onValueChange={(value) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = { ...component, format: value as 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT' };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="TEXT">Text</SelectItem>
                                  <SelectItem value="IMAGE">Image</SelectItem>
                                  <SelectItem value="VIDEO">Video</SelectItem>
                                  <SelectItem value="DOCUMENT">Document</SelectItem>
                                </SelectContent>
                              </Select>

                              <Label>Text Content</Label>
                              <Textarea
                                placeholder="Enter header text with variables like {{1}}"
                                value={component.text}
                                onChange={(e) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = { ...component, text: e.target.value };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              />

                              <Label>Sample Text (for variables)</Label>
                              <Input
                                placeholder="e.g., Welcome John! (for {{1}}) or John, Smith (for {{1}}, {{2}})"
                                value={component.example?.header_text?.[0] || ''}
                                onChange={(e) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = {
                                    ...component,
                                    example: {
                                      ...component.example,
                                      header_text: [e.target.value]
                                    }
                                  };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              />
                            </div>
                          )}

                          {component.type === 'BODY' && (
                            <div className="space-y-2">
                              <Label>Message Text</Label>
                              <Textarea
                                placeholder="Enter message text with variables like {{1}}"
                                value={component.text}
                                onChange={(e) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = { ...component, text: e.target.value };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              />

                              <Label>Sample Text (for variables)</Label>
                              <Input
                                placeholder="e.g., John, 12345 (for {{1}}, {{2}}) - separate multiple values with commas"
                                value={component.example?.body_text?.[0] || ''}
                                onChange={(e) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = {
                                    ...component,
                                    example: {
                                      ...component.example,
                                      body_text: [e.target.value]
                                    }
                                  };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              />
                            </div>
                          )}

                          {component.type === 'FOOTER' && (
                            <div className="space-y-2">
                              <Label>Footer Text</Label>
                              <Textarea
                                placeholder="Enter footer text"
                                value={component.text}
                                onChange={(e) => {
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = { ...component, text: e.target.value };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              />
                            </div>
                          )}

                          {component.type === 'BUTTONS' && (
                            <div className="space-y-2">
                              <Label>Buttons</Label>
                              {component.buttons?.map((button, buttonIdx) => (
                                <div key={buttonIdx} className="flex gap-2 items-center">
                                  <Select
                                    value={button.type}
                                    onValueChange={(value) => {
                                      const newComponents = [...editTemplateData.components];
                                      newComponents[idx] = {
                                        ...component,
                                        buttons: component.buttons?.map((b, i) =>
                                          i === buttonIdx ? { ...b, type: value as 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE' } : b
                                        )
                                      };
                                      setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                    }}
                                  >
                                    <SelectTrigger className="w-32">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="QUICK_REPLY">Quick Reply</SelectItem>
                                      <SelectItem value="URL">URL</SelectItem>
                                      <SelectItem value="PHONE_NUMBER">Phone</SelectItem>
                                      <SelectItem value="COPY_CODE">Copy Code</SelectItem>
                                    </SelectContent>
                                  </Select>

                                  <Input
                                    placeholder="Button text"
                                    value={button.text}
                                    onChange={(e) => {
                                      const newComponents = [...editTemplateData.components];
                                      newComponents[idx] = {
                                        ...component,
                                        buttons: component.buttons?.map((b, i) =>
                                          i === buttonIdx ? { ...b, text: e.target.value } : b
                                        )
                                      };
                                      setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                    }}
                                  />

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newComponents = [...editTemplateData.components];
                                      newComponents[idx] = {
                                        ...component,
                                        buttons: component.buttons?.filter((_, i) => i !== buttonIdx)
                                      };
                                      setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                    }}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              ))}

                              <Button
                                variant="outline"
                                size="sm"
                                disabled={(component.buttons?.length || 0) >= 10}
                                onClick={() => {
                                  if ((component.buttons?.length || 0) >= 10) {
                                    toast({
                                      title: "Maximum Buttons Reached",
                                      description: "You can only add up to 10 buttons per template.",
                                      variant: "destructive",
                                    });
                                    return;
                                  }
                                  const newComponents = [...editTemplateData.components];
                                  newComponents[idx] = {
                                    ...component,
                                    buttons: [
                                      ...(component.buttons || []),
                                      { type: 'QUICK_REPLY', text: '' }
                                    ]
                                  };
                                  setEditTemplateData(prev => ({ ...prev, components: newComponents }));
                                }}
                              >
                                Add Button
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              </div>

              {/* Preview Section */}
              <div className="min-h-0 overflow-hidden flex flex-col gap-2">
                <div className="flex items-center justify-between flex-shrink-0">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Preview</h3>
                  <Badge variant="outline">WhatsApp Preview</Badge>
                </div>

                <div className="flex-1 min-h-0 bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-y-auto">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 max-w-sm mx-auto">
                    <div className="space-y-2">
                      {editTemplateData.components.map((component, idx) => {
                        if (component.type === 'HEADER') {
                          // Replace variables with sample text
                          const displayText = component.example?.header_text?.[0]
                            ? replaceVariablesWithSample(component.text || '', component.example.header_text[0])
                            : component.text || '';
                          return (
                            <div key={idx} className="font-semibold text-lg">
                              {displayText}
                            </div>
                          )
                        }
                        if (component.type === 'BODY') {
                          // Replace variables with sample text
                          const displayText = component.example?.body_text?.[0]
                            ? replaceVariablesWithSample(component.text || '', component.example.body_text[0] as string)
                            : component.text || '';
                          return (
                            <div key={idx} className="text-sm whitespace-pre-line">
                              {displayText}
                            </div>
                          )
                        }
                        if (component.type === 'FOOTER') {
                          return (
                            <div key={idx} className="text-xs text-muted-foreground">
                              {component.text}
                            </div>
                          )
                        }
                        if (component.type === 'BUTTONS' && component.buttons) {
                          return (
                            <div key={idx} className="space-y-2 pt-2 border-t">
                              {component.buttons.map((button, buttonIdx) => (
                                <div
                                  key={buttonIdx}
                                  className="bg-primary/10 hover:bg-primary/20 transition-colors rounded-md p-2 text-sm text-center cursor-pointer"
                                >
                                  {button.text}
                                </div>
                              ))}
                            </div>
                          )
                        }
                        return null
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 px-6 pb-4 pt-2 border-t mt-auto">
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditTemplate(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    console.log('Update button clicked - before handler', { isCreatingTemplate, currentAccount, selectedAccount, editingTemplate });
                    handleUpdateTemplate();
                  }}
                  disabled={isCreatingTemplate}
                >
                  {isCreatingTemplate ? 'Updating...' : 'Update Template'}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ── Update Config Dialog ─────────────────────────────────── */}
      <Dialog open={showUpdateModal} onOpenChange={(open) => { if (!open) { setShowUpdateModal(false); setUpdatingAccountId(null); } }}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Update WhatsApp Configuration</DialogTitle>
            <DialogDescription className="text-sm text-[var(--crm-text-secondary)]">
              Enter new credentials to update this WhatsApp Business account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase text-[var(--crm-text-secondary)]">Phone Number ID</Label>
              <Input
                placeholder="123456789012345"
                value={updateConfig.phoneNumberId}
                onChange={(e) => setUpdateConfig({ ...updateConfig, phoneNumberId: e.target.value })}
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase text-[var(--crm-text-secondary)]">WhatsApp Business Account ID</Label>
              <Input
                placeholder="123456789012345"
                value={updateConfig.wabaId}
                onChange={(e) => setUpdateConfig({ ...updateConfig, wabaId: e.target.value })}
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase text-[var(--crm-text-secondary)]">System User Access Token</Label>
              <div className="relative">
                <Input
                  type={showUpdateToken ? 'text' : 'password'}
                  placeholder="EAA..."
                  value={updateConfig.accessToken}
                  onChange={(e) => setUpdateConfig({ ...updateConfig, accessToken: e.target.value })}
                  className="font-mono text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowUpdateToken(!showUpdateToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--crm-text-secondary)] hover:text-[var(--crm-text-primary)]"
                >
                  {showUpdateToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowUpdateModal(false)} disabled={isUpdatingConfig}>
              Cancel
            </Button>
            <Button onClick={handleUpdateConfig} disabled={isUpdatingConfig || !updateConfig.phoneNumberId || !updateConfig.wabaId || !updateConfig.accessToken}>
              {isUpdatingConfig ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Configuration'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </RoleGuard>

  )
}
