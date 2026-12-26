import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { integrationApi, evolutionApi, googleIntegrationApi } from '@/lib/api'
import { useUser } from '@/contexts/UserContext'
import { NavItemDef } from './types'

import { mainNav, sidebarSections } from './nav-config'

export { mainNav, sidebarSections }

export function useSidebarState(setMobileOpen?: (open: boolean) => void) {
  const pathname = usePathname()
  const { user, hasRole, hasType, hasPlan, hasFeature } = useUser()
  const [isAdminImpersonating, setIsAdminImpersonating] = useState(false)
  const [lbFormsEnabled, setLbFormsEnabled] = useState(false)
  const [whatsappEnabled, setWhatsappEnabled] = useState(false)
  const [leadFormsEnabled, setLeadFormsEnabled] = useState(false)
  const [metaCapiEnabled, setMetaCapiEnabled] = useState(false)
  const [webhooksEnabled, setWebhooksEnabled] = useState(false)
  const [emailEnabled, setEmailEnabled] = useState(false)
  const [fbAuthEnabled, setFbAuthEnabled] = useState(false)
  const [evolutionEnabled, setEvolutionEnabled] = useState(false)
  const [googleFeatures, setGoogleFeatures] = useState({ sheets: false, calendar: false, contacts: false })

  useEffect(() => {
    setIsAdminImpersonating(!!localStorage.getItem('admin_token'))
    
    const checkIntegrations = async () => {
      try {
        const integrations = await integrationApi.getConnectedIntegrations()
        
        setLbFormsEnabled(integrations.some((i: any) => i.type === 'lb_forms' && i.is_active))
        setWhatsappEnabled(integrations.some((i: any) => i.type === 'whatsapp' && i.is_active))
        setLeadFormsEnabled(integrations.some((i: any) => i.type === 'leadform' && i.is_active))
        setMetaCapiEnabled(integrations.some((i: any) => i.type === 'facebook_conversion_api' && i.is_active))
        setWebhooksEnabled(integrations.some((i: any) => i.type === 'webhook' && i.is_active))
        setEmailEnabled(integrations.some((i: any) => i.type === 'email' && i.is_active))
        let isFbConnected = integrations.some(
          (i: any) => ['facebook_auth', 'meta_oauth', 'facebook_oauth'].includes(i.type) && (i.is_active === true || i.is_active === 1 || i.is_active === '1')
        )
        if (!isFbConnected) {
          try {
            const metaStatus = await integrationApi.getMetaStatus()
            if (metaStatus && (metaStatus.connected || metaStatus.status === 'connected' || metaStatus.status === 'active')) {
              isFbConnected = true
            }
          } catch {
            // ignore
          }
        }
        setFbAuthEnabled(isFbConnected)

        
        let isEvolutionEnabled = integrations.some((i: any) => i.type === 'evolution' && i.is_active)
        try {
          const accounts = await evolutionApi.getAccounts()
          if (accounts?.data?.some((a: any) => a.status === 'connected' || a.status === 'open')) {
            isEvolutionEnabled = true
          }
        } catch (e) {
          // ignore
        }
        setEvolutionEnabled(isEvolutionEnabled)
      } catch (e) {
        // ignore
      }

      // Google Sheets, Calendar and Contacts show once that feature has been connected.
      try {
        const google = await googleIntegrationApi.getStatus()
        setGoogleFeatures({ sheets: !!google?.sheets, calendar: !!google?.calendar, contacts: !!google?.contacts })
      } catch {
        setGoogleFeatures({ sheets: false, calendar: false, contacts: false })
      }
    }
    
    checkIntegrations()
    window.addEventListener('integrationsUpdated', checkIntegrations)
    window.addEventListener('storage', checkIntegrations)
    return () => {
      window.removeEventListener('integrationsUpdated', checkIntegrations)
      window.removeEventListener('storage', checkIntegrations)
    }
  }, [])

  const [pendingHref, setPendingHref] = useState<string | null>(null)

  useEffect(() => {
    setMobileOpen?.(false)
    setPendingHref(null)
  }, [pathname, setMobileOpen])

  const handleLinkClick = (href: string) => {
    if (pathname !== href && !pathname.startsWith(`${href}/`)) {
      setPendingHref(href)
    }
  }

  const canSee = (item: NavItemDef) => {
    if (item.name === 'LB Forms' && !lbFormsEnabled) return false
    if (item.name === 'WhatsApp Cloud API' && !whatsappEnabled) return false
    if (item.name === 'Facebook Lead Forms' && !leadFormsEnabled) return false
    if (item.name === 'Meta Conversion API' && !metaCapiEnabled) return false
    if (item.name === 'Webhooks' && !webhooksEnabled) return false
    if (item.name === 'Email Marketing' && !emailEnabled) return false
    if (item.name === 'Facebook Auth' && !fbAuthEnabled) return false
    if (item.name === 'Google Sheets' && !googleFeatures.sheets) return false
    if (item.name === 'Google Calendar' && !googleFeatures.calendar) return false
    if (item.name === 'Google Contacts' && !googleFeatures.contacts) return false
    if ((item.name === 'Campaigns' || item.name === 'Performance') && !fbAuthEnabled) return false
    
    // Filter evolution features based on enabled status
    if ((item.href.startsWith('/evolution/inbox') || item.href.startsWith('/evolution/chatbot')) && !evolutionEnabled) {
      return false
    }
    if (item.name === 'WhatsApp (Evolution)' && !evolutionEnabled) return false
    
    const roleMatch = hasRole(item.roles)
    const typeMatch = !item.types || hasType(item.types)
    
    let featureMatch = !item.feature || hasFeature(item.feature)
    if (evolutionEnabled && (item.href.startsWith('/evolution/inbox') || item.href.startsWith('/evolution/chatbot'))) {
      featureMatch = true
    }
    
    const planMatch = !item.plans || hasPlan(item.plans) || hasType(['agency', 'super_admin'])
    return roleMatch && typeMatch && featureMatch && planMatch
  }

  const visibleMain = mainNav.filter(canSee)
  const visibleSections = sidebarSections
    .map(s => ({ ...s, items: s.items.filter(canSee) }))
    .filter(s => s.items.length > 0)

  return {
    pathname,
    user,
    isAdminImpersonating,
    pendingHref,
    handleLinkClick,
    visibleMain,
    visibleSections
  }
}
