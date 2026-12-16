import api from './client';

export interface PipelineStageRow {
  name: string
  type: 'open' | 'won' | 'lost'
  color: string | null
  entered: number
  current: number
  conversion_from_previous: number | null
}

export interface PipelineAnalytics {
  days: number
  summary: {
    leads_created: number
    won: number
    lost: number
    win_rate: number
    lead_to_won_rate: number
    revenue: number
    avg_days_to_close: number | null
    open_pipeline_value: number
  }
  funnel: PipelineStageRow[]
  lost_reasons: { reason: string; count: number; value: number }[]
  by_owner: { user_id: number; name: string; leads: number; won: number; win_rate: number }[]
  by_source: { source: string; leads: number; won: number; win_rate: number }[]
  followups: { overdue: number; due_today: number; open: number }
  appointments: { total: number; completed: number; no_show: number }
}

export const getPipelineAnalytics = async (days = 30): Promise<PipelineAnalytics> =>
  (await api.get<PipelineAnalytics>('/analytics/pipeline', { params: { days } })).data;
