import api from './client';

export interface LeadNoteItem { id: number; body: string; author: string | null; created_at: string }
export interface LeadTaskItem { id: number; title: string; due_date: string | null; completed_at: string | null }
export interface LeadTagItem { id: number; name: string }
export interface LeadActivityItem {
  id: number
  type: 'stage_change' | 'note' | 'task' | 'call' | 'whatsapp' | 'email'
  title: string
  description: string | null
  author: string | null
  created_at: string
}
export interface LeadDetail {
  score: number
  notes: LeadNoteItem[]
  tasks: LeadTaskItem[]
  tags: LeadTagItem[]
  activities: LeadActivityItem[]
  integrations: ('whatsapp' | 'meta' | 'google')[]
}

const base = (id: number) => `/leads/${id}`

export const getLeadDetail = async (id: number): Promise<LeadDetail> => (await api.get<LeadDetail>(`${base(id)}/detail`)).data
export const addLeadNote = async (id: number, body: string): Promise<LeadNoteItem> => (await api.post(`${base(id)}/notes`, { body })).data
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
