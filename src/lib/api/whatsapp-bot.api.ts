import { api } from './client'

// Every call to the WhatsApp bot service goes through Laravel, which holds the
// service secret and checks that the session belongs to the caller's company.
// A "session" is the service's id for one connected number: "{userId}_{name}".

const at = (session: string) => `/whatsapp-bot/sessions/${encodeURIComponent(session)}`

type Id = string | number

export const whatsappBotApi = {
  status: () => api.get('/whatsapp-bot/status'),
  upload: (form: FormData) =>
    api.post('/whatsapp-bot/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }),

  qr: (session: string) => api.get(`${at(session)}/qr`),
  connect: (session: string) => api.post(`${at(session)}/connect`),
  logout: (session: string) => api.post(`${at(session)}/logout`),
  destroySession: (session: string) => api.delete(at(session)),

  sendMessage: (session: string, data: object) => api.post(`${at(session)}/messages`, data),
  conversations: (session: string) => api.get(`${at(session)}/conversations`),
  history: (session: string, phone: string) => api.get(`${at(session)}/history/${encodeURIComponent(phone)}`),
  deleteHistory: (session: string, phone: string) => api.delete(`${at(session)}/history/${encodeURIComponent(phone)}`),
  resetChatbot: (session: string, phone: string) => api.post(`${at(session)}/chatbot-reset`, { phone }),

  flows: (session: string) => api.get(`${at(session)}/flows`),
  createFlow: (session: string, data: object) => api.post(`${at(session)}/flows`, data),
  updateFlow: (session: string, id: Id, data: object) => api.put(`${at(session)}/flows/${id}`, data),
  toggleFlow: (session: string, id: Id, isActive: boolean) =>
    api.patch(`${at(session)}/flows/${id}/toggle`, { is_active: isActive }),
  deleteFlow: (session: string, id: Id) => api.delete(`${at(session)}/flows/${id}`),

  campaigns: (session: string) => api.get(`${at(session)}/campaigns`),
  createCampaign: (session: string, data: object) => api.post(`${at(session)}/campaigns`, data),
  updateCampaign: (session: string, id: Id, data: object) => api.put(`${at(session)}/campaigns/${id}`, data),
  deleteCampaign: (session: string, id: Id) => api.delete(`${at(session)}/campaigns/${id}`),
  stopCampaign: (session: string, id: Id) => api.post(`${at(session)}/campaigns/${id}/stop`),
  resumeCampaign: (session: string, id: Id, limit?: number) =>
    api.post(`${at(session)}/campaigns/${id}/resume`, { limit }),
  recipients: (session: string, id: Id) => api.get(`${at(session)}/campaigns/${id}/recipients`),

  groups: (session: string) => api.get(`${at(session)}/groups`),
  createGroup: (session: string, data: object) => api.post(`${at(session)}/groups`, data),
  deleteGroup: (session: string, id: Id) => api.delete(`${at(session)}/groups/${id}`),
  contacts: (session: string, groupId: Id) => api.get(`${at(session)}/groups/${groupId}/contacts`),
  importContacts: (session: string, groupId: Id, contacts: object[]) =>
    api.post(`${at(session)}/groups/${groupId}/contacts`, { contacts }),
  deleteContact: (session: string, groupId: Id, id: Id) =>
    api.delete(`${at(session)}/groups/${groupId}/contacts/${id}`),
}
