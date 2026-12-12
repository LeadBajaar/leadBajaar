import { BarChart3, Building2, CalendarDays, CircleHelp, Globe, Home, Layers, Megaphone, MessagesSquare, Settings, ShieldCheck, Users, Zap, type LucideIcon } from 'lucide-react'
import type { UserRole, UserType } from '@/contexts/UserContext'

/** Integration that must be connected before an item shows. */
export type Connection = 'lbForms' | 'whatsapp' | 'leadForms' | 'metaCapi' | 'webhooks' | 'email' | 'fbAuth' | 'evolution'

export interface NavLink {
  label: string
  href: string
  roles: UserRole[]
  types?: UserType[]
  feature?: string
  requires?: Connection
}
export interface NavGroup {
  label: string
  icon: LucideIcon
  /** 'lower' sits at the bottom of the sidebar. */
  area: 'main' | 'lower'
  links: NavLink[]
}

const ALL: UserRole[] = ['Super Admin', 'Admin', 'Manager', 'Agent']
const MANAGERS: UserRole[] = ['Super Admin', 'Admin', 'Manager']
const ADMINS: UserRole[] = ['Super Admin', 'Admin']
const SUPER: UserRole[] = ['Super Admin']
const TENANTS: UserType[] = ['agency', 'super_admin', 'individual']

/*
 * DESIGN.md menu. The role / type / feature / connection rules are copied from
 * components/sidebar/nav-config.ts and useSidebarState.ts.
 */
export const navGroups: NavGroup[] = [
  { label: 'Home', icon: Home, area: 'main', links: [{ label: 'Home', href: '/dashboard', roles: ALL, feature: 'dashboard' }] },
  { label: 'Conversations', icon: MessagesSquare, area: 'main', links: [
    { label: 'Live Chat', href: '/live-chat', roles: ALL, feature: 'live_chat' },
    { label: 'Evolution Inbox', href: '/evolution/inbox', roles: ALL, feature: 'live_chat', requires: 'evolution' },
  ] },
  { label: 'Leads', icon: Users, area: 'main', links: [{ label: 'Leads', href: '/leads', roles: ALL, feature: 'leads' }] },
  { label: 'Calendar', icon: CalendarDays, area: 'main', links: [{ label: 'Meetings', href: '/meetings', roles: ALL, feature: 'meetings' }] },
  { label: 'Marketing', icon: Megaphone, area: 'main', links: [
    { label: 'Campaigns', href: '/ads/campaigns', roles: ALL, types: TENANTS, requires: 'fbAuth' },
    { label: 'Performance', href: '/ads/performance', roles: ALL, types: TENANTS, requires: 'fbAuth' },
    { label: 'Email marketing', href: '/integrations/email-marketing', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'email' },
    { label: 'Pixels and CAPI', href: '/integrations/meta-capi', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'metaCapi' },
  ] },
  { label: 'Sites & Forms', icon: Globe, area: 'main', links: [
    { label: 'LB Forms', href: '/lb-forms', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'lbForms' },
    { label: 'Facebook Lead Forms', href: '/integrations/facebook-lead-forms', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'leadForms' },
  ] },
  { label: 'Automation', icon: Zap, area: 'main', links: [
    { label: 'Chatbot', href: '/chatbot', roles: MANAGERS, types: TENANTS, feature: 'chatbot' },
    { label: 'Evolution Chatbot', href: '/evolution/chatbot', roles: MANAGERS, types: TENANTS, feature: 'chatbot', requires: 'evolution' },
    { label: 'WhatsApp Bot', href: '/whatsapp-bot', roles: ADMINS, types: TENANTS, feature: 'whatsapp_bot' },
    { label: 'Rules', href: '/automations', roles: ADMINS, types: TENANTS, feature: 'automations' },
  ] },
  { label: 'Reports', icon: BarChart3, area: 'main', links: [{ label: 'Analytics', href: '/analytics', roles: MANAGERS, types: TENANTS, feature: 'analytics' }] },
  { label: 'Settings', icon: Settings, area: 'main', links: [
    { label: 'Team', href: '/team', roles: ADMINS, feature: 'team_management' },
    { label: 'Integrations', href: '/integrations', roles: ADMINS, types: TENANTS, feature: 'integrations' },
    { label: 'WhatsApp Cloud API', href: '/integrations/whatsapp', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'whatsapp' },
    { label: 'WhatsApp (Evolution)', href: '/integrations/evolution', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'evolution' },
    { label: 'Webhooks', href: '/integrations/webhooks', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'webhooks' },
    { label: 'Facebook Auth', href: '/integrations/facebook-auth', roles: MANAGERS, types: TENANTS, feature: 'integrations', requires: 'fbAuth' },
    { label: 'Plans', href: '/plans', roles: ALL },
    { label: 'Developer hub', href: '/developer', roles: ADMINS, feature: 'developer_tools' },
  ] },
  { label: 'Clients', icon: Building2, area: 'lower', links: [{ label: 'Clients', href: '/agency', roles: ADMINS, types: ['agency', 'super_admin'], feature: 'agency_management' }] },
  { label: 'Help and tutorials', icon: CircleHelp, area: 'lower', links: [{ label: 'Tutorials', href: '/tutorials', roles: ALL, feature: 'tutorials' }] },
  { label: 'Admin', icon: ShieldCheck, area: 'lower', links: [
    { label: 'Admin', href: '/admin', roles: SUPER, types: ['super_admin'], feature: 'system_admin' },
    { label: 'Chatbot templates', href: '/admin/chatbot-templates', roles: SUPER, types: ['super_admin'], feature: 'system_admin' },
    { label: 'Emails', href: '/admin/emails', roles: SUPER, types: ['super_admin'], feature: 'email_logs' },
    { label: 'Error logs', href: '/admin/errors', roles: SUPER, types: ['super_admin'], feature: 'error_logs' },
    { label: 'Finance', href: '/admin/finance/dashboard', roles: SUPER, types: ['super_admin'], feature: 'finance_module' },
    { label: 'Payments', href: '/admin/payments', roles: SUPER, types: ['super_admin'], feature: 'system_admin' },
  ] },
  { label: 'Design System', icon: Layers, area: 'lower', links: [{ label: 'Design System', href: '/design-system', roles: SUPER, types: ['super_admin'] }] },
]

/** Routes DESIGN.md does not list: left out of the menu until decided. */
export const unplacedRoutes = ['/evolution/settings', '/integrations/payperwa']

export interface NavViewer {
  role: UserRole
  type: UserType
  hasFeature: (feature: string) => boolean
  isConnected: (c: Connection) => boolean
}

export function visibleNav(viewer: NavViewer): NavGroup[] {
  const can = (l: NavLink) =>
    l.roles.includes(viewer.role) &&
    (!l.types || l.types.includes(viewer.type)) &&
    (!l.feature || viewer.hasFeature(l.feature)) &&
    (!l.requires || viewer.isConnected(l.requires))
  return navGroups.map((g) => ({ ...g, links: g.links.filter(can) })).filter((g) => g.links.length > 0)
}
