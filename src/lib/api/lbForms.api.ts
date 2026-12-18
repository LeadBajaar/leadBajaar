import api from './client'
import { API_BASE_URL } from '../config'

/** Questions people answer. */
export type InputType = 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'date' | 'checkbox' | 'radio' | 'select'
/** Text and layout they only read. The words live in `label`. */
export type ContentType = 'heading' | 'subheading' | 'paragraph' | 'divider'
export type FieldType = InputType | ContentType
/** Which detail of a lead an answer fills in. */
export type LeadField = 'name' | 'phone' | 'email' | 'company'

export interface FormField {
  id: string
  type: FieldType
  label: string
  required?: boolean
  options?: string[]
  placeholder?: string
  help_text?: string
  align?: 'left' | 'center'
  maps_to?: LeadField | null
}

export const CONTENT_TYPES: ContentType[] = ['heading', 'subheading', 'paragraph', 'divider']
export const isContent = (field: { type: FieldType }): boolean => (CONTENT_TYPES as string[]).includes(field.type)

export interface LBForm {
  id: number
  title: string
  description: string | null
  slug: string
  fields: FormField[]
  active: boolean
  auto_create_lead: boolean
  redirect_url: string | null
  theme_color: string | null
  submit_text: string | null
  success_message: string | null
  submissions_count?: number
  created_at: string
}

/** What the form editor saves. */
export type LBFormInput = Partial<Pick<LBForm, 'title' | 'description' | 'fields' | 'active' | 'auto_create_lead' | 'redirect_url' | 'theme_color' | 'submit_text' | 'success_message'>>

export interface LBFormSubmission {
  id: number
  data: Record<string, any>
  /** The questions as worded when this was answered, by field id. Older answers have none. */
  labels: Record<string, string> | null
  lead_id: number | null
  ip_address: string | null
  created_at: string
}

export interface PublicForm {
  id: number
  title: string
  description: string | null
  fields: FormField[]
  theme_color: string | null
  redirect_url: string | null
  submit_text: string | null
  success_message: string | null
}

export const lbFormsApi = {
  list: async () => (await api.get<LBForm[]>('/lb-forms')).data,
  get: async (id: number | string) => (await api.get<LBForm>(`/lb-forms/${id}`)).data,
  create: async (data: LBFormInput) => (await api.post<LBForm>('/lb-forms', data)).data,
  update: async (id: number | string, data: LBFormInput) => (await api.put<LBForm>(`/lb-forms/${id}`, data)).data,
  remove: async (id: number | string) => (await api.delete(`/lb-forms/${id}`)).data,
  duplicate: async (id: number | string) => (await api.post<LBForm>(`/lb-forms/${id}/duplicate`)).data,
  submissions: async (id: number | string) => (await api.get<LBFormSubmission[]>(`/lb-forms/${id}/submissions`)).data,
}

/** What a visitor's browser calls: no login, so no shared client with its token and its sign-out on 401. */
export const publicFormsApi = {
  async get(slug: string): Promise<PublicForm> {
    const res = await fetch(`${API_BASE_URL}/lb-forms/${encodeURIComponent(slug)}/public`, { headers: { Accept: 'application/json' } })
    if (res.status === 404) throw new Error('This form is not available. It may have been switched off.')
    if (!res.ok) throw new Error('The form could not be loaded. Please try again.')
    return res.json()
  },

  async submit(slug: string, answers: Record<string, any>): Promise<{ redirect_url: string | null; success_message: string | null }> {
    const res = await fetch(`${API_BASE_URL}/lb-forms/${encodeURIComponent(slug)}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(answers),
    })
    const body = await res.json().catch(() => ({}))
    if (res.status === 422) throw Object.assign(new Error(body.message || 'Please check your answers.'), { fieldErrors: (body.errors || {}) as Record<string, string> })
    if (res.status === 429) throw new Error('Too many attempts. Please wait a minute and try again.')
    if (!res.ok) throw new Error('Your answers could not be sent. Please try again.')
    return body
  },
}
