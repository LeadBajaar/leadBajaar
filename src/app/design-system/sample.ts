import type { LeadRow } from '@/components/ds'
import type { NavViewer } from '@/components/ds/shell/nav'

/* Made-up data for the preview only. Stage colours stand in for user-chosen ones. */
export const stages = {
  new: { label: 'New', color: '#2563eb' },
  qualified: { label: 'Qualified', color: '#d97706' },
  converted: { label: 'Converted', color: '#16a34a' },
}

export const rows: LeadRow[] = [
  { id: 1, name: 'Asha Example', company: 'Sample Clinic', stage: stages.qualified, value: '₹2,50,000', owner: 'Ravi Demo' },
  { id: 2, name: 'Imran Sample', company: 'Demo Traders', stage: stages.new, value: '₹1,20,000', owner: 'Meera Demo' },
  { id: 3, name: 'Neha Placeholder', company: 'Test Pharma', stage: stages.converted, value: '₹80,000', owner: 'Ravi Demo' },
]

const viewer = (role: NavViewer['role'], type: NavViewer['type']): NavViewer => ({
  role, type, hasFeature: () => true, isConnected: () => true,
})

export const viewers = {
  super: { label: 'Super Admin', nav: viewer('Super Admin', 'super_admin') },
  agency: { label: 'Agency admin', nav: viewer('Admin', 'agency') },
  agent: { label: 'Agent', nav: viewer('Agent', 'individual') },
}
export type ViewerKey = keyof typeof viewers
