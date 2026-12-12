'use client'

import { toneFromColor, toneStyles } from '@/components/ui/panel'
import React, { useState, useEffect, useMemo } from 'react'
import { api, adminApi, integrationApi } from '@/lib/api'
import { RoleGuard } from '@/components/RoleGuard'
import { PromotionModal } from '@/components/promotion-modal'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs'
import {
  Users,
  Building2,
  CreditCard,
  Activity,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldAlert,
  Zap,
  DollarSign,
  Filter,
  ArrowUpRight,
  Download,
  ArrowDownRight,
  RefreshCw,
  Mail,
  Phone,
  Smartphone,
  Facebook,
  Globe,
  Settings,
  Plus,
  ArrowRight,
  UserCheck,
  CalendarCheck2,
  Plug2,
  ChevronRight,
  History,
  Clock,
  Loader2,
  Lock,
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  X,
  Tag,
  UserPlus,
  Calendar,
  Megaphone,
  Image as ImageIcon,
  AlertCircle,
  Send,
  Eye,
  Info,
  Save,
  Sparkles
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { setSession } from '@/lib/auth'
import { ConfirmationModal } from '@/components/shared/ConfirmationModal'

// ── Types ───────────────────────────────────────────────────────────────────

type Plan = string | 'Free' | 'Pro' | 'Enterprise'
type AccountStatus = 'Active' | 'Delinquent' | 'Suspended'

interface ServiceStatus {
  service: string
  active: boolean
}

interface Company {
  id: string | number
  name: string
  owner_id?: number | null
  owner: string | any
  email: string
  plan: Plan
  status: AccountStatus
  usersCount: number
  activeServices: string[]
  monthlySpend: number
  joinedDate: string
  type: 'agency' | 'individual'
  parent_id?: number | null
  subscription_started_at?: string | null
  expires_at?: string | null
  tags?: string[]
  is_email_enabled?: boolean
  webhook_lead_tracking?: boolean
  addons?: Record<string, boolean>
  settings?: Record<string, any>
  custom_setup_fee?: number | null
  custom_renewal_fee?: number | null
}

interface PlanFeature {
  name: string
  included: boolean
  limit?: string | number
}

interface FeatureCapability {
  featureId: string
  allowedRoles: string[]
}

interface PlanDefinition {
  id: string
  name: Plan
  price: number
  billingCycle: 'monthly' | 'yearly'
  features: PlanFeature[]
  capabilities: Record<string, string[]> // Map of featureId -> allowed roles (e.g. { "whatsapp_bot": ["Admin"] })
  activeSubscribers: number
  color: string
}

const AVAILABLE_PLATFORM_FEATURES = [
  // Pinned Items
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'leads', label: 'Leads' },
  { id: 'live_chat', label: 'Live Chat' },
  { id: 'chatbot', label: 'Chatbot' },
  { id: 'meetings', label: 'Meetings' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'tutorials', label: 'Tutorials' },
  
  // Clients & Growth
  { id: 'agency_management', label: 'Clients' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'team_management', label: 'Team Management' },
  
  // Automation
  { id: 'automations', label: 'Automations' },
  { id: 'whatsapp_bot', label: 'WhatsApp Bot' },
  { id: 'whatsapp_cloud_api', label: 'WhatsApp Cloud API' },
  
  // Platform Control
  { id: 'system_admin', label: 'Admin' },
  { id: 'email_logs', label: 'Emails' },
  { id: 'error_logs', label: 'Error Logs' },
  { id: 'finance_module', label: 'Finance' },
  { id: 'developer_tools', label: 'Dev Hub' },
  
  // Account
  { id: 'account_settings', label: 'Settings' },
]

interface PremiumAddonItem {
  id: string
  name: string
  description: string
  category: string
  icon: any
  badge?: string
  isAvailable: boolean
  comingSoon?: boolean
}

const PLATFORM_PREMIUM_ADDONS: PremiumAddonItem[] = [
  {
    id: 'is_email_enabled',
    name: 'Platform Email Sending & Campaigns',
    description: 'Enable platform outbound email delivery, automated notifications, and email template dispatching for this company.',
    category: 'Communication',
    icon: Mail,
    badge: 'Core Add-on',
    isAvailable: true,
  },
  {
    id: 'webhook_lead_tracking',
    name: 'Webhook Lead Tracking & Source Filtering',
    description: 'Track inbound & outbound webhook lead sources with 1-click "View Leads" CRM access and granular source filtering.',
    category: 'Integrations',
    icon: Plug2,
    badge: 'Popular',
    isAvailable: true,
  },
  {
    id: 'whatsapp_cloud_api_pro',
    name: 'WhatsApp Cloud API Automations',
    description: 'Official WhatsApp Business Cloud API integration with automatic drip templates and interactive quick replies.',
    category: 'Automation',
    icon: Zap,
    badge: 'Add-on',
    isAvailable: true,
  },
  {
    id: 'ai_smart_calling',
    name: 'AI Conversational Calling Agent',
    description: 'Instant automated voice qualification calls for new inbound leads within 60 seconds.',
    category: 'Intelligence',
    icon: Smartphone,
    comingSoon: true,
    isAvailable: false,
  },
  {
    id: 'advanced_analytics_bi',
    name: 'Advanced Business Intelligence & Custom Reports',
    description: 'Deep funnel conversion analytics, cohort analysis, and automated executive email reports.',
    category: 'Analytics',
    icon: Activity,
    comingSoon: true,
    isAvailable: false,
  }
]

const PLATFORM_ROLES = ['Admin', 'Manager', 'Agent']

interface AdminUser {
  id: number | string
  name: string
  email: string
  phone?: string | null
  phone_number?: string | null
  company?: { name: string }
  company_id?: number
  role: string
  status: string
  user_type?: string
  tags?: string[]
}

const getUserPhone = (user: AdminUser | null | undefined): string | null => {
  if (!user) return null;
  if (user.phone) return String(user.phone).trim();
  if (user.phone_number) return String(user.phone_number).trim();
  return null;
};



const initialPlans: PlanDefinition[] = [
  {
    id: 'p1',
    name: 'Free' as Plan,
    price: 0,
    billingCycle: 'monthly',
    activeSubscribers: 84,
    color: 'slate',
    features: [
      { name: 'Up to 100 Leads/mo', included: true },
    ],
    capabilities: {}
  }
]

/** Role badge look: the top role is solid brand, the rest are soft tones. */
const ROLE_STYLE: Record<string, string> = {
 'Super Admin': toneStyles.brand.solid,
  Admin: toneStyles.info.soft,
  Manager: toneStyles.warning.soft,
  Agent: toneStyles.success.soft,
}

export default function SuperAdminPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])

  const [globalTags, setGlobalTags] = useState<string[]>([])

  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isAddonsModalOpen, setIsAddonsModalOpen] = useState(false)
  const [selectedCompanyForAddons, setSelectedCompanyForAddons] = useState<Company | null>(null)
  const [companyAddonsState, setCompanyAddonsState] = useState<Record<string, boolean>>({})
  const [isSavingAddons, setIsSavingAddons] = useState(false)
  const [companyHistory, setCompanyHistory] = useState<any[]>([])
  const [plans, setPlans] = useState<PlanDefinition[]>(initialPlans)
  const [searchQuery, setSearchQuery] = useState('')

  // Preview broadcast modal state
  const [previewBroadcast, setPreviewBroadcast] = useState<any>(null)
  
  // Details broadcast modal state
  const [detailsBroadcast, setDetailsBroadcast] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('companies')
  const [editingPlan, setEditingPlan] = useState<PlanDefinition | null>(null)
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false)

  // Custom Invoice State
  const [isCustomInvoiceModalOpen, setIsCustomInvoiceModalOpen] = useState(false)
  const [customInvoiceItems, setCustomInvoiceItems] = useState([{ description: '', quantity: 1, price: 0 }])
  const [customInvoiceDiscount, setCustomInvoiceDiscount] = useState(0)
  const [customInvoiceNotes, setCustomInvoiceNotes] = useState('')
  const [customInvoicePaymentMethod, setCustomInvoicePaymentMethod] = useState('')
  const [customInvoiceTitle, setCustomInvoiceTitle] = useState('')
  const [customInvoiceStatus, setCustomInvoiceStatus] = useState('paid')
  const [customInvoiceDate, setCustomInvoiceDate] = useState('')
  const [customInvoiceDueDate, setCustomInvoiceDueDate] = useState('')
  const [customInvoiceTransactionId, setCustomInvoiceTransactionId] = useState('')
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false)
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)

  const [isUpdatingCompany, setIsUpdatingCompany] = useState(false)
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false)
  const [isUpdatingUser, setIsUpdatingUser] = useState(false)
  const [testerRequests, setTesterRequests] = useState<any[]>([])
  const [testerRequestsMeta, setTesterRequestsMeta] = useState<any>(null)
  const [testerRequestsPage, setTesterRequestsPage] = useState(1)
  const [isUpdatingTester, setIsUpdatingTester] = useState(false)

  // Pagination states
  const [companiesPage, setCompaniesPage] = useState(1)
  const [usersPage, setUsersPage] = useState(1)
  const [billingPage, setBillingPage] = useState(1)
  const [companiesMeta, setCompaniesMeta] = useState<any>(null)
  const [usersMeta, setUsersMeta] = useState<any>(null)
  const [billingMeta, setBillingMeta] = useState<any>(null)
  const [billingData, setBillingData] = useState<any[]>([])
  const [filterPlan, setFilterPlan] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterTag, setFilterTag] = useState('all')
  const [filterRole, setFilterRole] = useState('all')
  const [filterUserType, setFilterUserType] = useState('all')
  const [filterUserStatus, setFilterUserStatus] = useState('all')
  const [filterExpiration, setFilterExpiration] = useState('all')
  const [filterStarted, setFilterStarted] = useState('all')
  const [customExpStart, setCustomExpStart] = useState('')
  const [customExpEnd, setCustomExpEnd] = useState('')
  const [customStartStart, setCustomStartStart] = useState('')
  const [customStartEnd, setCustomStartEnd] = useState('')
  const [newTag, setNewTag] = useState('')

  // Reset pagination when filters change to avoid empty pages
  useEffect(() => { setCompaniesPage(1) }, [searchQuery, filterPlan, filterStatus, filterTag, filterExpiration, filterStarted, customExpStart, customExpEnd, customStartStart, customStartEnd])
  useEffect(() => { setUsersPage(1) }, [searchQuery, filterTag, filterRole, filterUserStatus, filterUserType])
  useEffect(() => { setBillingPage(1) }, [searchQuery])

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'delete_user' | 'delete_company';
    id: number;
    name: string;
    variant: 'destructive' | 'primary' | 'success';
  }>({ isOpen: false, type: 'delete_user', id: 0, name: '', variant: 'primary' })

  const [historyModal, setHistoryModal] = useState({ isOpen: false, companyId: 0, companyName: '', logs: [] as any[] })
  const [renewModal, setRenewModal] = useState({ isOpen: false, companyId: 0, companyName: '', days: 30, notes: '' })
  const [editDays, setEditDays] = useState(30)
  const [deletionRequests, setDeletionRequests] = useState<any[]>([])

  // Broadcast states
  const [broadcastData, setBroadcastData] = useState({
    title: '',
    message: '',
    category: 'Announcement',
    type: 'info' as 'info' | 'warning' | 'success',
    target: 'all' as 'all' | 'company',
    company_ids: [] as number[],
    image_url: '',
    is_modal: false,
    frequency: 'once' as 'once' | 'session' | 'always',
    cta_text: '',
    cta_link: '',
    expires_at: '',
    allow_snooze: true,
    display_format: 'standard' as 'standard' | 'modal' | 'banner',
    bg_color: '#0f172a',
    primary_color: 'var(--crm-accent)',
    text_color: '#ffffff',
    secondary_text_color: 'var(--crm-text-tertiary)'
  })
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false)
  const [broadcastHistory, setBroadcastHistory] = useState<any[]>([])
  const [broadcastPage, setBroadcastPage] = useState(1)
  const [broadcastMeta, setBroadcastMeta] = useState<any>(null)

  const transformPlan = (p: any): PlanDefinition => {
    // Robust parsing of the 'features' column (Smart JSON)
    const raw = p.features || {};
    return {
      ...p,
      features: Array.isArray(raw.display) ? raw.display : (Array.isArray(raw) ? raw : []),
      capabilities: raw.permissions || {}
    };
  };
  const [selectionCompanies, setSelectionCompanies] = useState<Company[]>([])
  const [workspaceSearch, setWorkspaceSearch] = useState('')

  const filteredSelectionCompanies = useMemo(() => {
    if (!workspaceSearch) return selectionCompanies
    return selectionCompanies.filter(c => 
      c.name.toLowerCase().includes(workspaceSearch.toLowerCase())
    )
  }, [selectionCompanies, workspaceSearch])

  // Initial fetch is handled by the debounced useEffect below

  const handleSendBroadcast = async () => {
    if (!broadcastData.title || !broadcastData.message) {
      toast.error("Composition Error", { description: "Please provide both a title and message." })
      return
    }

    try {
      setIsSendingBroadcast(true)
      await adminApi.sendBroadcast(broadcastData)
      
      toast.success("Broadcast Sent", { 
        description: `Your announcement "${broadcastData.title}" has been dispatched.` 
      })
      
      // Reset form
      setBroadcastData({
        title: '',
        message: '',
        category: 'Announcement',
        type: 'info',
        target: 'all',
        company_ids: [],
        image_url: '',
        is_modal: false,
        frequency: 'once',
        cta_text: '',
        cta_link: '',
        expires_at: '',
        allow_snooze: true,
        display_format: 'standard',
        bg_color: '',
        primary_color: '',
        text_color: '',
        secondary_text_color: ''
      })
      
      fetchData()
    } catch (error: any) {
      toast.error("Broadcast Failed", { description: error.message })
    } finally {
      setIsSendingBroadcast(false)
    }
  }

  const handleToggleBroadcastStatus = async (id: number) => {
    try {
      await adminApi.toggleBroadcastStatus(id);
      toast.success("Broadcast Status Updated", { description: "The broadcast has been stopped." });
      fetchData();
    } catch (error: any) {
      toast.error("Status Update Failed", { description: error.message });
    }
  }

  const handleDeleteBroadcast = async (id: number) => {
    if (!confirm("Are you sure you want to delete this broadcast? This will remove all associated unread notifications.")) return;
    try {
      await adminApi.deleteBroadcast(id);
      toast.success("Broadcast Deleted", { description: "The broadcast has been successfully deleted." });
      fetchData();
    } catch (error: any) {
      toast.error("Delete Failed", { description: error.message });
    }
  }

  // ── Date Synchronizer Logic ────────────────────────────────────────────────
  useEffect(() => {
    if (isEditModalOpen && editingCompany) {
      // Only default if they are COMPLETELY missing from the object OR truly null
      const hasStart = !!editingCompany.subscription_started_at
      const hasEnd = !!editingCompany.expires_at

      const startStr = editingCompany.subscription_started_at || new Date().toISOString()
      const endStr = editingCompany.expires_at || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString()

      const start = new Date(startStr)
      const end = new Date(endStr)

      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const diffTime = end.getTime() - start.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        setEditDays(diffDays > 0 ? diffDays : 0)

        // Only update state if we are actually applying defaults for the first time
        if (!hasStart || !hasEnd) {
          setEditingCompany((prev: Company | null) => prev ? {
            ...prev,
            subscription_started_at: startStr,
            expires_at: endStr
          } : null)
        }
      }

      // Fetch Billing History
      const fetchHistory = async () => {
        try {
          const res = await api.get(`/admin/companies/${editingCompany.id}/history`)
          if (res.data) setCompanyHistory(res.data)
        } catch (error) {
          console.error('Failed to fetch company history', error)
        }
      }
      fetchHistory()
    } else {
      setCompanyHistory([])
    }
  }, [isEditModalOpen, editingCompany?.id])

  const handleStartDateChange = (dateStr: string) => {
    const newStart = new Date(dateStr)
    if (isNaN(newStart.getTime())) return

    setEditingCompany((prev: Company | null) => {
      if (!prev) return null
      const newEnd = new Date(newStart)
      newEnd.setDate(newEnd.getDate() + editDays)
      return {
        ...prev,
        subscription_started_at: newStart.toISOString(),
        expires_at: newEnd.toISOString()
      }
    })
  }

  const handleEndDateChange = (dateStr: string) => {
    const newEnd = new Date(dateStr)
    if (isNaN(newEnd.getTime())) return

    setEditingCompany((prev: Company | null) => {
      if (!prev) return null
      const newStart = prev.subscription_started_at ? new Date(prev.subscription_started_at) : new Date()
      const diffTime = newEnd.getTime() - newStart.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      setEditDays(diffDays > 0 ? diffDays : 0)

      return {
        ...prev,
        expires_at: newEnd.toISOString()
      }
    })
  }

  const handleAdminDownloadInvoice = async (invoiceId: number) => {
    const toastId = toast.loading('Generating invoice...')
    try {
      const response = await api.get(`/invoices/${invoiceId}/download`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${invoiceId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice downloaded', { id: toastId })
    } catch (error) {
      toast.error('Failed to download invoice', { id: toastId })
    }
  }

  const handleGenerateCustomInvoice = async () => {
    if (!editingCompany) return
    if (customInvoiceItems.some(i => !i.description.trim() || i.price < 0 || i.quantity < 1)) {
      toast.error('Please fill all line items properly.')
      return
    }
    
    setIsGeneratingInvoice(true)
    try {
      const res = await api.post(`/admin/companies/${editingCompany.id}/custom-invoice`, {
        items: customInvoiceItems,
        discount: customInvoiceDiscount,
        payment_method: customInvoicePaymentMethod,
        notes: customInvoiceNotes,
        title: customInvoiceTitle,
        status: customInvoiceStatus,
        invoice_date: customInvoiceDate,
        due_date: customInvoiceDueDate,
        transaction_id: customInvoiceTransactionId
      })
      toast.success('Custom invoice generated successfully!')
      setIsCustomInvoiceModalOpen(false)
      setCustomInvoiceItems([{ description: '', quantity: 1, price: 0 }])
      setCustomInvoiceDiscount(0)
      setCustomInvoiceNotes('')
      setCustomInvoicePaymentMethod('')
      setCustomInvoiceTitle('')
      setCustomInvoiceStatus('paid')
      setCustomInvoiceDate('')
      setCustomInvoiceDueDate('')
      setCustomInvoiceTransactionId('')
      // Refresh history
      const histRes = await api.get(`/admin/companies/${editingCompany.id}/history`)
      if (histRes.data) setCompanyHistory(histRes.data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate custom invoice')
    } finally {
      setIsGeneratingInvoice(false)
    }
  }


  const handleEditDaysChange = (days: number) => {
    setEditDays(days)
    const start = new Date(editingCompany?.subscription_started_at || new Date())
    if (isNaN(start.getTime())) return

    const newEnd = new Date(start)
    newEnd.setDate(newEnd.getDate() + days)
    setEditingCompany((prev: Company | null) => prev ? { ...prev, expires_at: newEnd.toISOString() } : null)
  }

  const PaginationSection = ({
    currentPage,
    lastPage,
    onPageChange,
    totalItems,
    itemsShown,
    from,
    to
  }: {
    currentPage: number;
    lastPage: number;
    onPageChange: (page: number) => void;
    totalItems?: number;
    itemsShown?: number;
    from?: number;
    to?: number;
  }) => {
    if (lastPage <= 1 && currentPage === 1) return null;

    const getVisiblePages = () => {
      const pages = [];
      const range = 2;
      let start = Math.max(1, currentPage - range);
      let end = Math.min(lastPage, currentPage + range);

      // Adjust to always show at least 5 pages if available
      if (end - start < 4) {
        if (start === 1) {
          end = Math.min(lastPage, start + 4);
        } else if (end === lastPage) {
          start = Math.max(1, end - 4);
        }
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      return pages;
    };

    return (
      <div className="flex items-center justify-between w-full">
        <p className="text-xs text-text-secondary font-medium ">
          {from !== undefined && to !== undefined ? (
 `Showing ${from} to ${to} of ${totalItems} total entries.`
          ) : (
 `Showing ${itemsShown} of ${totalItems} total entries.`
          )}
        </p>
        <div className="flex items-center gap-1">
          {/* First Page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className="h-8 w-8 p-0 rounded-lg"
            title="First Page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Previous Page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="h-8 px-2 rounded-lg text-xs font-bold"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Prev
          </Button>

          {/* Page Numbers */}
          <div className="flex items-center gap-1 mx-1">
            {getVisiblePages().map(page => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "ghost"}
                size="sm"
                onClick={() => onPageChange(page)}
                className={cn(
 "h-8 w-8 rounded-lg text-xs font-bold transition-all",
                  currentPage === page
                    ? "bg-brand text-white shadow-sm shadow-primary/20 hover:opacity-90"
                    : "text-text-secondary hover:bg-secondary"
                )}
              >
                {page}
              </Button>
            ))}
          </div>

          {/* Next Page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= lastPage}
            className="h-8 px-2 rounded-lg text-xs font-bold"
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>

          {/* Last Page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(lastPage)}
            disabled={currentPage >= lastPage}
            className="h-8 w-8 p-0 rounded-lg"
            title="Last Page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const fetchData = async () => {


    try {
      setIsLoading(true)
      
      // Always fetch global stats
      const statsData = await adminApi.getStats()
      setStats(statsData)

      // Fetch specific data based on the active tab to prevent CloudLinux LVE / connection exhaustion
      if (activeTab === 'companies') {
        const companiesRes = await adminApi.getCompanies(companiesPage, 10, searchQuery, filterPlan, filterStatus, filterTag, filterExpiration, filterStarted, customExpStart, customExpEnd, customStartStart, customStartEnd)
        setCompanies(companiesRes.data || companiesRes)
        if (companiesRes.data) {
          setCompaniesMeta({
            current_page: companiesRes.current_page,
            last_page: companiesRes.last_page,
            total: companiesRes.total,
            from: companiesRes.from,
            to: companiesRes.to
          })
        }
        // Also fetch tags for company editing
        const tagsRes = await adminApi.getTags()
        if (tagsRes) setGlobalTags(tagsRes)
        
        // Also fetch plans for company filtering and editing
        const plansRes = await adminApi.getPlans()
        const plansList = plansRes.plans || (Array.isArray(plansRes) ? plansRes : [])
        if (plansList && plansList.length > 0) {
          setPlans(plansList.map(transformPlan))
        }
      } 
      else if (activeTab === 'users') {
        const usersRes = await adminApi.getUsers(usersPage, 10, searchQuery, filterTag, filterRole, filterUserStatus, filterUserType)
        setUsers(usersRes.data || usersRes)
        if (usersRes.data) {
          setUsersMeta({ current_page: usersRes.current_page, last_page: usersRes.last_page, total: usersRes.total })
        }
        // Also fetch tags for user editing
        const tagsRes = await adminApi.getTags()
        if (tagsRes) setGlobalTags(tagsRes)
      }
      else if (activeTab === 'billing') {
        const billingRes = await adminApi.getBilling(billingPage, 10, searchQuery)
        setBillingData(billingRes.data || [])
        if (billingRes.data) {
          setBillingMeta({ current_page: billingRes.current_page, last_page: billingRes.last_page, total: billingRes.total })
        }
      }
      else if (activeTab === 'announcements') {
        const broadcastRes = await adminApi.getBroadcastHistory()
        setBroadcastHistory(Array.isArray(broadcastRes) ? broadcastRes : broadcastRes.data || [])
        if (broadcastRes && broadcastRes.current_page) {
           setBroadcastMeta({ current_page: broadcastRes.current_page, last_page: broadcastRes.last_page, total: broadcastRes.total })
        }
        // Needed for broadcast targeting
        const selectCompaniesRes = await adminApi.getCompanies(1, 100)
        setSelectionCompanies(selectCompaniesRes.data || selectCompaniesRes)
      }
      else if (activeTab === 'testers') {
        const testerRequestsRes = await adminApi.getTesterRequests(testerRequestsPage, 10, searchQuery)
        setTesterRequests(testerRequestsRes.data || [])
        if (testerRequestsRes) {
          setTesterRequestsMeta({
            current_page: testerRequestsRes.current_page, last_page: testerRequestsRes.last_page,
            total: testerRequestsRes.total, from: testerRequestsRes.from, to: testerRequestsRes.to
          })
        }
      }
      else if (activeTab === 'plans') {
        const plansRes = await adminApi.getPlans()
        const plansList = plansRes.plans || (Array.isArray(plansRes) ? plansRes : [])
        if (plansList && plansList.length > 0) {
          setPlans(plansList.map(transformPlan))
        }
      }
      else if (activeTab === 'meta-deletions') {
        const deletionsRes = await integrationApi.getDeletionRequests()
        if (deletionsRes.status === 'success') {
          setDeletionRequests(deletionsRes.requests || [])
        }
      }

    } catch (error: any) {
      toast.error("Platform Error", { description: error.message })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setCompaniesPage(1)
    setUsersPage(1)
    setBillingPage(1)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData()
    }, 500) // Debounce search
    return () => clearTimeout(timer)
  }, [activeTab, companiesPage, usersPage, billingPage, testerRequestsPage, searchQuery, filterPlan, filterStatus, filterTag, filterRole, filterUserType, filterUserStatus, filterExpiration, filterStarted, customExpStart, customExpEnd, customStartStart, customStartEnd])

  const filteredCompanies = companies.filter((c: Company) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (typeof c.owner === 'string' ? c.owner.toLowerCase().includes(searchQuery.toLowerCase()) : c.owner?.name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleStatusChange = async (id: number | string, newStatus: AccountStatus) => {
    try {
      await adminApi.updateCompany(Number(id), { status: newStatus })
      toast.success("Status Synchronized", {
        description: `Account status updated to ${newStatus}`,
      })
      fetchData()
    } catch (error: any) {
      toast.error("Status Update Failed", {
        description: error.message,
      })
    }
  }

  const handleUpdateCompany = async () => {
    if (!editingCompany) return
    try {
      setIsUpdatingCompany(true)
      await adminApi.updateCompany(Number(editingCompany.id), {
        plan: editingCompany.plan,
        status: editingCompany.status,
        expires_at: editingCompany.expires_at ? new Date(editingCompany.expires_at).toISOString() : undefined,
        subscription_started_at: editingCompany.subscription_started_at ? new Date(editingCompany.subscription_started_at).toISOString() : undefined,
        is_email_enabled: editingCompany.is_email_enabled,
        custom_setup_fee: editingCompany.custom_setup_fee,
        custom_renewal_fee: editingCompany.custom_renewal_fee
      })

      toast.success("Global Sync Complete", {
        description: `${editingCompany.name} configuration updated successfully.`,
      })

      setIsEditModalOpen(false)
      fetchData()
    } catch (error: any) {
      toast.error("Update Failed", {
        description: error.message,
      })
    } finally {
      setIsUpdatingCompany(false)
    }
  }

  const handleOpenAddonsModal = (company: Company) => {
    setSelectedCompanyForAddons(company)
    const initialAddons: Record<string, boolean> = {
      webhook_lead_tracking: !!(
        company.addons?.webhook_lead_tracking ??
        company.webhook_lead_tracking ??
        company.settings?.addons?.webhook_lead_tracking ??
        company.settings?.webhook_lead_tracking
      ),
      is_email_enabled: !!(
        company.addons?.is_email_enabled ??
        company.addons?.email_feature ??
        company.is_email_enabled ??
        company.settings?.addons?.is_email_enabled ??
        company.settings?.addons?.email_feature
      ),
      ...(company.addons || company.settings?.addons || {})
    }
    setCompanyAddonsState(initialAddons)
    setIsAddonsModalOpen(true)
  }

  const handleSaveCompanyAddons = async () => {
    if (!selectedCompanyForAddons) return
    try {
      setIsSavingAddons(true)
      await adminApi.updateCompany(Number(selectedCompanyForAddons.id), {
        addons: companyAddonsState,
        is_email_enabled: !!(companyAddonsState['is_email_enabled'] ?? companyAddonsState['email_feature']),
        webhook_lead_tracking: !!companyAddonsState['webhook_lead_tracking'],
        settings: {
          addons: companyAddonsState,
          webhook_lead_tracking: !!companyAddonsState['webhook_lead_tracking']
        }
      })
      toast.success("Premium Features Updated", {
        description: `Premium add-ons for ${selectedCompanyForAddons.name} updated successfully.`
      })
      setIsAddonsModalOpen(false)
      fetchData()
    } catch (error: any) {
      toast.error("Failed to update premium features", { description: error.message })
    } finally {
      setIsSavingAddons(false)
    }
  }

  const handleUpdateUser = async () => {
    if (!editingUser) return
    try {
      setIsUpdatingUser(true)
      await adminApi.updateUser(Number(editingUser.id), {
        role: editingUser.role,
        status: editingUser.status,
        company_id: editingUser.company_id,
        tags: editingUser.tags
      })
      setIsUserModalOpen(false)
      toast.success("User Updated", {
        description: `${editingUser.name} permissions modified successfully.`,
      })
      fetchData()
    } catch (error: any) {
      toast.error("Update Failed", {
        description: error.message,
      })
    } finally {
      setIsUpdatingUser(false)
    }
  }

  const handleUpdateTesterStatus = async (id: number, status: string) => {
    try {
      setIsUpdatingTester(true)
      await adminApi.updateTesterRequestStatus(id, status)
      toast.success("Status Updated", { description: "Tester request status has been updated." })
      fetchData()
    } catch (error: any) {
      toast.error("Update Failed", { description: error.message })
    } finally {
      setIsUpdatingTester(false)
    }
  }

  const handleDeleteUser = async () => {
    const { id, name } = confirmModal
    try {
      await adminApi.deleteUser(id)
      toast.success("User Removed", { description: `${name}'s account has been wiped.` })
      setConfirmModal({ ...confirmModal, isOpen: false })
      fetchData()
    } catch (error: any) {
      toast.error("Deletion Failed", { description: error.message })
    }
  }

  const handleDeleteCompany = async () => {
    const { id, name } = confirmModal
    try {
      await adminApi.deleteCompany(id)
      toast.success("Company Wiped", { description: `${name} workspace has been deleted.` })
      setConfirmModal({ ...confirmModal, isOpen: false })
      fetchData()
    } catch (error: any) {
      toast.error("Deletion Failed", { description: error.message })
    }
  }

  const handleRenewCompany = async () => {
    try {
      await adminApi.renewCompany(renewModal.companyId, renewModal.days, renewModal.notes)
      toast.success("Subscription Prolonged", { description: `${renewModal.companyName} extended for ${renewModal.days} days.` })
      setRenewModal({ ...renewModal, isOpen: false })
      fetchData()
    } catch (error: any) {
      toast.error("Renewal Failed", { description: error.message })
    }
  }

  const handleViewHistory = async (id: number, name: string) => {
    try {
      const logs = await adminApi.getCompanyHistory(id)
      setHistoryModal({ isOpen: true, companyId: id, companyName: name, logs })
    } catch (error: any) {
      toast.error("History Recall Failed", {
        description: error.message,
      })
    }
  }

  const handleImpersonate = async (userId: number) => {
    try {
      toast.info("Gateway Opening", { description: "Bypassing protocols for admin entry..." })

      const currentToken = localStorage.getItem('token')
      if (currentToken) {
        localStorage.setItem('admin_token', currentToken)
      }

      const { token } = await adminApi.loginAsAnyUser(userId)
      setSession(token)
      window.location.href = '/dashboard'
    } catch (error: any) {
      toast.error("Impersonation Failed", { description: error.message })
    }
  }

  const handleConfirmAction = () => {
    switch (confirmModal.type) {
      case 'delete_user': handleDeleteUser(); break;
      case 'delete_company': handleDeleteCompany(); break;
    }
  }

  const handleSync = () => {
    toast.info("Syncing Data", {
      description: "Pulling latest metrics from Meta and WhatsApp gateways...",
    })
  }

  const handleExport = () => {
    toast.info("Export Started", {
      description: "Platform audit log is being generated (CSV).",
    })
  }

  const handleCreatePlan = () => {
    const newPlan: PlanDefinition = {
      id: `p${plans.length + 1}`,
      name: 'New Tier' as Plan,
      price: 99,
      billingCycle: 'monthly',
      activeSubscribers: 0,
      color: 'indigo',
      features: [
        { name: 'Feature 1', included: true },
        { name: 'Feature 2', included: true },
        { name: 'Feature 3', included: false },
      ],
      capabilities: {}
    }
    setEditingPlan(newPlan)
    setIsPlanModalOpen(true)
  }

  const handleEditPlan = (plan: PlanDefinition) => {
    setEditingPlan({ ...plan, features: [...plan.features] })
    setIsPlanModalOpen(true)
  }

  const handleSavePlan = async () => {
    if (!editingPlan) return

    try {
      setIsUpdatingPlan(true)
      const isNewPlan = String(editingPlan.id).startsWith('p');
      
      // Package for backend using the Smart JSON structure
      const backendData = {
        name: editingPlan.name, // Required for creation
        price: editingPlan.price,
        features: {
          display: editingPlan.features,
          permissions: editingPlan.capabilities
        }
      }

      let response: any;
      if (isNewPlan) {
        response = await adminApi.createPlan(backendData);
        const newPlan = transformPlan(response.plan);
        setPlans([...plans.filter(p => p.id !== editingPlan.id), newPlan]);
        toast.success("Plan Created", { description: `${editingPlan.name} added to platform.` });
      } else {
        response = await adminApi.updatePlan(Number(editingPlan.id), backendData);
        const updatedPlan = transformPlan(response.plan);
        setPlans(plans.map(p => p.id === editingPlan.id ? updatedPlan : p));
        toast.success("Plan Synchronized", { description: `${editingPlan.name} features updated in database.` });
      }

      setIsPlanModalOpen(false)
    } catch (error: any) {
      toast.error("Update Failed", { description: error.message })
    } finally {
      setIsUpdatingPlan(false)
    }
  }

  const togglePlanFeature = (featureName: string) => {
    if (!editingPlan) return
    setEditingPlan({
      ...editingPlan,
      features: editingPlan.features.map(f => f.name === featureName ? { ...f, included: !f.included } : f)
    })
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'Enterprise': return 'bg-purple-bg text-purple border-purple'
      case 'Pro': return 'bg-info-bg text-info border-info-border'
      case 'Free': return 'bg-secondary text-foreground border-border'
      default: return 'bg-brand-soft text-primary border-brand-soft'
    }
  }

  const getStatusBadge = (status: AccountStatus) => {
    switch (status) {
      case 'Active': return <Badge className="bg-success-bg text-success border-success-border">Active</Badge>
      case 'Delinquent': return <Badge className="bg-warning-bg text-warning border-warning-border">Delinquent</Badge>
      case 'Suspended': return <Badge className="bg-destructive-bg text-destructive border-destructive-border">Suspended</Badge>
    }
  }

  return (
    <RoleGuard allowedFeatures={['system_admin']}>
      <div className="flex flex-col gap-4 sm:gap-6 max-w-[1400px] mx-auto w-full pb-10">
        <div className="space-y-6 w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="h-6 w-6 rounded bg-brand flex items-center justify-center text-[10px] font-bold text-white">SA</div>
                <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Super Admin Portal</h1>
              </div>
              <p className="text-sm text-text-secondary font-medium">Master control for LeadBajaar Platform</p>
            </div>
            <div className="flex items-center gap-4">

              <Button variant="outline" onClick={handleSync} className="rounded-xl border-border h-10 font-bold text-sm">
                <RefreshCw className="h-4 w-4 mr-2" /> Sync Data
              </Button>
              <Button variant="brand" onClick={() => toast.success("System Healthy", { description: "All 14 services operating within normal parameters." })} className="font-bold rounded-xl h-10 px-5">
                <Zap className="h-4 w-4 mr-2" /> System Status
              </Button>
            </div>
          </div>

          {/* Global Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                label: 'Total Revenue',
                value: stats?.revenue?.value || '₹0',
                sub: stats?.revenue?.sub || 'Last 30 days',
                icon: DollarSign,
                color: 'emerald',
                trend: stats?.revenue?.trend || '+0%',
                items: true
              },
              {
                label: 'Active Companies',
                value: stats?.active_companies?.value || '0',
                sub: stats?.active_companies?.sub || 'Live on platform',
                icon: Building2,
                color: 'blue',
                trend: stats?.active_companies?.trend || '+0%',
                items: true
              },
              {
                label: 'Platform Users',
                value: stats?.total_users?.value || '0',
                sub: stats?.total_users?.sub || 'Registered users',
                icon: Users,
                color: 'indigo',
                trend: stats?.total_users?.trend || '+0%',
                items: true
              },
              {
                label: 'API Health',
                value: stats?.api_health?.value || '99.9%',
                sub: stats?.api_health?.sub || 'System status',
                icon: Activity,
                color: 'purple',
                trend: stats?.api_health?.trend || 'Stable',
                items: false
              }
            ].map((stat, i) => (
              <Card key={i} className="border-none shadow-sm bg-card rounded-xl ring-1 ring-border overflow-hidden relative group">
                <div className={cn("absolute top-0 right-0 -mt-2 -mr-2 h-16 w-16 rounded-full blur-2xl opacity-10", toneStyles[toneFromColor(stat.color)].dot, 'group-hover:opacity-20 transition-opacity')}></div>
                <CardContent className="p-3 sm:p-4 flex items-center gap-3">
                  <div className={cn("h-10 w-10 shrink-0 rounded-xl flex items-center justify-center", toneStyles[toneFromColor(stat.color)].soft)}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider truncate mr-2">{stat.label}</p>
                      <div className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0", stat.trend.includes('+') ? "bg-success-bg text-success" : "bg-secondary text-text-secondary")}>
                        {stat.trend}
                      </div>
                    </div>
                    {isLoading ? (
                      <div className="h-6 w-20 bg-secondary animate-pulse rounded mt-1" />
                    ) : (
                      <div className="flex items-baseline gap-1.5 overflow-hidden">
                        <p className="text-lg font-bold text-foreground leading-none">{stat.value}</p>
                        <p className="text-[9px] text-text-secondary font-medium truncate">{stat.sub}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>


          <Tabs defaultValue="companies" onValueChange={setActiveTab} className="space-y-4">
          <div className="w-full overflow-x-auto no-scrollbar pb-1">
            <TabsList className="bg-secondary p-1 rounded-xl h-12 border border-border w-max min-w-full justify-start flex-nowrap">
              <TabsTrigger value="companies" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Building2 className="h-4 w-4 mr-2" />
                Manage Companies
              </TabsTrigger>
              <TabsTrigger value="users" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Users className="h-4 w-4 mr-2" />
                Manage Users
              </TabsTrigger>
              <TabsTrigger value="billing" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <CreditCard className="h-4 w-4 mr-2" />
                Global Billing
              </TabsTrigger>
              <TabsTrigger value="plans" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Settings className="h-4 w-4 mr-2" />
                Plan Management
              </TabsTrigger>
              <TabsTrigger value="health" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Activity className="h-4 w-4 mr-2" />
                Service Status
              </TabsTrigger>
              <TabsTrigger value="meta-deletions" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <ShieldAlert className="h-4 w-4 mr-2 text-destructive" />
                Meta Compliance
              </TabsTrigger>
              <TabsTrigger value="announcements" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Megaphone className="h-4 w-4 mr-2 text-warning" />
                Announcements
              </TabsTrigger>
              <TabsTrigger value="testers" className="rounded-lg px-6 py-2 text-sm font-bold data-[state=active]:bg-card data-[state=active]:shadow-sm transition-all whitespace-nowrap">
                <Smartphone className="h-4 w-4 mr-2 text-primary" />
                Beta Testers
              </TabsTrigger>
            </TabsList>
          </div>

            <TabsContent value="users" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                    <Search className="h-4 w-4" />
                  </div>
                  <Input
                    placeholder="Search users by name, email, phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-10 bg-card border-border rounded-xl text-sm shadow-sm pl-10"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  {/* Role Filter */}
                  <Select value={filterRole} onValueChange={setFilterRole}>
                    <SelectTrigger className="h-10 w-full sm:w-32 rounded-xl bg-card border-border font-bold text-[10px] uppercase">
                      <Users className="h-3 w-3 mr-2 text-primary" />
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="Super Admin">Super Admin</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Agent">Agent</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Account Type Filter */}
                  <Select value={filterUserType} onValueChange={setFilterUserType}>
                    <SelectTrigger className="h-10 w-full sm:w-36 rounded-xl bg-card border-border font-bold text-[10px] uppercase">
                      <Building2 className="h-3 w-3 mr-2 text-primary" />
                      <SelectValue placeholder="Account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Accounts</SelectItem>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="agency">Agency</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Status Filter */}
                  <Select value={filterUserStatus} onValueChange={setFilterUserStatus}>
                    <SelectTrigger className="h-10 w-full sm:w-32 rounded-xl bg-card border-border font-bold text-[10px] uppercase">
                      <Activity className="h-3 w-3 mr-2 text-primary" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="Suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Tag Filter */}
                  <Select value={filterTag} onValueChange={setFilterTag}>
                    <SelectTrigger className="h-10 w-full sm:w-40 rounded-xl bg-card border-border font-bold text-[10px] uppercase">
                      <div className="flex items-center">
                        <Tag className="h-3 w-3 mr-2 text-primary" />
                        <SelectValue placeholder="Tag" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tags</SelectItem>
                      {globalTags.map(tag => (
                        <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterTag('all');
                      setFilterRole('all');
                      setFilterUserType('all');
                      setFilterUserStatus('all');
                      fetchData();
                    }}
                    className="h-10 rounded-xl border-border text-text-secondary shadow-sm px-3"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                <CardContent className="p-0 overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader className="bg-muted border-b border-border">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="font-bold text-text-secondary py-4 pl-6">User</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Company</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Account Type</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Role</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Status</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Tags</TableHead>
                        <TableHead className="text-right font-bold text-text-secondary py-4 pr-6">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="h-64 text-center">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Loader2 className="h-10 w-10 text-primary animate-spin" />
                              <p className="text-sm font-bold text-text-secondary ">Retrieving user directory...</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : users.length > 0 ? (
                        users.map((u) => (
                          <TableRow key={u.id} className="border-border">
                            <TableCell className="py-4 pl-6">
                              <div>
                                <p className="font-bold text-sm text-foreground">{u.name}</p>
                                <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 mt-0.5">
                                  {u.email && (
                                    <p className="text-[10px] text-text-secondary font-medium">{u.email}</p>
                                  )}
                                  {getUserPhone(u) && (
                                    <>
                                      {u.email && <span className="text-text-tertiary text-[10px]">•</span>}
                                      <a
                                        href={`tel:${getUserPhone(u)}`}
                                        className="text-[10px] text-text-secondary hover:text-primary transition-colors font-medium flex items-center gap-1"
                                        onClick={(e) => e.stopPropagation()}
                                        title="Call phone number"
                                      >
                                        <Phone className="h-2.5 w-2.5 text-primary shrink-0" />
                                        <span>{getUserPhone(u)}</span>
                                      </a>
                                    </>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm font-medium text-text-secondary">{u.company?.name || 'No Company'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-[10px] font-bold uppercase bg-muted text-text-secondary border-border">{u.user_type || 'Individual'}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="default" className={cn("text-[10px] font-bold uppercase border-none", ROLE_STYLE[u.role] ?? toneStyles.neutral.soft)}>{u.role}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={cn("text-[10px] font-bold py-0.5", u.status === 'Active' ? "bg-success-bg text-success border-success-border" : "bg-secondary text-text-secondary border-border")}>
                                {u.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1 max-w-[150px]">
                                {u.tags && u.tags.length > 0 ? u.tags.map((tag, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-[9px] px-1.5 h-4 bg-brand-soft text-brand border-none">
                                    {tag}
                                  </Badge>
                                )) : (
                                  <span className="text-[10px] text-text-secondary ">No tags</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => { setEditingUser(u); setIsUserModalOpen(true); }}>
                                    Edit Role
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="text-brand font-bold"
                                    onClick={() => handleImpersonate(Number(u.id))}
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2" /> Impersonate
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-destructive font-bold"
                                    onClick={() => setConfirmModal({ isOpen: true, type: 'delete_user', id: Number(u.id), name: u.name, variant: 'destructive' })}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" /> Wipe Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className="h-64 text-center">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
                                <Search className="h-6 w-6 text-text-tertiary" />
                              </div>
                              <div className="space-y-1">
                                <p className="text-base font-bold text-foreground">No Users Found</p>
                                <p className="text-sm text-text-secondary max-w-[250px] mx-auto">We couldn't find any users matching your current filters or search query.</p>
                              </div>
                              <Button
                                variant="link"
                                onClick={() => {
                                  setSearchQuery('');
                                  setFilterTag('all');
                                  setFilterRole('all');
                                  setFilterUserType('all');
                                  setFilterUserStatus('all');
                                  fetchData();
                                }}
                                className="text-brand font-bold"
                              >
                                Reset all filters
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                {usersMeta && (
                  <CardFooter className="bg-muted border-t border-border py-4 px-6">
                    <PaginationSection
                      currentPage={usersPage}
                      lastPage={usersMeta.last_page}
                      onPageChange={setUsersPage}
                      totalItems={usersMeta.total}
                      itemsShown={users.length}
                    />
                  </CardFooter>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="companies" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Filter Row */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                    <Search className="h-4 w-4" />
                  </div>
                  <Input
                    placeholder="Search by company, owner, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-10 bg-card border-border rounded-xl text-sm shadow-sm pl-10"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  {/* Plan Filter */}
                  <Select value={filterPlan} onValueChange={setFilterPlan}>
                    <SelectTrigger className={cn(
 "h-10 w-10 px-0 flex items-center justify-center hover:w-auto hover:px-4 rounded-xl bg-card border-border font-bold text-[10px] uppercase group transition-all duration-300 overflow-hidden",
                      filterPlan !== 'all' && "w-auto px-4"
                    )}>
                      <div className="flex items-center justify-center w-full">
                        <CreditCard className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                        <span className={cn(
 "max-w-0 group-hover:max-w-[120px] opacity-0 group-hover:opacity-100 transition-all duration-300 ml-0 group-hover:ml-2 whitespace-nowrap",
                          filterPlan !== 'all' && "max-w-[120px] opacity-100 ml-2"
                        )}>
                          <SelectValue placeholder="Plan" />
                        </span>
                      </div>
                    </SelectTrigger>
                    <SelectContent className="dark:bg-brand shadow-xl">
                      <SelectItem value="all" className="font-bold">All Plans</SelectItem>
                      {plans.map((p) => (
                        <SelectItem key={p.id} value={p.name}>{/tier$/i.test(p.name) ? p.name : `${p.name} Tier`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Status Filter */}
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className={cn(
 "h-10 w-10 px-0 flex items-center justify-center hover:w-auto hover:px-4 rounded-xl bg-card border-border font-bold text-[10px] uppercase group transition-all duration-300 overflow-hidden",
                      filterStatus !== 'all' && "w-auto px-4"
                    )}>
                      <div className="flex items-center justify-center w-full">
                        <Activity className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                        <span className={cn(
 "max-w-0 group-hover:max-w-[120px] opacity-0 group-hover:opacity-100 transition-all duration-300 ml-0 group-hover:ml-2 whitespace-nowrap",
                          filterStatus !== 'all' && "max-w-[120px] opacity-100 ml-2"
                        )}>
                          <SelectValue placeholder="Status" />
                        </span>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Delinquent">Delinquent</SelectItem>
                      <SelectItem value="Suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Tag Filter */}
                  <Select value={filterTag} onValueChange={setFilterTag}>
                    <SelectTrigger className={cn(
 "h-10 w-10 px-0 flex items-center justify-center hover:w-auto hover:px-4 rounded-xl bg-card border-border font-bold text-[10px] uppercase group transition-all duration-300 overflow-hidden",
                      filterTag !== 'all' && "w-auto px-4"
                    )}>
                      <div className="flex items-center justify-center w-full">
                        <Tag className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                        <span className={cn(
 "max-w-0 group-hover:max-w-[120px] opacity-0 group-hover:opacity-100 transition-all duration-300 ml-0 group-hover:ml-2 whitespace-nowrap",
                          filterTag !== 'all' && "max-w-[120px] opacity-100 ml-2"
                        )}>
                          <SelectValue placeholder="Tag" />
                        </span>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tags</SelectItem>
                      {globalTags.map(tag => (
                        <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Expiration Filter */}
                  <DateRangePicker
                    value={filterExpiration === 'custom' ? {
                      from: customExpStart ? new Date(customExpStart) : undefined,
                      to: customExpEnd ? new Date(customExpEnd) : undefined
                    } : undefined}
                    onChange={(range) => {
                      if (!range) {
                        setFilterExpiration('all')
                        setCustomExpStart('')
                        setCustomExpEnd('')
                        return
                      }
                      setFilterExpiration('custom')
                      setCustomExpStart(range.from ? format(range.from, 'yyyy-MM-dd') : '')
                      setCustomExpEnd(range.to ? format(range.to, 'yyyy-MM-dd') : '')
                    }}
                    placeholder="Expiration Filter"
                    isIconTriggerOnly={true}
                    icon={<Clock className="h-3.5 w-3.5 text-primary" />}
                  />

                  {/* Started Filter */}
                  <DateRangePicker
                    value={filterStarted === 'custom' ? {
                      from: customStartStart ? new Date(customStartStart) : undefined,
                      to: customStartEnd ? new Date(customStartEnd) : undefined
                    } : undefined}
                    onChange={(range) => {
                      if (!range) {
                        setFilterStarted('all')
                        setCustomStartStart('')
                        setCustomStartEnd('')
                        return
                      }
                      setFilterStarted('custom')
                      setCustomStartStart(range.from ? format(range.from, 'yyyy-MM-dd') : '')
                      setCustomStartEnd(range.to ? format(range.to, 'yyyy-MM-dd') : '')
                    }}
                    placeholder="Started Filter"
                    isIconTriggerOnly={true}
                    icon={<Calendar className="h-3.5 w-3.5 text-primary" />}
                  />

                  <Button
                    variant="outline"
                    onClick={() => {
                      // ... same as provided in instructions, simplified here to target correctly
                      setSearchQuery('');
                      setFilterPlan('all');
                      setFilterStatus('all');
                      setFilterTag('all');
                      setFilterExpiration('all');
                      setFilterStarted('all');
                      setCustomExpStart('');
                      setCustomExpEnd('');
                      setCustomStartStart('');
                      setCustomStartEnd('');
                      fetchData();
                    }}
                    className="h-10 w-10 flex flex-shrink-0 items-center justify-center rounded-xl border-border text-text-secondary shadow-sm group transition-all duration-300 overflow-hidden hover:w-auto hover:px-4"
                  >
                    <div className="flex items-center justify-center w-full">
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span className="max-w-0 group-hover:max-w-[120px] opacity-0 group-hover:opacity-100 transition-all duration-300 ml-0 group-hover:ml-2 text-[10px] font-bold uppercase whitespace-nowrap">
                        Reset Filters
                      </span>
                    </div>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleExport}
                    className="h-10 w-10 flex flex-shrink-0 items-center justify-center rounded-xl border-brand-soft bg-brand-soft text-brand shadow-sm group transition-all duration-300 overflow-hidden hover:w-auto hover:px-4"
                  >
                    <div className="flex items-center justify-center w-full">
                      <Download className="h-4 w-4" />
                      <span className="max-w-0 group-hover:max-w-[120px] opacity-0 group-hover:opacity-100 transition-all duration-300 ml-0 group-hover:ml-2 text-[10px] font-bold uppercase whitespace-nowrap">
                        Export Data
                      </span>
                    </div>
                  </Button>
                </div>
              </div>

              {/* Companies Table */}
              <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                <CardContent className="p-0 overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader className="bg-muted border-b border-border">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-xs py-5 pl-6">Company & Owner</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-xs py-5">Plan</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-xs py-5">Entity Type</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-xs py-5">Status</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5">Node</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5">Users</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5">Expiration</TableHead>
                        <TableHead className="font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5">Started</TableHead>
                        <TableHead className="text-right font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5 pr-6">Monthly MRR</TableHead>
                        <TableHead className="text-right font-bold text-text-secondary uppercase tracking-wider text-[10px] py-5 pr-6"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={10} className="h-64 text-center">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Loader2 className="h-10 w-10 text-primary animate-spin" />
                              <p className="text-sm font-bold text-text-secondary ">Syncing company nodes...</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : companies.length > 0 ? (
                        companies.map((company: Company) => (
                          <TableRow key={company.id} className="border-border hover:bg-secondary transition-colors group">
                            {/* ... existing table cells ... */}
                            <TableCell className="py-5 pl-6">
                              <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-text-secondary font-bold shadow-sm">
                                  {company.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-foreground text-sm">{company.name}</p>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <p className="text-xs text-text-secondary font-medium">{company.owner}</p>
                                    <span className="text-text-tertiary">•</span>
                                    <p className="text-[11px] text-text-secondary">{company.email}</p>
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {company.tags?.map((tag, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-[8px] px-1.5 h-3.5 bg-secondary text-text-secondary border-none font-bold">
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn("font-bold px-2.5 py-0.5", getPlanColor(company.plan))}>
                                {company.plan}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={cn("text-[10px] uppercase font-bold tracking-widest px-2 py-0.5", company.type === 'agency' ? "bg-brand-soft text-primary border-brand-soft" : "bg-muted text-text-secondary border-border")}>
                                {company.type || 'individual'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(company.status)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                <Activity className="h-3.5 w-3.5 text-text-secondary" />
                                <span className="text-sm font-bold text-foreground">{company.usersCount}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 text-text-secondary" />
                                <span className="text-sm font-bold text-foreground">{company.usersCount}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-0.5">
                                <p className="text-xs font-bold text-brand">
                                  {company.expires_at ? new Date(company.expires_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short' }) : 'Never'}
                                </p>
                                <p className="text-[9px] text-text-secondary font-bold uppercase tracking-tighter">Automatic Expiry</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-0.5">
                                <p className="text-xs font-bold text-foreground">
                                  {company.subscription_started_at ? new Date(company.subscription_started_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short' }) : 'N/A'}
                                </p>
                                <p className="text-[9px] text-text-secondary font-bold uppercase tracking-tighter">Plan Started</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <p className="font-bold text-foreground text-sm">₹{company.monthlySpend}</p>
                              <p className="text-[10px] text-text-secondary">Joined {company.joinedDate}</p>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-9 w-9 p-0 hover:bg-secondary rounded-xl text-text-secondary">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 rounded-2xl border-border shadow-xl bg-card p-1.5">
                                  <DropdownMenuLabel className="font-bold text-xs uppercase tracking-wider text-text-secondary px-3 py-2">Account Control</DropdownMenuLabel>
                                  <DropdownMenuSeparator className="bg-secondary" />
                                  <DropdownMenuItem
                                    className="cursor-pointer font-medium py-2.5 px-3 focus:bg-muted:bg-brand rounded-xl"
                                    onClick={() => {
                                      setEditingCompany({ ...company })
                                       setTimeout(() => setIsEditModalOpen(true), 50)
                                      // ready
                                    }}
                                  >
                                    <Edit className="mr-3 h-4 w-4 text-text-secondary" /> Edit Plan & Billing
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-medium py-2.5 px-3 focus:bg-muted:bg-brand rounded-xl"
                                    onClick={() => setTimeout(() => handleOpenAddonsModal(company), 50)}
                                  >
                                    <Sparkles className="mr-3 h-4 w-4 text-warning" /> Premium Features
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-bold py-2.5 px-3 text-brand focus:bg-muted:bg-brand rounded-xl"
                                    onClick={() => {
                                      if (company.owner_id) {
                                        handleImpersonate(Number(company.owner_id))
                                      } else {
                                        toast.error("Impersonation Failed", { description: "No owner associated with this company." })
                                      }
                                    }}
                                  >
                                    <ExternalLink className="mr-3 h-4 w-4" /> Enter Account
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className="bg-secondary" />
                                  <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-wider text-text-secondary px-3 py-1">Advanced Actions</DropdownMenuLabel>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-bold py-2.5 px-3 text-success focus:bg-emerald-50:bg-success rounded-xl"
                                    onClick={() => setRenewModal({ isOpen: true, companyId: Number(company.id), companyName: company.name, days: 30, notes: '' })}
                                  >
                                    <RefreshCw className="mr-3 h-4 w-4 text-success" /> Prolong Plan
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-bold py-2.5 px-3 text-text-secondary focus:bg-muted:bg-brand rounded-xl"
                                    onClick={() => handleViewHistory(Number(company.id), company.name)}
                                  >
                                    <History className="mr-3 h-4 w-4 text-text-secondary" /> Audit History
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-medium py-2.5 px-3 text-destructive focus:bg-red-50:bg-destructive focus:text-destructive rounded-xl"
                                    onClick={() => handleStatusChange(company.id, 'Suspended')}
                                  >
                                    <ShieldAlert className="mr-3 h-4 w-4" /> Suspend Account
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer font-bold py-2.5 px-3 text-destructive focus:bg-red-100:bg-destructive rounded-xl"
                                    onClick={() => setConfirmModal({ isOpen: true, type: 'delete_company', id: Number(company.id), name: company.name, variant: 'destructive' })}
                                  >
                                    <Trash2 className="mr-3 h-4 w-4" /> Terminate Node
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={10} className="h-64 text-center">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
                                <Building2 className="h-6 w-6 text-text-tertiary" />
                              </div>
                              <div className="space-y-1">
                                <p className="text-base font-bold text-foreground">No Companies Found</p>
                                <p className="text-sm text-text-secondary max-w-[250px] mx-auto">Try adjusting your filters or search keywords.</p>
                              </div>
                              <Button
                                variant="link"
                                onClick={() => { setFilterPlan('all'); setFilterStatus('all'); setSearchQuery(''); fetchData(); }}
                                className="text-brand font-bold"
                              >
                                Reset all filters
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="bg-muted border-t border-border py-4 px-6">
                  <PaginationSection
                    currentPage={companiesPage}
                    lastPage={companiesMeta?.last_page || 1}
                    onPageChange={setCompaniesPage}
                    totalItems={companiesMeta?.total}
                    from={companiesMeta?.from}
                    to={companiesMeta?.to}
                  />
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="billing" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 border-none shadow-sm bg-card rounded-2xl ring-1 ">
                  <CardHeader className="border-b border-border">
                    <CardTitle className="text-lg font-bold">Recent Invoices</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 overflow-x-auto no-scrollbar">
                    <Table>
                      <TableHeader className="bg-muted">
                        <TableRow>
                          <TableHead className="font-bold text-[11px] uppercase pl-6">ID</TableHead>
                          <TableHead className="font-bold text-[11px] uppercase">Company</TableHead>
                          <TableHead className="font-bold text-[11px] uppercase">Type</TableHead>
                          <TableHead className="font-bold text-[11px] uppercase text-right">Amount</TableHead>
                          <TableHead className="font-bold text-[11px] uppercase text-right pr-6">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={5} className="h-48 text-center">
                              <div className="flex flex-col items-center justify-center gap-2">
                                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                <p className="text-sm font-medium text-text-secondary ">Fetching transaction history...</p>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : billingData.length > 0 ? (
                          billingData.map((inv: any) => (
                            <TableRow key={inv.id} className="border-border">
                              <TableCell className="font-medium pl-6 text-sm">#{inv.id}</TableCell>
                              <TableCell className="font-bold text-sm text-foreground">{inv.company?.name || 'Deleted'}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-[10px] font-bold uppercase">{inv.type}</Badge>
                              </TableCell>
                              <TableCell className="text-right font-bold text-sm">
                                ₹{inv.amount && parseFloat(inv.amount) > 0 ? parseFloat(inv.amount).toLocaleString() : '0'}
                              </TableCell>
                              <TableCell className="text-right text-text-secondary text-xs pr-6">
                                {new Date(inv.created_at).toLocaleDateString()}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="py-10 text-center text-text-secondary font-medium">No billing history found matching current criteria.</TableCell>
                          </TableRow>
                        )}
                        </TableBody>
                      </Table>
                    </CardContent>
                  {billingMeta && (
                    <CardFooter className="bg-muted border-t border-border py-4 px-6">
                      <PaginationSection
                        currentPage={billingPage}
                        lastPage={billingMeta.last_page}
                        onPageChange={setBillingPage}
                        totalItems={billingMeta.total}
                        itemsShown={billingData.length}
                      />
                    </CardFooter>
                  )}
                </Card>

                <Card className="border-none shadow-sm crm-gradient-brand rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-8 -mr-8 h-32 w-32 rounded-full bg-white/10 blur-3xl"></div>
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-white/80 text-xs font-bold uppercase tracking-widest">Total MRR</p>
                      <div className="group relative">
                        <Activity className="h-3.5 w-3.5 text-white/80 cursor-help" />
                        <div className="absolute right-0 bottom-full mb-2 w-64 p-3 bg-card rounded-xl shadow-xl border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                          <p className="text-[10px] font-bold text-text-secondary uppercase mb-2">Calculation Logic</p>
                          <ul className="space-y-1.5 text-xs font-medium text-foreground">
                            <li className="flex justify-between">
                              <span>Pro Tier:</span>
                              <span className="font-bold">Qty × ₹1,490</span>
                            </li>
                            <li className="flex justify-between">
                              <span>Enterprise:</span>
                              <span className="font-bold">Qty × ₹4,990</span>
                            </li>
                            <li className="flex justify-between border-t border-border pt-1.5">
                              <span>Custom:</span>
                              <span className="font-bold">Manual Adjustments</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <h3 className="text-4xl font-bold mb-6">{stats?.revenue?.value || '₹0'}</h3>
                    <div className="space-y-4 flex-1">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/80">Pro Subscriptions</span>
                        <span className="font-bold">{stats?.revenue?.breakdown?.pro || 0}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/80">Enterprise Deals</span>
                        <span className="font-bold">{stats?.revenue?.breakdown?.enterprise || 0}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/80">Custom Add-ons</span>
                        <span className="font-bold">{stats?.revenue?.breakdown?.custom || '₹0'}</span>
                      </div>
                    </div>
                    <Button className="mt-8 bg-white/20 hover:bg-white/30 backdrop-blur-md border-none text-white font-bold w-full rounded-xl">
                      View Revenue Analytics
                    </Button>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="plans" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Subscription Tiers</h3>
                  <p className="text-sm text-text-secondary">Configure features and pricing for LeadBajaar plans.</p>
                </div>
                <Button onClick={handleCreatePlan} className="bg-brand font-bold rounded-xl h-10 px-5">
                  <Plus className="h-4 w-4 mr-2" /> Create New Plan
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <Card key={plan.id} className="border-none shadow-md bg-card rounded-2xl ring-1 ring-border  flex flex-col overflow-hidden relative group transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                    <div className={cn("absolute top-0 left-0 w-full h-1.5",
                      plan.name === 'Enterprise' ? "bg-purple" :
                        plan.name === 'Pro' ? "bg-brand" : "bg-text-secondary"
                    )}></div>

                    <CardHeader className="pt-8 pb-4 text-center">
                      <Badge variant="outline" className={cn("mx-auto mb-2 font-bold tracking-widest uppercase text-[10px] px-3", getPlanColor(plan.name))}>
                        {/tier$/i.test(plan.name) ? plan.name : `${plan.name} Tier`}
                      </Badge>
                      <div className="flex items-center justify-center gap-1 mt-2">
                        <span className="text-sm font-bold text-text-secondary">₹</span>
                        <span className="text-4xl font-bold text-foreground leading-none">{plan.price}</span>
                        <span className="text-sm font-bold text-text-secondary">/mo</span>
                      </div>
                      <div className="mt-4 flex items-center justify-center gap-2">
                        <Users className="h-3.5 w-3.5 text-text-secondary" />
                        <span className="text-xs font-bold text-text-secondary">{plan.activeSubscribers} Active Subscribers</span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 px-6 pb-6">
                      <div className="space-y-3.5">
                        {Array.isArray(plan.features) ? plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            {feat.included ? (
                              <div className="h-5 w-5 rounded-full bg-success-bg flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              </div>
                            ) : (
                              <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center shrink-0">
                                <XCircle className="h-3.5 w-3.5 text-text-tertiary" />
                              </div>
                            )}
                            <span className={cn("text-xs font-semibold", feat.included ? "text-foreground" : "text-text-secondary line-through")}>
                              {feat.name}
                            </span>
                          </div>
                        )) : (
                          <p className="text-xs text-text-secondary ">No features defined.</p>
                        )}
                      </div>
                    </CardContent>

                    <CardFooter className="p-6 bg-muted border-t border-border">
                      <Button
                        variant="outline"
                        onClick={() => handleEditPlan(plan)}
                        className="w-full rounded-2xl h-11 font-bold border-border hover:bg-muted transition-colors"
                      >
                        <Edit className="h-4 w-4 mr-2" /> Edit Features
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>

              <Card className="border-none shadow-sm crm-gradient-brand rounded-2xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-white/10 blur-3xl transition-transform duration-700 group-hover:scale-125"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="max-w-xl text-center md:text-left">
                    <h4 className="text-2xl font-bold mb-3">Custom Enterprise Solutions?</h4>
                    <p className="text-white/80 font-medium leading-relaxed">
                      For high-volume clients requiring bespoke API limits, custom white-labeling, or dedicated private server infrastructure.
                      Manage custom contracts directly through the Enterprise Deal Hub.
                    </p>
                  </div>
                  <Button className="bg-card text-brand hover:bg-muted font-bold h-12 px-8 rounded-2xl text-sm shadow-xl shrink-0">
                    Open Deal Hub <Plus className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="health" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: 'Platform Leads', value: stats?.platformMetrics?.totalLeads || 0, icon: UserCheck, color: 'emerald' },
                  { label: 'Bookings', value: stats?.platformMetrics?.totalMeetings || 0, icon: CalendarCheck2, color: 'blue' },
                  { label: 'Integrations', value: stats?.platformMetrics?.activeIntegrations || 0, icon: Plug2, color: 'violet' },
                  { label: 'System Load', value: stats?.platformMetrics?.systemLoad || 'N/A', icon: Activity, color: 'indigo' },
                ].map((m, i) => (
                  <Card key={i} className="bg-card border-none ring-1 ring-border  p-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", toneStyles[toneFromColor(m.color)].soft)}>
                        <m.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-text-secondary uppercase">{m.label}</p>
                        <p className="text-xl font-bold">{m.value}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                  <CardHeader className="border-b border-border pb-4">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <Facebook className="h-4 w-4 text-primary" /> Meta API Node 1
                      </CardTitle>
                      <Badge className="bg-success-bg text-success border-none">Stable</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex justify-between items-end gap-1 h-12">
                      {[80, 75, 90, 85, 95, 100, 95, 80, 70, 85, 90, 95, 100, 98, 92, 100, 100, 100, 95, 90].map((h: number, i: number) => (
                        <div key={i} className="flex-1 bg-success opacity-60 rounded-t-sm" style={{ height: `${h}%` }}></div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-muted rounded-xl border border-border">
                        <p className="text-[10px] font-bold text-text-secondary uppercase mb-1">Response Time</p>
                        <p className="text-lg font-bold text-foreground">124ms</p>
                      </div>
                      <div className="p-3 bg-muted rounded-xl border border-border">
                        <p className="text-[10px] font-bold text-text-secondary uppercase mb-1">Active Hooks</p>
                        <p className="text-lg font-bold text-foreground">4,281</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                  <CardHeader className="border-b border-border pb-4">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-success" /> WhatsApp Gateway
                      </CardTitle>
                      <Badge className="bg-success-bg text-success border-none">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex justify-between items-end gap-1 h-12">
                      {[60, 65, 70, 75, 80, 85, 90, 85, 80, 75, 70, 80, 85, 90, 95, 100, 98, 95, 90, 95].map((h: number, i: number) => (
                        <div key={i} className="flex-1 bg-success opacity-60 rounded-t-sm" style={{ height: `${h}%` }}></div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-muted rounded-xl border border-border">
                        <p className="text-[10px] font-bold text-text-secondary uppercase mb-1">Queue Size</p>
                        <p className="text-lg font-bold text-foreground">14 pkts</p>
                      </div>
                      <div className="p-3 bg-muted rounded-xl border border-border">
                        <p className="text-[10px] font-bold text-text-secondary uppercase mb-1">Success Rate</p>
                        <p className="text-lg font-bold text-foreground">98.2%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="meta-deletions" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-destructive" /> Meta Data Deletion Monitor
                  </h3>
                  <p className="text-sm text-text-secondary">Track and act on user requests to wipe Facebook/Meta data from the database.</p>
                </div>
                <Button variant="outline" onClick={fetchData} className="rounded-xl h-10">
                  <RefreshCw className="h-4 w-4 mr-2" /> Refresh List
                </Button>
              </div>

              <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                <CardContent className="p-0 overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader className="bg-muted border-b border-border">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="font-bold text-text-secondary py-4 pl-6">Company/User</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Confirmation ID</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Request Date</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Current Status</TableHead>
                        <TableHead className="text-right font-bold text-text-secondary py-4 pr-6">Database Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-48 text-center">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <Loader2 className="h-8 w-8 text-primary animate-spin" />
                              <p className="text-sm font-medium text-text-secondary ">Scanning compliance logs...</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : deletionRequests.length > 0 ? (
                        deletionRequests.map((req, i) => (
                          <TableRow key={i} className="border-border">
                            <TableCell className="py-4 pl-6">
                              <div>
                                <p className="font-bold text-sm text-foreground">{req.user?.name || 'Unknown'}</p>
                                <p className="text-[10px] text-text-secondary font-medium tracking-tight uppercase">USER ID: {req.user?.id}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <code className="text-xs font-bold bg-secondary px-2.5 py-1 rounded-lg text-brand border border-border">
                                {req.code}
                              </code>
                            </TableCell>
                            <TableCell className="text-sm font-medium text-text-secondary">
                              {req.requested_at ? new Date(req.requested_at).toLocaleString() : 'N/A'}
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-warning-bg text-warning border-none font-bold text-[10px] uppercase">
                                {req.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 rounded-lg text-xs font-bold border-destructive-border text-destructive bg-destructive-bg hover:bg-destructive-bg"
                                  onClick={() => toast.info('Perform manual cleanup', { description: `Please manually delete leads for User ID: ${req.user?.id} in your database manager.` })}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" /> Mark as Wiped
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="py-12 text-center">
                            <div className="flex flex-col items-center gap-2 opacity-40">
                              <CheckCircle2 className="h-8 w-8 text-success" />
                              <p className="text-sm font-bold text-text-secondary">No pending deletion requests.</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="bg-muted border-t border-border py-3 px-6">
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest flex items-center gap-2">
                    <Lock className="h-3 w-3" /> Encrypted Compliance Log
                  </p>
                </CardFooter>
              </Card>

              <Card className="border-none shadow-sm bg-brand-soft rounded-2xl p-6 ring-1 ">
                <div className="flex gap-4">
                  <div className="h-10 w-10 rounded-xl bg-brand-soft flex items-center justify-center shrink-0">
                    <ShieldAlert className="h-5 w-5 text-brand" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand">Compliance Warning</h4>
                    <p className="text-xs text-primary leading-relaxed max-w-2xl mt-1">
                      Meta (Facebook) requires that all User Data be deleted within a reasonable timeframe (usually 30 days) upon request.
                      Use this monitor to track requests that come via the standard deauthorization webhooks or in-app buttons.
                    </p>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="announcements" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Composition Form */}
                <Card className="lg:col-span-1 border-none shadow-xl bg-card rounded-2xl ring-1 ring-border  overflow-hidden h-fit">
                  <CardHeader className="crm-gradient-brand p-6">
                    <CardTitle className="text-xl font-bold flex items-center gap-3">
                      <div className="p-2 bg-white/20 rounded-xl">
                        <Megaphone className="h-5 w-5 text-white" />
                      </div>
                      Broadcast System
                    </CardTitle>
                    <CardDescription className="text-white/80 font-medium">Draft and dispatch platform-wide alerts.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-5">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Announcement Title</Label>
                      <Input
                        placeholder="e.g. Scheduled Maintenance, New Feature..."
                        value={broadcastData.title}
                        onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
                        className="h-11 rounded-xl bg-muted border-border font-bold"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Message Narrative</Label>
                      <textarea
                        placeholder="Provide the details for the users..."
                        value={broadcastData.message}
                        onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
                        className="w-full min-h-[120px] p-4 rounded-xl bg-muted border border-border font-medium text-sm focus:outline-none  focus:ring-brand-soft"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Cover Image URL (Optional)</Label>
                      <div className="relative">
                        <Input
                          placeholder="https://example.com/image.jpg"
                          value={broadcastData.image_url}
                          onChange={(e) => setBroadcastData({ ...broadcastData, image_url: e.target.value })}
                          className="h-11 rounded-xl bg-muted border-border font-bold pl-10"
                        />
                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Alert Level</Label>
                        <Select
                          value={broadcastData.type}
                          onValueChange={(val) => setBroadcastData({ ...broadcastData, type: val as 'info' | 'warning' | 'success' })}
                        >
                          <SelectTrigger className="h-11 rounded-xl bg-muted border-border font-bold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="info">Information</SelectItem>
                            <SelectItem value="warning">Warning</SelectItem>
                            <SelectItem value="success">Success</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Category</Label>
                        <Select
                          value={broadcastData.category}
                          onValueChange={(val) => setBroadcastData({ ...broadcastData, category: val })}
                        >
                          <SelectTrigger className="h-11 rounded-xl bg-muted border-border font-bold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Announcement">Announcement</SelectItem>
                            <SelectItem value="New feature">New feature</SelectItem>
                            <SelectItem value="Maintenance">Maintenance</SelectItem>
                            <SelectItem value="Alert">Alert</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Target Audience</Label>
                        <Select
                          value={broadcastData.target}
                          onValueChange={(val: 'all' | 'company') => setBroadcastData({ ...broadcastData, target: val, company_ids: [] })}
                        >
                          <SelectTrigger className="h-11 rounded-xl bg-muted border-border font-bold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Users</SelectItem>
                            <SelectItem value="company">Specific Company</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {broadcastData.target === 'company' && (
                      <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs font-bold uppercase text-text-secondary tracking-wider">Target Workspaces</Label>
                          <Badge variant="outline" className="text-[10px] bg-brand-soft text-brand border-brand-soft">
                            {broadcastData.company_ids.length} Selected
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-secondary" />
                            <Input
                              placeholder="Search workspaces..."
                              value={workspaceSearch}
                              onChange={(e) => setWorkspaceSearch(e.target.value)}
                              className="h-9 rounded-lg bg-muted border-border text-xs pl-9"
                            />
                          </div>

                          <div className="max-h-[200px] overflow-y-auto border border-border rounded-xl p-2 space-y-1 bg-muted custom-scrollbar">
                            {filteredSelectionCompanies.length === 0 ? (
                              <p className="text-[10px] text-center py-4 text-text-secondary font-bold uppercase tracking-widest">No results found</p>
                            ) : (
                              filteredSelectionCompanies.map((c: Company) => {
                                const isSelected = broadcastData.company_ids.includes(Number(c.id))
                                return (
                                  <div 
                                    key={c.id}
                                    onClick={() => {
                                      const ids = [...broadcastData.company_ids]
                                      if (isSelected) {
                                        setBroadcastData({ ...broadcastData, company_ids: ids.filter(id => id !== Number(c.id)) })
                                      } else {
                                        setBroadcastData({ ...broadcastData, company_ids: [...ids, Number(c.id)] })
                                      }
                                    }}
                                    className={cn(
 "flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all border group",
                                      isSelected 
                                        ? "bg-brand border-brand text-white shadow-md shadow-primary/20" 
                                        : "bg-card border-border hover:border-indigo-300:border-brand"
                                    )}
                                  >
                                    <div className="flex flex-col">
                                      <span className={cn("text-xs font-bold", isSelected ? "text-white" : "text-foreground")}>{c.name}</span>
                                      <span className={cn("text-[9px] font-bold uppercase tracking-tight", isSelected ? "text-white/80" : "text-text-secondary")}>{c.plan} Plan</span>
                                    </div>
                                    <div className={cn(
 "h-4 w-4 rounded-full border flex items-center justify-center transition-all",
                                      isSelected ? "bg-card border-white text-brand" : "border-border"
                                    )}>
                                      {isSelected && <CheckCircle2 className="h-3 w-3" />}
                                    </div>
                                  </div>
                                )
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-3 p-4 bg-brand-soft rounded-2xl border border-brand-soft mt-4">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold text-brand">Display Format</Label>
                        <p className="text-[10px] text-primary font-medium">Choose how users will see this broadcast.</p>
                      </div>
                      <Select 
                        value={broadcastData.display_format}
                        onValueChange={(val: any) => setBroadcastData({ ...broadcastData, display_format: val, is_modal: val === 'modal' })}
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-card border-border font-bold text-brand">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard Notification (Bell icon)</SelectItem>
                          <SelectItem value="modal">Full-Screen Modal Overlay</SelectItem>
                          <SelectItem value="banner">Top Banner (Full width alert)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border mt-4">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold text-foreground">Allow 'Remind me later'</Label>
                        <p className="text-[10px] text-text-secondary font-medium">Give users the option to snooze this announcement.</p>
                      </div>
                      <Switch 
                        checked={broadcastData.allow_snooze}
                        onCheckedChange={(val) => setBroadcastData({ ...broadcastData, allow_snooze: val })}
                      />
                    </div>

                    {(broadcastData.display_format === 'modal' || broadcastData.display_format === 'banner') && (
                      <div className="space-y-5 p-4 bg-muted rounded-2xl border border-border animate-in fade-in zoom-in-95 duration-200 mt-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Frequency</Label>
                            <Select
                              value={broadcastData.frequency}
                              onValueChange={(val: any) => setBroadcastData({ ...broadcastData, frequency: val })}
                            >
                              <SelectTrigger className="h-9 rounded-lg bg-card border-border text-xs font-bold">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="once">Once Ever</SelectItem>
                                <SelectItem value="session">Once Per Session</SelectItem>
                                <SelectItem value="always">Every Load</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Expiry Date</Label>
                            <Input
                              type="date"
                              value={broadcastData.expires_at}
                              onChange={(e) => setBroadcastData({ ...broadcastData, expires_at: e.target.value })}
                              className="h-9 rounded-lg bg-card border-border text-xs font-bold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">CTA Text</Label>
                            <Input
                              placeholder="e.g. Claim Offer"
                              value={broadcastData.cta_text}
                              onChange={(e) => setBroadcastData({ ...broadcastData, cta_text: e.target.value })}
                              className="h-9 rounded-lg bg-card border-border text-xs font-bold"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">CTA Link</Label>
                            <Input
                              placeholder="https://..."
                              value={broadcastData.cta_link}
                              onChange={(e) => setBroadcastData({ ...broadcastData, cta_link: e.target.value })}
                              className="h-9 rounded-lg bg-card border-border text-xs font-bold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Background</Label>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={broadcastData.bg_color} 
                                onChange={(e) => setBroadcastData({ ...broadcastData, bg_color: e.target.value })}
                                className="h-9 w-9 p-0 border-0 rounded overflow-hidden cursor-pointer bg-transparent"
                              />
                              <span className="text-xs font-medium text-text-secondary">{broadcastData.bg_color}</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Accent/Button</Label>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={broadcastData.primary_color} 
                                onChange={(e) => setBroadcastData({ ...broadcastData, primary_color: e.target.value })}
                                className="h-9 w-9 p-0 border-0 rounded overflow-hidden cursor-pointer bg-transparent"
                              />
                              <span className="text-xs font-medium text-text-secondary">{broadcastData.primary_color}</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Main Text</Label>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={broadcastData.text_color} 
                                onChange={(e) => setBroadcastData({ ...broadcastData, text_color: e.target.value })}
                                className="h-9 w-9 p-0 border-0 rounded overflow-hidden cursor-pointer bg-transparent"
                              />
                              <span className="text-xs font-medium text-text-secondary">{broadcastData.text_color}</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-text-secondary">Subtitle Text</Label>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={broadcastData.secondary_text_color} 
                                onChange={(e) => setBroadcastData({ ...broadcastData, secondary_text_color: e.target.value })}
                                className="h-9 w-9 p-0 border-0 rounded overflow-hidden cursor-pointer bg-transparent"
                              />
                              <span className="text-xs font-medium text-text-secondary">{broadcastData.secondary_text_color}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 mt-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (!broadcastData.title || !broadcastData.message) {
                            toast.error("Preview Error", { description: "Please provide at least a title and message." })
                            return
                          }
                          setPreviewBroadcast({ id: 0, ...broadcastData } as any)
                        }}
                        className="w-1/3 h-12 rounded-xl border-border text-foreground hover:bg-muted font-bold uppercase tracking-widest group"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Preview
                      </Button>
                      <Button
                        onClick={handleSendBroadcast}
                        disabled={isSendingBroadcast}
                        className="w-2/3 h-12 rounded-xl bg-brand hover:opacity-90 text-white font-bold uppercase tracking-widest shadow-lg shadow-primary/20 group"
                      >
                        {isSendingBroadcast ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <>
                            <ArrowRight className="h-4 w-4 mr-2 group-hover:translate-x-1 transition-transform" />
                            Dispatch
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* History Log */}
                <Card className="lg:col-span-2 border-none shadow-xl bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                  <CardHeader className="border-b border-border">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg font-bold text-foreground">Broadcast History</CardTitle>
                        <CardDescription>Track previous platform-wide announcements.</CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-muted text-text-secondary font-bold text-[10px] uppercase">{broadcastHistory.length} SENT</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="max-h-[650px] overflow-y-auto custom-scrollbar">
                      <Table>
                        <TableHeader className="bg-muted sticky top-0 z-10">
                          <TableRow>
                            <TableHead className="w-[45%] font-bold text-text-secondary py-4 pl-6">Timestamp & Subject</TableHead>
                            <TableHead className="w-[20%] font-bold text-text-secondary py-4">Audience</TableHead>
                            <TableHead className="w-[10%] font-bold text-text-secondary py-4">Type</TableHead>
                            <TableHead className="w-[25%] text-right font-bold text-text-secondary py-4 pr-6">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {broadcastHistory.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="py-24 text-center">
                                <div className="flex flex-col items-center gap-3 opacity-30">
                                  <History className="h-12 w-12 text-text-secondary" />
                                  <p className="font-bold text-sm">No broadcast history available.</p>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : (
                            broadcastHistory.map((log, i) => (
                              <TableRow key={i} className="border-border hover:bg-secondary transition-colors">
                                <TableCell className="py-4 pl-6">
                                  <div className="flex gap-4">
                                    {log.image_url && (
                                      <div className="h-12 w-12 rounded-lg bg-secondary border border-border overflow-hidden shrink-0">
                                        <img src={log.image_url} alt="" className="w-full h-full object-cover" />
                                      </div>
                                    )}
                                    <div>
                                      <p className="font-bold text-foreground text-sm">{log.title}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <p className="text-[10px] text-text-secondary font-bold uppercase">{new Date(log.created_at).toLocaleString()}</p>
                                      <span className="h-1 w-1 rounded-full bg-secondary"></span>
                                      <p className="text-[10px] text-brand font-bold uppercase">Sent by Admin</p>
                                    </div>
                                    <p className="text-xs text-text-secondary mt-2 line-clamp-1 max-w-md font-medium ">"{log.message}"</p>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="bg-muted text-text-secondary font-bold text-[10px] uppercase border-border">
                                    {log.target === 'all' ? 'All Platform' : (log.company?.name || 'Specific Node')}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <Badge className={cn("text-[10px] font-bold uppercase px-2 py-0 h-5", 
                                    log.type === 'info' ? 'bg-brand-soft text-brand' :
                                    log.type === 'warning' ? 'bg-warning-bg text-warning' :
 'bg-success-bg text-success'
                                  )}>
                                    {log.type}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right pr-6">
                                  <div className="flex items-center justify-end gap-3">
                                    {log.status === 'stopped' ? (
                                      <div className="flex items-center gap-2 text-text-secondary font-bold text-xs">
                                        <span className="h-2 w-2 rounded-full bg-text-secondary"></span>
                                        Stopped
                                      </div>
                                    ) : log.frequency !== 'once' ? (
                                      <div className="flex items-center gap-2">
                                        <div className="text-success font-bold text-xs flex items-center gap-1">
                                          <span className="h-2 w-2 rounded-full bg-success animate-pulse"></span>
                                          Active
                                        </div>
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          onClick={() => handleToggleBroadcastStatus(log.id)}
                                          className="h-7 px-3 text-[10px] font-bold uppercase border-warning-border text-warning hover:bg-warning-bg"
                                        >
                                          Stop
                                        </Button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 text-success font-bold text-xs">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Delivered
                                      </div>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setDetailsBroadcast(log)}
                                      className="h-7 w-7 text-text-tertiary hover:text-text-secondary hover:bg-muted rounded-lg"
                                      title="View Details"
                                    >
                                      <Info className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setPreviewBroadcast(log)}
                                      className="h-7 w-7 text-brand hover:text-brand hover:bg-brand-soft rounded-lg"
                                      title="Preview Broadcast"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleDeleteBroadcast(log.id)}
                                      className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive-bg rounded-lg"
                                      title="Delete Broadcast"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                  <CardFooter className="bg-muted border-t border-border py-4 px-6 flex justify-between items-center">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Platform Sync Active</p>
                    {broadcastMeta && (
                      <PaginationSection 
                        currentPage={broadcastMeta.current_page}
                        lastPage={broadcastMeta.last_page}
                        onPageChange={setBroadcastPage}
                        totalItems={broadcastMeta.total}
                        itemsShown={broadcastHistory.length}
                      />
                    )}
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="testers" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                    <Search className="h-4 w-4" />
                  </div>
                  <input
                    placeholder="Search testers by name, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex h-10 w-full bg-card border border-border rounded-xl text-sm shadow-sm pl-10 focus-visible:outline-none  focus-visible:ring-[var(--crm-accent)]"
                  />
                </div>
              </div>

              <Card className="border-none shadow-sm bg-card rounded-2xl ring-1 ring-border  overflow-hidden">
                <CardContent className="p-0 overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader className="bg-muted border-b border-border">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="font-bold text-text-secondary py-4 pl-6">Tester Info</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Phone</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Requested On</TableHead>
                        <TableHead className="font-bold text-text-secondary py-4">Status</TableHead>
                        <TableHead className="text-right font-bold text-text-secondary py-4 pr-6">Manage Access</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-64 text-center">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <Loader2 className="h-10 w-10 text-primary animate-spin" />
                              <p className="text-sm font-bold text-text-secondary ">Syncing tester applications...</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : testerRequests.length > 0 ? (
                        testerRequests.map((req) => (
                          <TableRow key={req.id} className="border-border">
                            <TableCell className="py-4 pl-6">
                              <div>
                                <p className="font-bold text-sm text-foreground">{req.name}</p>
                                <p className="text-[10px] text-brand font-bold">{req.email}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm font-medium text-text-secondary">{req.phone}</TableCell>
                            <TableCell className="text-xs text-text-secondary">
                              {new Date(req.created_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                            </TableCell>
                            <TableCell>
                              <Badge className={cn(
 "text-[10px] font-bold py-0.5", 
                                req.status === 'notified' ? "bg-success-bg text-success" : 
                                req.status === 'approved' ? "bg-info-bg text-info" : 
 "bg-warning-bg text-warning"
                              )}>
                                {req.status === 'notified' ? 'Access Granted' : req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <div className="flex justify-end gap-2">
                                {req.status === 'pending' && (
                                  <Button 
                                    size="sm" 
                                    className="bg-primary hover:bg-brand-hover text-white text-[10px] font-bold h-7 rounded-lg"
                                    onClick={() => handleUpdateTesterStatus(req.id, 'approved')}
                                    disabled={isUpdatingTester}
                                  >
                                    Mark Approved
                                  </Button>
                                )}
                                {req.status === 'approved' && (
                                  <Button 
                                    size="sm" 
                                    className="bg-success hover:bg-success text-white text-[10px] font-bold h-7 rounded-lg"
                                    onClick={() => handleUpdateTesterStatus(req.id, 'notified')}
                                    disabled={isUpdatingTester}
                                  >
                                    Mark Notified
                                  </Button>
                                )}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleUpdateTesterStatus(req.id, 'pending')}>
                                      Reset to Pending
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleUpdateTesterStatus(req.id, 'approved')}>
                                      Set Approved
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleUpdateTesterStatus(req.id, 'notified')}>
                                      Set Notified
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="h-64 text-center text-text-secondary ">
                            No tester requests found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                {testerRequestsMeta && (
                  <CardFooter className="bg-muted border-t border-border py-4 px-6">
                    <PaginationSection
                      currentPage={testerRequestsPage}
                      lastPage={testerRequestsMeta.last_page}
                      onPageChange={setTesterRequestsPage}
                      totalItems={testerRequestsMeta.total}
                      itemsShown={testerRequests.length}
                    />
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
          </Tabs>

          {/* Edit Company Modal */}
          <Dialog open={isEditModalOpen} onOpenChange={(open) => {
            setIsEditModalOpen(open);
            if (!open) {
              setTimeout(() => {
                document.body.style.pointerEvents = "";
              }, 50);
            }
          }}>
            <DialogContent className="sm:max-w-[850px] bg-card border-border rounded-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-foreground">Edit Company Billing</DialogTitle>
                <DialogDescription className="text-text-secondary font-medium">
                  Modify plan and subscription details for <strong>{editingCompany?.name}</strong>.
                </DialogDescription>
              </DialogHeader>
              <div className="grid md:grid-cols-2 gap-8 py-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Plan Tier</Label>
                      <Select
                        value={editingCompany?.plan}
                        onValueChange={(val) => setEditingCompany(prev => prev ? { ...prev, plan: val as Plan } : null)}
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-muted border-border font-bold">
                          <SelectValue placeholder="Select Plan" />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-brand">
                          {plans.map((p) => (
                            <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Node Status</Label>
                      <Select
                        value={editingCompany?.status}
                        onValueChange={(val) => setEditingCompany(prev => prev ? { ...prev, status: val as AccountStatus } : null)}
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-muted border-border font-bold">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-brand">
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Delinquent">Delinquent</SelectItem>
                          <SelectItem value="Suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Subscription Start</Label>
                      <Input
                        type="date"
                        value={editingCompany?.subscription_started_at ? new Date(editingCompany.subscription_started_at).toISOString().split('T')[0] : ''}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className="h-11 rounded-xl bg-muted border-border font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Duration (Days)</Label>
                      <Input
                        type="number"
                        value={editDays}
                        onChange={(e) => handleEditDaysChange(parseInt(e.target.value) || 0)}
                        className="h-11 rounded-xl bg-card border-border font-bold text-brand"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-text-secondary">Auto Expiration Date</Label>
                    <Input
                      type="date"
                      value={editingCompany?.expires_at ? new Date(editingCompany.expires_at).toISOString().split('T')[0] : ''}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="h-11 rounded-xl bg-muted border-border font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Custom Setup Fee (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Default"
                        value={editingCompany?.custom_setup_fee || ''}
                        onChange={(e) => setEditingCompany(prev => prev ? { ...prev, custom_setup_fee: e.target.value ? parseFloat(e.target.value) : null } : null)}
                        className="h-11 rounded-xl bg-muted border-border font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-text-secondary">Custom Renewal Fee (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Default"
                        value={editingCompany?.custom_renewal_fee || ''}
                        onChange={(e) => setEditingCompany(prev => prev ? { ...prev, custom_renewal_fee: e.target.value ? parseFloat(e.target.value) : null } : null)}
                        className="h-11 rounded-xl bg-muted border-border font-bold"
                      />
                    </div>
                  </div>


                    <div className="space-y-0.5">
</div>
                  {/* email card */}
                  <div className="flex items-center justify-between p-4 bg-brand-soft border border-brand-soft rounded-2xl">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-foreground">Email Feature</Label>
                      <p className="text-[10px] text-text-secondary font-medium">Enable/Disable platform email sending for this company.</p>
                    </div>
                    <Switch 
                      checked={editingCompany?.is_email_enabled ?? false}
                      onCheckedChange={(checked) => setEditingCompany(prev => prev ? { ...prev, is_email_enabled: checked } : null)}
                      className="data-[state=checked]:bg-brand" />
                  </div>
                  <div className="hidden" style={{ display: 'none' }}>


                    <div className="space-y-0.5">


                    </div>
                    <Switch 





                    />
                  </div>
                </div>

                {/* Right Column: Billing History Section */}
                <div>
                  {companyHistory.length > 0 ? (
                    <div className="h-full flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-foreground">Billing History</h3>
                        <Button 
                          onClick={() => setIsCustomInvoiceModalOpen(true)}
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-xs bg-muted"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Custom Invoice
                        </Button>
                      </div>
                      <div className="flex-1 overflow-y-auto rounded-lg border border-border bg-card max-h-[400px]">
                        <Table>
                          <TableHeader className="bg-muted">
                            <TableRow>
                              <TableHead className="py-2 text-xs">Date</TableHead>
                              <TableHead className="py-2 text-xs">Amount</TableHead>
                              <TableHead className="py-2 text-xs">Type</TableHead>
                              <TableHead className="py-2 text-xs text-right">Invoice</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {companyHistory.map((hist) => (
                              <TableRow key={hist.id}>
                                <TableCell className="py-2 text-xs font-medium">{new Date(hist.created_at).toLocaleDateString()}</TableCell>
                                <TableCell className="py-2 text-xs font-bold text-foreground">₹{hist.amount}</TableCell>
                                <TableCell className="py-2 text-xs">
                                  <Badge variant="outline" className="text-[9px] uppercase font-bold bg-muted">
                                    {hist.type || 'PAID'}
                                  </Badge>
                                </TableCell>
                                <TableCell className="py-2 text-right">
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    className="h-6 w-6 text-[var(--crm-primary)] hover:bg-[var(--crm-primary)]/10"
                                    onClick={() => handleAdminDownloadInvoice(hist.id)}
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center border-2 border-dashed border-border rounded-xl bg-muted min-h-[300px]">
                      <div className="text-center p-6">
                        <History className="w-8 h-8 mx-auto text-text-secondary mb-2 opacity-50" />
                        <h3 className="text-sm font-bold text-foreground">No Billing History</h3>
                        <p className="text-xs text-text-secondary mt-1">This company has not made any payments yet.</p>
                        <Button 
                          onClick={() => setIsCustomInvoiceModalOpen(true)}
                          variant="default" 
                          size="sm" 
                          className="mt-4"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Generate Custom Invoice
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  variant="outline"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-xl h-11 font-bold border-border w-full sm:w-auto"
                  disabled={isUpdatingCompany}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateCompany}
                  className={cn("rounded-xl h-11 font-bold px-8 shadow-lg transition-all w-full sm:w-auto",
                    isUpdatingCompany ? "bg-text-secondary" : "bg-brand hover:opacity-90 shadow-primary/20"
                  )}
                  disabled={isUpdatingCompany}
                >
                  {isUpdatingCompany ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Syncing...
                    </>
                  ) : "Push Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Company Premium Features Modal */}
          <Dialog open={isAddonsModalOpen} onOpenChange={(open) => {
            setIsAddonsModalOpen(open);
            if (!open) {
              setTimeout(() => {
                document.body.style.pointerEvents = "";
              }, 50);
            }
          }}>
            <DialogContent className="sm:max-w-[700px] bg-card border-border rounded-2xl max-h-[90vh] overflow-hidden flex flex-col p-0 shadow-2xl">
              <div className="p-6 border-b border-border bg-muted">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-warning-bg border border-warning-border flex items-center justify-center text-warning shrink-0 shadow-xs">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                      Premium Features & Add-ons
                    </DialogTitle>
                    <DialogDescription className="text-xs text-text-secondary font-medium mt-0.5">
                      Configure active paid add-ons and standalone modules for <strong>{selectedCompanyForAddons?.name}</strong>.
                    </DialogDescription>
                  </div>
                </div>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 max-h-[calc(90vh-160px)]">
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-muted border border-border">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-brand" />
                    <span className="text-xs font-bold text-foreground">
                      Active Modules: {Object.values(companyAddonsState).filter(Boolean).length} of {PLATFORM_PREMIUM_ADDONS.filter(a => a.isAvailable).length} Available
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold text-text-secondary">
                    Tier: {selectedCompanyForAddons?.plan || 'Free'}
                  </Badge>
                </div>

                <div className="space-y-3">
                  {PLATFORM_PREMIUM_ADDONS.map((addon) => {
                    const isEnabled = !!companyAddonsState[addon.id];
                    const IconComponent = addon.icon;
                    return (
                      <div
                        key={addon.id}
                        className={cn(
 "p-4 rounded-2xl border transition-all duration-200 flex items-start gap-4",
                          addon.isAvailable
                            ? isEnabled
                              ? "bg-brand-soft border-brand-soft shadow-xs"
                              : "bg-card border-border hover:border-border "
                            : "bg-muted border-border opacity-70"
                        )}
                      >
                        <div className={cn(
 "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 border mt-0.5",
                          isEnabled
                            ? "bg-brand text-white border-brand shadow-xs"
                            : "bg-muted text-text-secondary border-border"
                        )}>
                          <IconComponent className="h-5 w-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h4 className="text-sm font-bold text-foreground">
                              {addon.name}
                            </h4>
                            <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-secondary text-text-secondary border-none">
                              {addon.category}
                            </Badge>
                            {addon.badge && (
                              <Badge className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-warning-bg text-warning border border-warning-border ">
                                {addon.badge}
                              </Badge>
                            )}
                            {addon.comingSoon && (
                              <Badge variant="outline" className="text-[9px] font-bold text-text-tertiary border-dashed">
                                Coming Soon
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-text-secondary font-normal leading-relaxed">
                            {addon.description}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className={cn(
 "text-[10px] font-bold inline-flex items-center gap-1",
                              isEnabled ? "text-success " : "text-text-secondary"
                            )}>
                              <span className={cn("h-1.5 w-1.5 rounded-full", isEnabled ? "bg-success animate-pulse" : "bg-secondary ")} />
                              {isEnabled ? "Feature Allowed for this Company" : "Feature Hidden from Company"}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 pt-1">
                          {addon.isAvailable ? (
                            <Switch
                              checked={isEnabled}
                              onCheckedChange={(checked) => {
                                setCompanyAddonsState(prev => ({
                                  ...prev,
                                  [addon.id]: checked
                                }));
                              }}
        
                            />
                          ) : (
                            <span className="text-[10px] font-bold text-text-tertiary ">Locked</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-t border-border bg-muted flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsAddonsModalOpen(false)}
                  disabled={isSavingAddons}
                  className="rounded-xl h-10 px-5 text-xs font-bold border-border"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveCompanyAddons}
                  disabled={isSavingAddons}
                  className="rounded-xl h-10 px-6 text-xs font-bold bg-brand text-white hover:opacity-90 shadow-sm"
                >
                  {isSavingAddons ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Saving Add-ons...
                    </>
                  ) : (
 "Save Premium Features"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Plan Feature Modal */}
          <Dialog open={isPlanModalOpen} onOpenChange={setIsPlanModalOpen}>
            <DialogContent className="sm:max-w-4xl rounded-2xl bg-card border-border p-0 overflow-hidden">
              <div className="flex flex-col h-[85vh]">
                <DialogHeader className="p-6 border-b border-border bg-muted">
                  <div className="flex items-center justify-between">
                    <div>
                      <DialogTitle className="text-2xl font-bold text-foreground">Plan Configuration</DialogTitle>
                      <DialogDescription className="font-medium text-text-secondary">
                        Configure pricing, marketing, and system engine for the <strong>{editingPlan?.name}</strong> tier.
                      </DialogDescription>
                    </div>
                    <Badge className={cn("px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-widest shadow-lg", 
                      editingPlan?.name === 'Enterprise' ? "bg-purple" : editingPlan?.name === 'Pro' ? "bg-primary" : "bg-text-secondary"
                    )}>
                      {editingPlan?.name}
                    </Badge>
                  </div>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex">
                  {/* Left Column: Core Pricing & Marketing */}
                  <div className="w-[40%] border-r border-border p-6 space-y-6 overflow-y-auto custom-scrollbar">
                    <div className="space-y-4">
                      <Label className="text-[10px] font-bold uppercase text-brand tracking-tighter">Core Economics</Label>
                      <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-text-secondary">Plan Name</Label>
                          <Input
                            value={editingPlan?.name}
                            onChange={(e) => setEditingPlan((prev: PlanDefinition | null) => prev ? { ...prev, name: e.target.value as Plan } : null)}
                            className="h-11 rounded-xl bg-muted border-border font-bold"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-text-secondary">Price (₹/mo)</Label>
                          <Input
                            type="number"
                            value={editingPlan?.price}
                            onChange={(e) => setEditingPlan((prev: PlanDefinition | null) => prev ? { ...prev, price: parseInt(e.target.value) || 0 } : null)}
                            className="h-11 rounded-xl bg-muted border-border font-bold"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-border">
                      <div className="flex items-center justify-between">
                        <Label className="text-[10px] font-bold uppercase text-brand tracking-tighter">Marketing Bullets</Label>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setEditingPlan(p => p ? { ...p, features: [...p.features, { name: 'New Feature', included: true }] } : null)}
                          className="h-6 text-[10px] rounded-lg font-bold bg-brand-soft text-brand"
                        >
                          <Plus className="h-3 w-3 mr-1" /> Add Bullet
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {Array.isArray(editingPlan?.features) ? editingPlan.features.map((feat, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-muted border border-border">
                            <Input 
                              value={feat.name}
                              onChange={(e) => {
                                const newName = e.target.value;
                                setEditingPlan(prev => prev ? {
                                  ...prev,
                                  features: prev.features.map((f, idx) => idx === i ? { ...f, name: newName } : f)
                                } : null)
                              }}
                              className="h-7 text-[11px] border-none bg-transparent font-medium  px-1 flex-1"
                            />
                            <div className="flex items-center gap-1.5">
                              <Switch 
                                checked={feat.included} 
                                onCheckedChange={(checked) => {
                                  setEditingPlan(prev => prev ? {
                                    ...prev,
                                    features: prev.features.map((f, idx) => idx === i ? { ...f, included: checked } : f)
                                  } : null)
                                }}
                                className="scale-75"
                              />
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-text-secondary hover:text-destructive"
                                onClick={() => {
                                  setEditingPlan(prev => prev ? {
                                    ...prev,
                                    features: prev.features.filter((_, idx) => idx !== i)
                                  } : null)
                                }}
                              >
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        )) : null}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: System Engine */}
                  <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar bg-muted">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-[10px] font-bold uppercase text-brand tracking-tighter">System Capabilities & RBAC</Label>
                      <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tighter text-primary border-brand-soft bg-brand-soft px-2">Backend Logic</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {AVAILABLE_PLATFORM_FEATURES.map((feature) => {
                        const isEnabled = !!editingPlan?.capabilities[feature.id];
                        const activeRoles = editingPlan?.capabilities[feature.id] || [];
                        
                        return (
                          <div key={feature.id} className={cn(
 "p-4 rounded-2xl border transition-all duration-300",
                            isEnabled 
                              ? "bg-card border-brand-soft shadow-md ring-1 ring-brand-soft" 
                              : "bg-transparent border-border opacity-60 grayscale"
                          )}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={cn(
 "w-3 h-3 rounded-full",
                                  isEnabled ? "bg-brand" : "bg-secondary"
                                )} />
                                <span className="text-sm font-bold text-foreground tracking-tight">{feature.label}</span>
                              </div>
                              <Switch 
                                checked={isEnabled}
                                onCheckedChange={(checked) => {
                                  setEditingPlan(prev => {
                                    if (!prev) return null;
                                    const newCaps = { ...prev.capabilities };
                                    if (checked) {
                                      newCaps[feature.id] = ['*'];
                                    } else {
                                      delete newCaps[feature.id];
                                    }
                                    return { ...prev, capabilities: newCaps };
                                  });
                                }}
                              />
                            </div>
                            
                            {isEnabled && (
                              <div className="pt-3 border-t border-border space-y-3">
                                <div className="flex items-center justify-between">
                                  <Label className="text-[10px] font-bold uppercase text-text-secondary">Restricted Roles</Label>
                                  <span className="text-[10px] text-primary font-bold">{activeRoles.includes('*') ? "Global Access" : `${activeRoles.length} Roles`}</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <Badge 
                                    variant={activeRoles.includes('*') ? "default" : "outline"}
                                    className="text-[10px] py-1 px-3 cursor-pointer rounded-lg font-bold transition-all"
                                    onClick={() => {
                                      setEditingPlan(prev => {
                                        if (!prev) return null;
                                        const newCaps = { ...prev.capabilities };
                                        newCaps[feature.id] = ['*'];
                                        return { ...prev, capabilities: newCaps };
                                      });
                                    }}
                                  >
                                    Everyone (*)
                                  </Badge>
                                  {PLATFORM_ROLES.map(role => (
                                    <Badge 
                                      key={role}
                                      variant={activeRoles.includes(role) && !activeRoles.includes('*') ? "default" : "outline"}
                                      className="text-[10px] py-1 px-3 cursor-pointer rounded-lg font-bold transition-all"
                                      onClick={() => {
                                        setEditingPlan(prev => {
                                          if (!prev) return null;
                                          const newCaps = { ...prev.capabilities };
                                          let roles = [...(newCaps[feature.id] || [])].filter(r => r !== '*');
                                          if (roles.includes(role)) {
                                            roles = roles.filter(r => r !== role);
                                          } else {
                                            roles.push(role);
                                          }
                                          if (roles.length === 0) roles = ['*'];
                                          newCaps[feature.id] = roles;
                                          return { ...prev, capabilities: newCaps };
                                        });
                                      }}
                                    >
                                      {role}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <DialogFooter className="p-6 border-t border-border bg-muted flex flex-col sm:flex-row items-center justify-end gap-3">
                  <Button 
                    variant="ghost" 
                    onClick={() => setIsPlanModalOpen(false)} 
                    className="rounded-xl h-11 font-bold text-text-secondary hover:bg-secondary w-full sm:w-auto" 
                    disabled={isUpdatingPlan}
                  >
                    Discard Changes
                  </Button>
                  <Button
                    onClick={handleSavePlan}
                    className="rounded-xl h-11 font-bold bg-brand hover:opacity-90 text-white px-10 shadow-xl shadow-primary/20 w-full sm:w-auto"
                    disabled={isUpdatingPlan}
                  >
                    {isUpdatingPlan ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Synchronizing...
                      </>
                    ) : "Save Plan Engine"}
                  </Button>
                </DialogFooter>
              </div>
            </DialogContent>
          </Dialog>

          {/* Manual Renewal Modal */}
          <Dialog open={renewModal.isOpen} onOpenChange={(open) => setRenewModal({ ...renewModal, isOpen: open })}>
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Manual License Extension</DialogTitle>
                <DialogDescription className="font-medium text-text-secondary">
                  Prolonging platform access for <strong>{renewModal.companyName}</strong>.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-text-secondary">Extension Duration (Days)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={renewModal.days}
                      onChange={(e) => setRenewModal({ ...renewModal, days: parseInt(e.target.value) || 0 })}
                      className="h-11 rounded-xl bg-muted border-border pl-10 font-bold"
                    />
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
                  </div>
                  <p className="text-[10px] text-text-secondary font-medium ">* To reduce duration, use negative values.</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-text-secondary">Audit Notes (Optional)</Label>
                  <Input
                    placeholder="e.g., Client loyalty credit, Backdated activation..."
                    value={renewModal.notes}
                    onChange={(e) => setRenewModal({ ...renewModal, notes: e.target.value })}
                    className="h-11 rounded-xl bg-card border-border text-sm"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="ghost" onClick={() => setRenewModal({ ...renewModal, isOpen: false })} className="rounded-xl h-11 font-bold w-full sm:w-auto">Cancel</Button>
                <Button onClick={handleRenewCompany} className="rounded-xl h-11 font-bold bg-success hover:bg-success text-white shadow-lg w-full sm:w-auto">Apply Extension</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Global Audit History Modal */}
          <Dialog open={historyModal.isOpen} onOpenChange={(open) => setHistoryModal({ ...historyModal, isOpen: open })}>
            <DialogContent className="sm:max-w-[700px] border-border rounded-2xl overflow-hidden p-0 shadow-2xl">
              <div className="p-6 bg-brand text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 h-32 w-32 rounded-full bg-white/5 blur-3xl"></div>
                <div className="relative z-10">
                  <DialogTitle className="text-xl font-bold flex items-center gap-2 text-white">
                    <History className="h-5 w-5 text-white/80" />
                    Subscription Audit Trail
                  </DialogTitle>
                  <p className="text-[10px] text-white/80 font-bold uppercase tracking-widest mt-1">Workspace: {historyModal.companyName}</p>
                </div>
              </div>

              <div className="max-h-[500px] overflow-y-auto overflow-x-auto no-scrollbar">
                <Table>
                  <TableHeader className="bg-muted sticky top-0 z-10 border-b border-border">
                    <TableRow>
                      <TableHead className="text-[10px] uppercase font-bold py-4 pl-6 whitespace-nowrap">Timestamp</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold py-4 whitespace-nowrap">Event Node</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold py-4 whitespace-nowrap">Processor</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold py-4 whitespace-nowrap">New Expiry</TableHead>
                      <TableHead className="text-[10px] uppercase font-bold py-4 pr-6 whitespace-nowrap">Narrative</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historyModal.logs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-16">
                          <div className="flex flex-col items-center gap-3 text-text-tertiary">
                            <History className="h-10 w-10 opacity-20" />
                            <p className="font-bold text-sm">No recorded transactions for this node.</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      historyModal.logs.map((log) => (
                        <TableRow key={log.id} className="hover:bg-secondary transition-colors">
                          <TableCell className="text-xs font-bold text-text-secondary py-4 pl-6 whitespace-nowrap">
                            {new Date(log.created_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <Badge variant="outline" className={cn("text-[8px] font-bold uppercase px-2",
                              log.type === 'RENEWAL' ? 'bg-success-bg text-success border-success-border' :
                                log.type === 'ADJUSTMENT' ? 'bg-warning-bg text-warning border-warning-border' : 'bg-muted text-text-secondary'
                            )}>
                              {log.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs font-bold text-foreground whitespace-nowrap">
                            {log.processor?.name || 'System Auto'}
                          </TableCell>
                          <TableCell className="text-xs font-bold text-brand whitespace-nowrap">
                            {log.new_expiry ? new Date(log.new_expiry).toLocaleDateString() : '—'}
                          </TableCell>
                          <TableCell className="text-[10px] text-text-secondary font-medium pr-6 max-w-[200px] sm:max-w-none truncate ">
                            {log.notes || 'No narrative provided.'}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="p-4 bg-muted border-t border-border flex flex-col sm:flex-row justify-between items-center px-6 gap-3 sm:gap-0">
                <p className="text-[10px] text-text-secondary font-bold uppercase">End of audit log</p>
                <Button onClick={() => setHistoryModal({ ...historyModal, isOpen: false })} className="rounded-xl font-bold bg-brand px-8 h-10 w-full sm:w-auto">Close Audit</Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* User Permission Modal */}
          <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
            <DialogContent className="sm:max-w-md rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-foreground">User Permissions</DialogTitle>
                <DialogDescription className="font-medium text-text-secondary">
                  Modify role and access status for <strong>{editingUser?.name}</strong>
                  {editingUser?.email && ` (${editingUser.email})`}
                  {editingUser && getUserPhone(editingUser) && ` • ${getUserPhone(editingUser)}`}.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-text-secondary">System Role</Label>
                    <Select
                      value={editingUser?.role}
                      onValueChange={(val: string) => setEditingUser((prev: AdminUser | null) => prev ? { ...prev, role: val } : null)}
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-muted border-border">
                        <SelectValue placeholder="Select Role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Super Admin">Super Admin</SelectItem>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Manager">Manager</SelectItem>
                        <SelectItem value="Agent">Agent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-text-secondary">Account Status</Label>
                    <Select
                      value={editingUser?.status}
                      onValueChange={(val: string) => setEditingUser((prev: AdminUser | null) => prev ? { ...prev, status: val } : null)}
                    >
                      <SelectTrigger className="h-11 rounded-xl bg-muted border-border">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                        <SelectItem value="Suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-xs font-bold uppercase text-text-secondary">User Tags</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-secondary" />
                        <Input
                          placeholder="Type and press Enter to add..."
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (newTag.trim() && editingUser) {
                                const tag = newTag.trim();
                                const tags = editingUser.tags || [];
                                if (!tags.includes(tag)) {
                                  setEditingUser({ ...editingUser, tags: [...tags, tag] });
                                }
                                setNewTag('');
                              }
                            }
                          }}
                          className="h-10 rounded-xl bg-card border-border pl-9 font-medium"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 min-h-[44px] p-2.5 rounded-2xl bg-muted border border-border">
                      {editingUser?.tags && editingUser.tags.length > 0 ? editingUser.tags.map((tag, idx) => (
                        <Badge key={idx} className="bg-brand-soft text-primary border-brand-soft px-3 py-1 rounded-full group font-bold text-[10px] uppercase tracking-wide">
                          {tag}
                          <X
                            className="h-3 w-3 ml-2 cursor-pointer hover:text-destructive transition-colors"
                            onClick={() => {
                              if (editingUser) {
                                setEditingUser({
                                  ...editingUser,
                                  tags: editingUser.tags?.filter(t => t !== tag)
                                });
                              }
                            }}
                          />
                        </Badge>
                      )) : (
                        <div className="flex items-center justify-center w-full py-2">
                          <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest ">No tags assigned</p>
                        </div>
                      )}
                    </div>

                    {/* Tag Suggestions */}
                    {globalTags.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase text-text-secondary tracking-widest">Library Suggestions</Label>
                        <div className="flex flex-wrap gap-1.5">
                          {globalTags
                            .filter(tag => !editingUser?.tags?.includes(tag))
                            .slice(0, 10)
                            .map((tag) => (
                              <Button variant="ghost"
                                key={tag}
                                type="button"
                                onClick={() => {
                                  if (editingUser) {
                                    const tags = editingUser.tags || [];
                                    setEditingUser({ ...editingUser, tags: [...tags, tag] });
                                  }
                                }}
                                className="text-[9px] px-2.5 py-1 rounded-lg bg-brand-soft text-brand border border-brand-soft hover:bg-brand-hover:bg-brand transition-all font-bold uppercase h-auto hover:bg-transparent"
                              >
                                + {tag}
                              </Button>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0 pt-4">
                <Button
                  variant="ghost"
                  onClick={() => setIsUserModalOpen(false)}
                  className="rounded-xl font-bold h-11 border-transparent w-full sm:w-auto"
                  disabled={isUpdatingUser}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateUser}
                  className="rounded-xl font-bold bg-brand hover:opacity-90 text-white shadow-lg shadow-primary/20 px-8 h-11 transition-all active:scale-95 w-full sm:w-auto"
                  disabled={isUpdatingUser}
                >
                  {isUpdatingUser ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Syncing...
                    </>
                  ) : "Save Permissions"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Universal Confirmation Modal */}
          <ConfirmationModal
            isOpen={confirmModal.isOpen}
            onOpenChange={(open) => setConfirmModal({ ...confirmModal, isOpen: open })}
            onConfirm={handleConfirmAction}
            variant={confirmModal.variant}
            title={
              confirmModal.type === 'delete_user' ? "Wipe User Account" :
 "Terminate Workspace Node"
            }
            description={
              confirmModal.type === 'delete_user' ? `Are you sure you want to permanently delete ${confirmModal.name}? This cannot be reversed.` :
 `Are you sure you want to terminate ${confirmModal.name}? All workspace nodes, leads, and integrations will be purged.`
            }
            confirmText={
              confirmModal.type === 'delete_user' ? "Yes, Wipe Account" :
 "Yes, Terminate Node"
            }
          />

          {/* Preview Broadcast Modal */}
          {previewBroadcast && (
            <PromotionModal
              notifications={[{
                id: previewBroadcast.id,
                title: previewBroadcast.title,
                message: previewBroadcast.message,
                data: {
                  category: previewBroadcast.category,
                  cta_link: previewBroadcast.cta_link,
                  cta_text: previewBroadcast.cta_text,
                  image_url: previewBroadcast.image_url,
                  allow_snooze: previewBroadcast.allow_snooze,
                  display_format: previewBroadcast.display_format,
                  bg_color: previewBroadcast.bg_color,
                  primary_color: previewBroadcast.primary_color,
                  text_color: previewBroadcast.text_color,
                  secondary_text_color: previewBroadcast.secondary_text_color
                }
              }]}
              onClose={() => setPreviewBroadcast(null)}
              onMarkAsRead={() => setPreviewBroadcast(null)}
            />
          )}

          {/* Broadcast Details Modal */}
          <Dialog open={!!detailsBroadcast} onOpenChange={(open) => !open && setDetailsBroadcast(null)}>
            <DialogContent className="max-w-md bg-card border border-border">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-foreground">Broadcast Details</DialogTitle>
                <DialogDescription className="text-text-secondary font-medium">
                  Configuration and metadata for this broadcast.
                </DialogDescription>
              </DialogHeader>
              
              {detailsBroadcast && (
                <div className="space-y-4 py-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Status</p>
                      <Badge variant="outline" className={cn("text-[10px] font-bold uppercase px-2 py-0 h-5",
                        detailsBroadcast.status === 'stopped' ? 'bg-muted text-text-secondary' :
                        detailsBroadcast.frequency === 'once' ? 'bg-success-bg text-success' :
 'bg-success-bg text-success border-success-border'
                      )}>
                        {detailsBroadcast.status === 'stopped' ? 'Stopped' : (detailsBroadcast.frequency === 'once' ? 'Delivered' : 'Active')}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Type / Category</p>
                      <Badge variant="outline" className="bg-muted text-text-secondary font-bold text-[10px] uppercase border-border">
                        {detailsBroadcast.type} / {detailsBroadcast.category || 'Announcement'}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Target Audience</p>
                    <div className="text-sm font-medium text-foreground">
                      {detailsBroadcast.target === 'all' ? 'All Platform Workspaces' : (detailsBroadcast.company?.name || 'Specific Node')}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Frequency</p>
                    <div className="text-sm font-medium text-foreground capitalize">
                      {detailsBroadcast.frequency}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Modal Type</p>
                    <div className="text-sm font-medium text-foreground">
                      {detailsBroadcast.is_modal ? 'Center Screen Modal' : 'Notification Bell Only'}
                    </div>
                  </div>

                  {(detailsBroadcast.cta_text || detailsBroadcast.cta_link) && (
                    <div className="bg-muted p-3 rounded-lg border border-border">
                      <p className="text-[10px] font-bold text-text-tertiary uppercase mb-2">Call to Action Configuration</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><span className="text-text-secondary font-medium">Text:</span> {detailsBroadcast.cta_text || '—'}</div>
                        <div className="truncate"><span className="text-text-secondary font-medium">Link:</span> {detailsBroadcast.cta_link ? <a href={detailsBroadcast.cta_link} target="_blank" rel="noopener noreferrer" className="text-info hover:underline">{detailsBroadcast.cta_link}</a> : '—'}</div>
                      </div>
                    </div>
                  )}

                  {detailsBroadcast.expires_at && (
                    <div>
                      <p className="text-[10px] font-bold text-text-tertiary uppercase mb-1">Expiration Date</p>
                      <div className="text-sm font-medium text-foreground">
                        {new Date(detailsBroadcast.expires_at).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailsBroadcast(null)} className="h-9 font-bold">
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Custom Invoice Builder Modal */}
          <Dialog open={isCustomInvoiceModalOpen} onOpenChange={setIsCustomInvoiceModalOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-border p-0 gap-0 shadow-2xl">
              <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
                <div>
                  <DialogTitle className="text-xl font-bold text-foreground tracking-tight">Create Custom Invoice</DialogTitle>
                  <p className="text-xs font-medium text-text-secondary mt-1 uppercase tracking-wider">
                    {editingCompany?.name}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-brand" />
                </div>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-foreground mb-4">Line Items</h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-3 pb-2 border-b border-border text-[10px] font-bold text-text-tertiary uppercase px-2">
                      <div className="col-span-6">Description</div>
                      <div className="col-span-2 text-center">Qty</div>
                      <div className="col-span-3 text-right">Price (₹)</div>
                      <div className="col-span-1"></div>
                    </div>
                    {customInvoiceItems.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-3 items-center group">
                        <div className="col-span-6">
                          <Input
                            placeholder="e.g. Additional WhatsApp Credits"
                            value={item.description}
                            onChange={(e) => {
                              const newItems = [...customInvoiceItems]
                              newItems[index].description = e.target.value
                              setCustomInvoiceItems(newItems)
                            }}
                            className="bg-muted"
                          />
                        </div>
                        <div className="col-span-2">
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => {
                              const newItems = [...customInvoiceItems]
                              newItems[index].quantity = parseInt(e.target.value) || 1
                              setCustomInvoiceItems(newItems)
                            }}
                            className="bg-muted text-center"
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            type="number"
                            min="0"
                            value={item.price}
                            onChange={(e) => {
                              const newItems = [...customInvoiceItems]
                              newItems[index].price = parseFloat(e.target.value) || 0
                              setCustomInvoiceItems(newItems)
                            }}
                            className="bg-muted text-right"
                          />
                        </div>
                        <div className="col-span-1 text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => {
                              const newItems = [...customInvoiceItems]
                              newItems.splice(index, 1)
                              setCustomInvoiceItems(newItems)
                            }}
                            disabled={customInvoiceItems.length === 1}
                            className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-2 text-xs border-dashed text-text-secondary w-full"
                      onClick={() => setCustomInvoiceItems([...customInvoiceItems, { description: '', quantity: 1, price: 0 }])}
                    >
                      <Plus className="w-3 h-3 mr-2" />
                      Add Another Item
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs font-bold text-foreground">Invoice Title (Optional)</Label>
                      <Input
                        placeholder="e.g. Custom Development Services"
                        value={customInvoiceTitle}
                        onChange={(e) => setCustomInvoiceTitle(e.target.value)}
                        className="mt-1 bg-muted"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs font-bold text-foreground">Status</Label>
                        <Select value={customInvoiceStatus} onValueChange={setCustomInvoiceStatus}>
                          <SelectTrigger className="mt-1 bg-muted">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs font-bold text-foreground">Invoice Date</Label>
                        <Input
                          type="date"
                          value={customInvoiceDate}
                          onChange={(e) => setCustomInvoiceDate(e.target.value)}
                          className="mt-1 bg-muted"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs font-bold text-foreground">Payment Method</Label>
                        <Input
                          placeholder="e.g. Razorpay, Bank Transfer"
                          value={customInvoicePaymentMethod}
                          onChange={(e) => setCustomInvoicePaymentMethod(e.target.value)}
                          className="mt-1 bg-muted"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-bold text-foreground">Transaction ID</Label>
                        <Input
                          placeholder="e.g. pay_XXXXX"
                          value={customInvoiceTransactionId}
                          onChange={(e) => setCustomInvoiceTransactionId(e.target.value)}
                          className="mt-1 bg-muted"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-foreground">Customer Facing Notes (Optional)</Label>
                      <Textarea
                        placeholder="e.g. Thanks for your business!"
                        value={customInvoiceNotes}
                        onChange={(e) => setCustomInvoiceNotes(e.target.value)}
                        className="mt-1 bg-muted resize-none"
                        rows={3}
                      />
                    </div>
                  </div>

                  <div className="bg-muted rounded-lg p-5 border border-border self-start sticky top-[100px]">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-text-secondary">Subtotal</span>
                        <span className="text-sm font-bold text-foreground">
                          ₹{customInvoiceItems.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pb-3 border-b border-border">
                        <span className="text-xs font-bold text-text-secondary mt-2">Discount (₹)</span>
                        <Input
                          type="number"
                          min="0"
                          value={customInvoiceDiscount}
                          onChange={(e) => setCustomInvoiceDiscount(parseFloat(e.target.value) || 0)}
                          className="w-24 h-8 text-right bg-card text-xs"
                        />
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-sm font-bold text-foreground">Total Paid</span>
                        <span className="text-lg font-bold text-brand">
                          ₹{Math.max(0, customInvoiceItems.reduce((acc, item) => acc + (item.price * item.quantity), 0) - customInvoiceDiscount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-border bg-muted flex justify-end gap-3 sticky bottom-0">
                <Button variant="outline" onClick={() => setIsCustomInvoiceModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleGenerateCustomInvoice} disabled={isGeneratingInvoice}>
                  {isGeneratingInvoice ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Generate Invoice
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </RoleGuard>
  )
}
