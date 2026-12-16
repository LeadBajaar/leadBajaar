import api from './client';

export const evolutionApi = {
  getAccounts: async (): Promise<any> => {
    const response = await api.get('/evolution/accounts');
    return response.data;
  },
  createAccount: async (phoneNumber: string, settings?: { save_chats: boolean }): Promise<any> => {
    const response = await api.post('/evolution/accounts', { phone_number: phoneNumber, ...settings });
    return response.data;
  },
  updateAccount: async (instanceName: string, settings: { save_chats: boolean }): Promise<any> => {
    const response = await api.patch(`/evolution/accounts/${instanceName}`, settings);
    return response.data;
  },
  connectInstance: async (instanceName: string): Promise<any> => {
    const response = await api.post(`/evolution/accounts/${instanceName}/connect`);
    return response.data;
  },
  getQrCode: async (instanceName: string): Promise<any> => {
    const response = await api.get(`/evolution/accounts/${instanceName}/qrcode`);
    return response.data;
  },
  getStatus: async (instanceName: string): Promise<any> => {
    const response = await api.get(`/evolution/accounts/${instanceName}/status`);
    return response.data;
  },
  disconnectInstance: async (instanceName: string): Promise<any> => {
    const response = await api.post(`/evolution/accounts/${instanceName}/disconnect`);
    return response.data;
  },
  deleteAccount: async (instanceName: string): Promise<any> => {
    const response = await api.delete(`/evolution/accounts/${instanceName}`);
    return response.data;
  },
  getConversations: async (page: number = 1, search: string = ''): Promise<any> => {
    const response = await api.get('/evolution/inbox/conversations', {
      params: { page, search }
    });
    return response.data;
  },
  getMessages: async (conversationId: number | string, page: number = 1): Promise<any> => {
    const response = await api.get(`/evolution/inbox/conversations/${conversationId}/messages`, {
      params: { page, limit: 25 }
    });
    return response.data;
  },
  sendMessage: async (conversationId: number | string, message?: string, file?: File | null): Promise<any> => {
    let payload: any;
    let headers: any = {};
    if (file) {
      const fd = new FormData();
      fd.append('conversation_id', conversationId.toString());
      if (message) fd.append('message', message);
      fd.append('file', file);
      payload = fd;
      headers['Content-Type'] = 'multipart/form-data';
    } else {
      payload = {
        conversation_id: conversationId,
        message: message || '',
      };
    }
    const response = await api.post('/evolution/inbox/messages/send', payload, { headers });
    return response.data;
  },
  deleteConversation: async (conversationId: number | string): Promise<any> => {
    const response = await api.delete(`/evolution/inbox/conversations/${conversationId}`);
    return response.data;
  },
  clearSession: async (conversationId: number | string): Promise<any> => {
    const response = await api.post('/evolution/inbox/session/clear', {
      conversation_id: conversationId,
    });
    return response.data;
  },
  toggleBot: async (conversationId: number | string, isBotActive?: boolean): Promise<any> => {
    const payload = isBotActive !== undefined ? { is_bot_active: isBotActive } : {};
    const response = await api.post(`/evolution/inbox/conversations/${conversationId}/toggle-bot`, payload);
    return response.data;
  },
  // AI Chatbot Settings
  getAiSettings: async (): Promise<any> => {
    const response = await api.get('/evolution/ai/settings');
    return response.data;
  },
  updateAiSettings: async (settings: {
    enabled: boolean;
    provider?: string;
    model?: string;
    language?: string;
    max_tokens?: number;
    system_prompt?: string;
    mode?: 'auto' | 'draft';
    exclude_groups?: boolean;
    excluded_chats?: string[];
    max_replies_per_day?: number;
    business_hours?: { enabled: boolean; timezone?: string; start?: string; end?: string; days?: number[] };
    after_hours_message?: string | null;
  }): Promise<any> => {
    const response = await api.post('/evolution/ai/settings', settings);
    return response.data;
  },
  // AI Knowledge Base
  getKnowledgeBase: async (): Promise<any> => {
    const response = await api.get('/evolution/ai/knowledge-base');
    return response.data;
  },
  createKnowledgeBaseEntry: async (entry: { title: string; content: string; source_type?: string }): Promise<any> => {
    const response = await api.post('/evolution/ai/knowledge-base', entry);
    return response.data;
  },
  updateKnowledgeBaseEntry: async (id: number, entry: Partial<{ title: string; content: string; is_active: boolean }>): Promise<any> => {
    const response = await api.put(`/evolution/ai/knowledge-base/${id}`, entry);
    return response.data;
  },
  deleteKnowledgeBaseEntry: async (id: number): Promise<any> => {
    const response = await api.delete(`/evolution/ai/knowledge-base/${id}`);
    return response.data;
  },
  // Replies the AI wrote in draft mode, waiting for a person
  getAiDrafts: async (conversationId?: number | string): Promise<{ id: number; evolution_conversation_id: number; reply: string; created_at: string }[]> => {
    const response = await api.get('/evolution/ai/drafts', { params: conversationId ? { conversation_id: conversationId } : {} });
    return response.data?.data ?? [];
  },
  approveAiDraft: async (id: number, reply: string): Promise<any> => {
    const response = await api.post(`/evolution/ai/drafts/${id}/approve`, { reply });
    return response.data;
  },
  dismissAiDraft: async (id: number): Promise<any> => {
    const response = await api.delete(`/evolution/ai/drafts/${id}`);
    return response.data;
  },
  // AI Audit Logs
  getAiLogs: async (page: number = 1): Promise<any> => {
    const response = await api.get('/evolution/ai/logs', { params: { page } });
    return response.data;
  }
};

