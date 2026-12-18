import api from './client';

export interface LeadNoteItem { id: number; body: string; stage?: string | null; author: string | null; created_at: string }
/** All notes of a lead, with the text kept in the lead itself before notes were listed one by one. */
export interface LeadNotesList { notes: LeadNoteItem[]; earlier: string | null }
export interface LeadTaskItem { id: number; title: string; due_date: string | null; completed_at: string | null }
export interface LeadTagItem { id: number; name: string }
export interface LeadActivityItem {
  id: number
  type: 'stage_change' | 'note' | 'task' | 'call' | 'whatsapp' | 'email' | 'deal'
  title: string
  description: string | null
  author: string | null
  created_at: string
}
export interface StageHistoryItem {
  id: number
  from: string | null
  to: string
  source: 'manual' | 'workflow' | 'booking' | 'import' | 'system'
  reason: string | null
  author: string | null
  created_at: string
}
export interface LeadDealItem {
  id: number
  title: string
  value: number | string
  status: 'open' | 'won' | 'lost'
  expected_close: string | null
  proposal_url: string | null
  proposal_sent_at: string | null
  proposal_expires_at: string | null
  lost_reason: string | null
  closed_at: string | null
  created_at: string
}
export interface LeadBookingItem {
  id: number
  start_time: string
  end_time: string
  status: string
  outcome: string | null
  meeting_link: string | null
  timezone: string | null
}
export interface LeadPaymentItem { id: number; amount: number | string; status: string; payment_method: string | null; payment_date: string }
export interface LeadDetail {
  score: number
  stage_history: StageHistoryItem[]
  deals: LeadDealItem[]
  bookings: LeadBookingItem[]
  payments: LeadPaymentItem[]
  notes: LeadNoteItem[]
  tasks: LeadTaskItem[]
  tags: LeadTagItem[]
  activities: LeadActivityItem[]
  integrations: ('whatsapp' | 'meta' | 'google')[]
}

const base = (id: number) => `/leads/${id}`

export const getLeadDetail = async (id: number): Promise<LeadDetail> => (await api.get<LeadDetail>(`${base(id)}/detail`)).data
export const addLeadNote = async (id: number, body: string): Promise<LeadNoteItem> => (await api.post(`${base(id)}/notes`, { body })).data
export const getLeadNotes = async (id: number): Promise<LeadNotesList> => (await api.get<LeadNotesList>(`${base(id)}/notes`)).data
export const deleteLeadNote = async (id: number, noteId: number) => { await api.delete(`${base(id)}/notes/${noteId}`) }
export const addLeadTask = async (id: number, title: string, due_date?: string | null): Promise<LeadTaskItem> =>
  (await api.post(`${base(id)}/tasks`, { title, due_date: due_date || null })).data
export const setLeadTaskDone = async (id: number, taskId: number, completed: boolean): Promise<LeadTaskItem> =>
  (await api.patch(`${base(id)}/tasks/${taskId}`, { completed })).data
export const deleteLeadTask = async (id: number, taskId: number) => { await api.delete(`${base(id)}/tasks/${taskId}`) }
export const addLeadTag = async (id: number, name: string): Promise<LeadTagItem> => (await api.post(`${base(id)}/tags`, { name })).data
export const deleteLeadTag = async (id: number, tagId: number) => { await api.delete(`${base(id)}/tags/${tagId}`) }
export const logLeadActivity = async (id: number, type: 'call' | 'whatsapp' | 'email') => { await api.post(`${base(id)}/activity`, { type }) }
export const setLeadExpectedClose = async (id: number, expected_close: string | null) =>
  (await api.patch(`${base(id)}/expected-close`, { expected_close })).data
