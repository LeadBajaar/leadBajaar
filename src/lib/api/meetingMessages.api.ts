import api from './client'

export type MeetingEvent = 'booked' | 'rescheduled' | 'cancelled'

export interface MeetingMessage {
  email: boolean
  whatsapp: boolean
  subject: string
  body: string
  /** The WhatsApp text, sent through Evolution. */
  text: string
  template_id: string | number | null
  template_name: string | null
}

export interface MeetingMessages {
  whatsapp_provider: string
  events: Record<MeetingEvent, MeetingMessage>
}

/** What leads are told about a meeting without any workflow. Admins only. */
export const meetingMessagesApi = {
  get: async () => (await api.get<MeetingMessages>('/meeting-messages')).data,
  save: async (data: MeetingMessages) => (await api.patch<MeetingMessages>('/meeting-messages', data)).data,
}
