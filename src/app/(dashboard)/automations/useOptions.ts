import { useEffect, useState } from 'react'
import api, { getStages, integrationApi } from '@/lib/api'
import { workflowsApi } from '@/lib/api/workflows.api'
import type { Options } from './workflows'

const EMPTY: Options = { stages: [], sources: [], channels: {}, emailTemplates: [], eventTypes: [], cloudTemplates: [], payperwaTemplates: [], facebookForms: [], websiteForms: [], webhooks: [], team: [] }

/** Choices for the step forms. A missing integration just leaves its list empty. */
export function useOptions() {
  const [options, setOptions] = useState<Options>(EMPTY)

  useEffect(() => {
    const load = async (key: keyof Options, get: () => Promise<any>) => {
      try {
        const value = await get()
        setOptions((o) => ({ ...o, [key]: value }))
      } catch {
        // Not connected or not allowed: the form says there is nothing to choose.
      }
    }
    const toOption = (t: any) => ({ value: String(t.id), label: t.name ?? t.title })

    workflowsApi.options()
      .then((r) => setOptions((o) => ({ ...o, sources: r.sources, channels: r.channels, facebookForms: r.facebook_forms, websiteForms: r.website_forms, webhooks: r.webhooks, team: r.team })))
      .catch(() => {})
    load('stages', async () => (await getStages()).map((s: any) => s.name))
    load('emailTemplates', async () => (await api.get('/email/templates')).data.map(toOption))
    load('eventTypes', async () => (await api.get('/event-types')).data.data.map(toOption))
    load('cloudTemplates', async () => ((await integrationApi.getWhatsAppAccounts()).accounts ?? []).flatMap((a: any) => a.templates ?? []).map(toOption))
    load('payperwaTemplates', async () => ((await integrationApi.getPayperwaAccounts()).accounts?.[0]?.templates ?? []).map(toOption))
  }, [])

  return options
}
