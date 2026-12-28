import { BookOpen, Blocks, CalendarDays, Contact, Sheet, Bot, BotMessageSquare, Bug, Building2, CalendarCheck, CirclePlay, ClipboardList, Cloud, CreditCard, Facebook, FileInput, Gauge, Inbox, Landmark, LayoutDashboard, LayoutTemplate, LineChart, Mail, MailCheck, Megaphone, MessageCircle, MessagesSquare, Share2, ShieldCheck, Terminal, Users, UsersRound, Webhook, Workflow, Zap } from 'lucide-react'
import type { NavItemDef, NavSection } from './types'
import { metaExtrasEnabled } from '@/lib/metaReview'

/** Pinned, ungrouped entries at the top of the sidebar. */
export const mainNav: NavItemDef[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'dashboard' },
]

/**
 * Collapsible sidebar groups. `defaultOpen: false` groups start collapsed
 * (they still auto-open when they contain the current page).
 */
export const sidebarSections: NavSection[] = [
  {
    id: 'sales',
    label: 'Sales',
    items: [
      { name: 'Leads', href: '/leads', icon: Users, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'leads' },
      { name: 'Meetings', href: '/meetings', icon: CalendarCheck, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'meetings' },
      { name: 'Clients', href: '/agency', icon: Building2, roles: ['Super Admin', 'Admin'], types: ['agency', 'super_admin'], feature: 'agency_management' },
    ],
  },
  {
    id: 'inbox',
    label: 'Inbox',
    items: [
      { name: 'Live Chat', href: '/live-chat', icon: MessagesSquare, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'live_chat' },
      { name: 'Evolution Inbox', href: '/evolution/inbox', icon: Inbox, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'live_chat' },
    ],
  },
  {
    id: 'automation',
    label: 'Automation',
    items: [
      { name: 'Chatbot', href: '/chatbot', icon: Bot, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'chatbot' },
      { name: 'Evolution Chatbot', href: '/evolution/chatbot', icon: BotMessageSquare, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'chatbot' },
      { name: 'Automations', href: '/automations', icon: Workflow, roles: ['Super Admin', 'Admin'], types: ['agency', 'super_admin', 'individual'], feature: 'automations' },
    ],
  },
  {
    id: 'insights',
    label: 'Insights & Ads',
    items: [
      { name: 'Analytics', href: '/analytics', icon: LineChart, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'analytics' },
      { name: 'Campaigns', href: '/ads/campaigns', icon: Megaphone, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], types: ['agency', 'super_admin', 'individual'] },
      { name: 'Performance', href: '/ads/performance', icon: Gauge, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], types: ['agency', 'super_admin', 'individual'] },
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations',
    defaultOpen: false,
    items: [
      { name: 'Integrations', href: '/integrations', icon: Blocks, roles: ['Super Admin', 'Admin'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations', exact: true },
      { name: 'LB Forms', href: '/lb-forms', icon: ClipboardList, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'WhatsApp Cloud API', href: '/integrations/whatsapp', icon: Cloud, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'WhatsApp (Evolution)', href: '/integrations/evolution', icon: MessageCircle, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Facebook Lead Forms', href: '/integrations/facebook-lead-forms', icon: FileInput, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      ...(metaExtrasEnabled ? [{ name: 'Meta Conversion API', href: '/integrations/meta-capi', icon: Share2, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' } as NavItemDef] : []),
      { name: 'Webhooks', href: '/integrations/webhooks', icon: Webhook, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Email Marketing', href: '/integrations/email-marketing', icon: Mail, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Google Sheets', href: '/integrations/google-sheets', icon: Sheet, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Google Calendar', href: '/integrations/google-calendar', icon: CalendarDays, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Google Contacts', href: '/integrations/google-contacts', icon: Contact, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
      { name: 'Facebook Auth', href: '/integrations/facebook-auth', icon: Facebook, roles: ['Super Admin', 'Admin', 'Manager'], types: ['agency', 'super_admin', 'individual'], feature: 'integrations' },
    ],
  },
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { name: 'Team', href: '/team', icon: UsersRound, roles: ['Super Admin', 'Admin'], feature: 'team_management' },
      { name: 'Tutorials', href: '/tutorials', icon: CirclePlay, roles: ['Super Admin', 'Admin', 'Manager', 'Agent'], feature: 'tutorials' },
      { name: 'Dev Hub', href: '/developer', icon: Terminal, roles: ['Super Admin', 'Admin'], feature: 'developer_tools' },
    ],
  },
  {
    id: 'platform',
    label: 'Platform Control',
    defaultOpen: false,
    items: [
      { name: 'Admin', href: '/admin', icon: ShieldCheck, roles: ['Super Admin'], types: ['super_admin'], feature: 'system_admin', exact: true },
      { name: 'Chatbot Templates', href: '/admin/chatbot-templates', icon: LayoutTemplate, roles: ['Super Admin'], types: ['super_admin'], feature: 'system_admin' },
      { name: 'Docs', href: '/admin/docs', icon: BookOpen, roles: ['Super Admin'], types: ['super_admin'], feature: 'system_admin' },
      { name: 'Emails', href: '/admin/emails', icon: MailCheck, roles: ['Super Admin'], types: ['super_admin'], feature: 'email_logs' },
      { name: 'Error Logs', href: '/admin/errors', icon: Bug, roles: ['Super Admin'], types: ['super_admin'], feature: 'error_logs' },
      { name: 'Finance', href: '/admin/finance/dashboard', icon: Landmark, roles: ['Super Admin'], types: ['super_admin'], feature: 'finance_module' },
      { name: 'Payments', href: '/admin/payments', icon: CreditCard, roles: ['Super Admin'], types: ['super_admin'], feature: 'system_admin' },
    ],
  },
]
