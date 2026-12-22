import api from './client'

export interface CrmEventRow {
  id: number
  event_name: string
  stage: string | null
  status: 'sent' | 'failed'
  is_test: boolean
  lead_id: number | null
  error: string | null
  created_at: string
}

export interface CrmEventsOverview {
  connected: boolean
  dataset_id: string | null
  enabled: boolean
  test_mode: boolean
  test_event_code: string | null
  api_version: string
  first_stage_event: string
  /** Sent once per lead when a meeting is booked. */
  meeting_event: string
  mode: 'focused' | 'all'
  /** Only leads from these sources are reported. Empty: every source. */
  sources: string[]
  /** Only meetings booked on these calendars qualify a lead. Empty: every calendar. */
  event_types: number[]
  /** Everything a lead can come from, built from the company's setup, not from its leads. */
  available_sources: { value: string; label: string; group: string }[]
  available_calendars: { id: number; title: string }[]
  /** `event` is null when that stage sends nothing (lost stages). */
  stages: { stage: string; type: 'open' | 'won' | 'lost'; event: string | null }[]
  counts: { sent: number; failed: number }
  recent: CrmEventRow[]
}

export interface CrmTestResult {
  success: boolean
  error: string | null
  events_received: number
  fbtrace_id: string | null
  /** The event as sent: contact details are already hashed. */
  sent: Record<string, unknown>
}

function messageOf(error: any, fallback: string): Error {
  const data = error?.response?.data
  const first = data?.errors ? (Object.values(data.errors)[0] as string[] | undefined)?.[0] : undefined
  return new Error(first || data?.message || data?.error || fallback)
}

export const metaCrmApi = {
  overview: async (): Promise<CrmEventsOverview> => {
    try {
      return (await api.get('/meta/crm-events')).data
    } catch (e) {
      throw messageOf(e, 'Could not load the Conversions API setup')
    }
  },

  settings: async (data: { enabled?: boolean; test_mode?: boolean; mode?: 'focused' | 'all'; sources?: string[]; event_types?: number[]; test_event_code?: string }): Promise<CrmEventsOverview> => {
    try {
      return (await api.post('/meta/crm-events/settings', data)).data
    } catch (e) {
      throw messageOf(e, 'Could not save')
    }
  },

  test: async (data: { test_event_code?: string; event_name?: string }): Promise<CrmTestResult> => {
    try {
      return (await api.post('/meta/crm-events/test', data)).data
    } catch (e) {
      throw messageOf(e, 'The test event could not be sent')
    }
  },
}
