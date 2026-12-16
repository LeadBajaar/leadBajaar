import api from './client';

export interface CopilotMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  action_card?: 'lead_created' | 'leads_found' | 'stats_fetched' | 'stage_updated' | 'booking_form' | 'booking_created' | 'error' | null;
  data?: any;
  tool_called?: string | null;
  timestamp?: string;
}

export interface CopilotChatResponse {
  status: string;
  reply: string;
  action_card?: 'lead_created' | 'leads_found' | 'stats_fetched' | 'stage_updated' | 'booking_form' | 'booking_created' | 'error' | null;
  data?: any;
  tool_called?: string | null;
}

export const copilotApi = {
  chat: async (message: string, history: { role: string; content: string }[] = []): Promise<CopilotChatResponse> => {
    const response = await api.post('/copilot/chat', { message, history });
    return response.data;
  },
  getSuggestions: async (): Promise<string[]> => {
    const response = await api.get('/copilot/suggestions');
    return response.data?.data || [];
  },
};
