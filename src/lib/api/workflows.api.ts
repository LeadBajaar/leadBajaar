import api from './client'

export type TriggerType = 'lead_created' | 'stage_changed' | 'appointment_status' | 'no_reply' | 'manual'
  | 'facebook_lead' | 'website_form' | 'webhook_received' | 'whatsapp_message'
  | 'email_opened' | 'email_clicked' | 'email_unsubscribed' | 'contact_logged' | 'payment_received' | 'schedule'
export type StepType = 'send_whatsapp' | 'send_email' | 'change_stage' | 'wait'
  | 'assign_lead' | 'notify_team' | 'create_task' | 'update_tag' | 'call_webhook' | 'add_note' | 'update_field' | 'if_else'
export type Config = Record<string, any>

/** On an if_else, `else` is where the run goes when the lead does not match. */
export interface WorkflowNode { id: string; type: StepType; config: Config; next: string | null; else?: string | null }

export interface Trigger { type: TriggerType; name?: string; config: Config }

export interface WorkflowDefinition {
  /** Any one of them starts the workflow. */
  triggers: Trigger[]
  /** Drafts saved before there could be several. */
  trigger?: Trigger
  start: string | null
  nodes: WorkflowNode[]
  /** A WhatsApp reply from the lead ends their run. */
  stop_on_reply?: boolean
  /** Moving the lead to another stage ends their run. */
  stop_on_stage_change?: boolean
  /** The stops above also reach leads already waiting, who started before they were turned on. */
  stops_apply_to_queued?: boolean
}

export interface Workflow {
  id: number
  name: string
  status: 'draft' | 'published' | 'off'
  trigger_type: TriggerType | null
  draft_definition: WorkflowDefinition | null
  published_version?: { definition: WorkflowDefinition } | null
  runs_count?: number
  active_runs_count?: number
  updated_at: string
}

export interface WorkflowRun {
  id: number
  status: 'waiting' | 'running' | 'completed' | 'failed' | 'cancelled'
  wake_at: string | null
  /** The step the run does next, once it wakes. */
  current_node_id?: string | null
  created_at: string
  context: { test?: boolean } | null
  /** How many steps did nothing; the run's logs say why. */
  skipped_count?: number
  lead: { id: number; name: string; phone: string | null } | null
  /** Only when one run is fetched: the workflow as this run started it. */
  version?: { definition: WorkflowDefinition }
  logs?: { id: number; node_id: string; type: StepType; status: 'ok' | 'skipped' | 'failed'; message: string; created_at: string }[]
}

export interface WorkflowLog {
  id: number
  type: StepType
  status: 'ok' | 'skipped' | 'failed'
  message: string
  created_at: string
  run: { lead: { id: number; name: string } | null } | null
}

type Choices = { value: string; label: string }[]

interface Page<T> { data: T[]; current_page: number; last_page: number }

export const workflowsApi = {
  /** The forms and webhooks a trigger can be narrowed to. */
  options: async () => (await api.get<{ channels: Partial<Record<string, 'connected' | 'partly' | 'none'>>; sources: Choices; facebook_forms: Choices; website_forms: Choices; webhooks: Choices; team: Choices }>('/workflows/options')).data,
  list: async () => (await api.get<Workflow[]>('/workflows')).data,
  get: async (id: number) => (await api.get<Workflow>(`/workflows/${id}`)).data,
  create: async (name: string, definition?: WorkflowDefinition) => (await api.post<Workflow>('/workflows', { name, definition })).data,
  save: async (id: number, data: { name?: string; definition?: WorkflowDefinition }) => (await api.put<Workflow>(`/workflows/${id}`, data)).data,
  remove: async (id: number) => { await api.delete(`/workflows/${id}`) },
  publish: async (id: number) => (await api.post<Workflow>(`/workflows/${id}/publish`)).data,
  turnOff: async (id: number) => (await api.post<Workflow>(`/workflows/${id}/off`)).data,
  enroll: async (id: number, leadIds: number[]) => (await api.post<{ added: number }>(`/workflows/${id}/enroll`, { lead_ids: leadIds })).data,
  test: async (id: number, leadId: number) => (await api.post<{ run_id: number }>(`/workflows/${id}/test`, { lead_id: leadId })).data,
  runs: async (id: number, page = 1) => (await api.get<Page<WorkflowRun>>(`/workflows/${id}/runs`, { params: { page } })).data,
  logs: async (id: number, page = 1) => (await api.get<Page<WorkflowLog>>(`/workflows/${id}/logs`, { params: { page } })).data,
  run: async (id: number, runId: number) => (await api.get<WorkflowRun>(`/workflows/${id}/runs/${runId}`)).data,
}
