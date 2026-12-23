import {
  User, Mail, Phone, Building2, Tag, Globe,
  CheckCircle, Clock, Star, AlertCircle, Globe2,
  Facebook, Linkedin, MonitorSmartphone, MessageSquare, X,
  Flame, ThermometerSun, Snowflake, Thermometer, CalendarIcon, Map, Computer, IndianRupee, Wallet, UserCheck
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  stage: string;
  status: string;
  source: string;
  city?: string;
  profession?: string;
  notes?: string;
  deal_value?: number;
  paid_amount?: number;
  last_contact: string;
  created_at: string;
  updated_at: string;
  is_incomplete?: boolean;
  user_id?: number | null;
  agent?: {
    id: number;
    name: string;
    color?: string;
  } | null;
  new_note?: string;
  /** The newest note and how many there are, sent with the list. */
  latest_note?: { body: string; stage: string | null; created_at: string } | null;
  notes_count?: number;
  /** Submitted again after first being added; its created date is the latest submission. */
  is_repeat?: boolean;
  expected_close?: string | null;
}

export interface NewLead {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  stage: string;
  status: 'Hot' | 'Warm' | 'Cold';
  source?: string;
  city?: string;
  profession?: string;
  notes?: string;
}

export type TemperatureType = 'Hot' | 'Warm' | 'Cold';

export interface ColumnMapping {
  csvHeader: string;
  leadField: string;
}

export interface ImportError {
  row: number;
  field: string;
  value: string | number;
  reason: string;
}

export interface ImportStats {
  totalRows: number;
  successfulRows: number;
  skippedRows: number;
  errors: ImportError[];
  skippedColumns: string[];
}

export const columns = [
  { id: 'name', label: 'Name', icon: User },
  { id: 'agent', label: 'Assigned Agent', icon: UserCheck },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
  { id: 'profession', label: 'Profession', icon: Computer },
  { id: 'city', label: 'City', icon: Map },
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'stage', label: 'Stage', icon: Tag },
  { id: 'status', label: 'Temperature', icon: Thermometer },
  { id: 'source', label: 'Source', icon: Globe },
  { id: 'deal_value', label: 'Deal Value', icon: IndianRupee },
  { id: 'paid_amount', label: 'Paid Amount', icon: Wallet },
  { id: 'lastContact', label: 'Last Contact', icon: CalendarIcon },
  { id: 'created_at', label: 'Created At', icon: CalendarIcon },
  { id: 'notes', label: 'Notes', icon: MessageSquare },
  { id: 'actions', label: 'Actions' },
];

/** Columns offered in the leads table. Related fields are combined into one column; the rest live in the lead drawer. */
export const tableColumns = [
  { id: 'name', label: 'Lead', icon: User },
  { id: 'contact', label: 'Contact', icon: Phone },
  { id: 'notes', label: 'Notes', icon: MessageSquare },
  { id: 'stage', label: 'Stage', icon: Tag },
  { id: 'lastContact', label: 'Activity', icon: CalendarIcon },
];

export const temperatureConfig: Record<TemperatureType, { color: string; icon: LucideIcon }> = {
  'Hot': { color: 'bg-red-500 text-white font-extrabold border-none hover:bg-red-600', icon: Flame },
  'Warm': { color: 'bg-orange-500 text-white font-extrabold border-none hover:bg-orange-600', icon: ThermometerSun },
  'Cold': { color: 'bg-blue-500 text-white font-extrabold border-none hover:bg-blue-600', icon: Snowflake }
};

export const defaultStages = {
  'Lead': { color: 'bg-blue-500 text-white font-extrabold border-none hover:bg-blue-600', icon: User },
  'Appointment Booked': { color: 'bg-purple-500 text-white font-extrabold border-none hover:bg-purple-600', icon: CalendarIcon },
  'Qualified': { color: 'bg-emerald-500 text-white font-extrabold border-none hover:bg-emerald-600', icon: CheckCircle },
  'Disqualified': { color: 'bg-rose-500 text-white font-extrabold border-none hover:bg-rose-600', icon: AlertCircle },
  'Not Connected': { color: 'bg-slate-500 text-white font-extrabold border-none hover:bg-slate-600', icon: Phone },
  'Deal Closed': { color: 'bg-green-500 text-white font-extrabold border-none hover:bg-green-600', icon: CheckCircle },
  'Closed Won': { color: 'bg-emerald-600 text-white font-extrabold border-none hover:bg-emerald-700', icon: CheckCircle },
  'DNP': { color: 'bg-amber-500 text-white font-extrabold border-none hover:bg-amber-600', icon: AlertCircle },
  'Follow Up': { color: 'bg-cyan-500 text-white font-extrabold border-none hover:bg-cyan-600', icon: Clock },
  'Call Back': { color: 'bg-indigo-500 text-white font-extrabold border-none hover:bg-indigo-600', icon: Phone },
  'Consultation': { color: 'bg-violet-500 text-white font-extrabold border-none hover:bg-violet-600', icon: MessageSquare },
  'Not Interested': { color: 'bg-rose-500 text-white font-extrabold border-none hover:bg-rose-600', icon: X },
  'Broadcast Done': { color: 'bg-teal-500 text-white font-extrabold border-none hover:bg-teal-600', icon: Globe },
  'Wrong Number': { color: 'bg-red-500 text-white font-extrabold border-none hover:bg-red-600', icon: Phone },
  'Payment Received': { color: 'bg-emerald-500 text-white font-extrabold border-none hover:bg-emerald-600', icon: CheckCircle },
};

export const sourceConfig = {
  'Website': { color: 'bg-purple-500 text-white font-extrabold border-none', icon: Globe2 },
  'Facebook Ad': { color: 'bg-blue-600 text-white font-extrabold border-none', icon: Facebook },
  'LinkedIn': { color: 'bg-sky-600 text-white font-extrabold border-none', icon: Linkedin },
  'Referral': { color: 'bg-emerald-500 text-white font-extrabold border-none', icon: MessageSquare },
  'Google Ad': { color: 'bg-red-500 text-white font-extrabold border-none', icon: MonitorSmartphone }
};

export const iconMapping = {
  User, Mail, Phone, Building2, Tag, Globe, CalendarIcon, CheckCircle, Clock, Star, AlertCircle, Globe2, Facebook, Linkedin, MonitorSmartphone, MessageSquare
};

export interface TemplateComponent {
  type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS';
  text?: string;
  format?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  example?: {
    header_handle?: string[];
    header_text?: string[];
    body_text?: string[];
  };
  file?: File;
  buttons?: Array<{
    type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE';
    text: string;
    url?: string;
    phone_number?: string;
    code?: string;
  }>;
}

export interface MessageTemplate {
  id: number;
  template_id: string;
  name: string;
  provider?: 'whatsapp' | 'payperwa';
  category: string;
  language: string;
  status: string;
  components: TemplateComponent[];
}

export interface BroadcastResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface LeadFormErrors {
  name?: string;
  email?: string;
  phone?: string;
}
