import api from './client';
import type { LeadDealItem } from './lead-detail.api';

export type DealInput = Partial<Pick<LeadDealItem,
  'title' | 'value' | 'status' | 'expected_close' | 'proposal_url' | 'proposal_sent_at' | 'proposal_expires_at' | 'lost_reason'>>;

export const createDeal = async (leadId: number, data: DealInput): Promise<LeadDealItem> =>
  (await api.post<LeadDealItem>(`/leads/${leadId}/deals`, data)).data;

export const updateDeal = async (dealId: number, data: DealInput): Promise<LeadDealItem> =>
  (await api.patch<LeadDealItem>(`/deals/${dealId}`, data)).data;

export const deleteDeal = async (dealId: number): Promise<void> => {
  await api.delete(`/deals/${dealId}`);
};
