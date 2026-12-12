/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  BarChart3, 
  Calendar, 
  ArrowUpRight, 
  Phone, 
  Mail, 
  Building2, 
  CheckCircle2, 
  Tag 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface CopilotActionCardProps {
  type: 'lead_created' | 'leads_found' | 'stats_fetched' | 'stage_updated' | 'booking_created' | string;
  data: any;
  onActionClick?: () => void;
}

export function CopilotActionCard({ type, data, onActionClick }: CopilotActionCardProps) {
  const router = useRouter();

  if (!data) return null;

  const navigateToLeads = (search?: string) => {
    if (onActionClick) onActionClick();
    if (search) {
      router.push(`/leads?search=${encodeURIComponent(search)}`);
    } else {
      router.push('/leads');
    }
  };

  const navigateToMeetings = () => {
    if (onActionClick) onActionClick();
    router.push('/meetings/bookings');
  };

  // Lead Created Card
  if (type === 'lead_created') {
    return (
      <div className="mt-2.5 p-3 rounded-xl border border-success-border bg-success-bg text-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-semibold text-success">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <span>{data.is_existing ? 'Lead Updated' : 'Lead Created Successfully'}</span>
          </div>
          {data.stage && (
            <Badge variant="outline" className="bg-success-bg text-success border-success-border text-[10px] px-2 py-0 font-medium">
              {data.stage}
            </Badge>
          )}
        </div>

        <div className="space-y-1 text-foreground bg-card p-2.5 rounded-lg border border-border">
          <p className="font-bold text-sm text-foreground">{data.name}</p>
          {data.phone && (
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Phone className="w-3 h-3 text-[var(--crm-primary)]" />
              <span>+{data.phone}</span>
            </div>
          )}
          {data.email && (
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Mail className="w-3 h-3 text-text-tertiary" />
              <span>{data.email}</span>
            </div>
          )}
          {data.company && (
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Building2 className="w-3 h-3 text-text-tertiary" />
              <span>{data.company}</span>
            </div>
          )}
        </div>

        <div className="pt-0.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigateToLeads(data.name || data.phone)}
            className="h-7 text-xs bg-card border-border text-foreground hover:text-[var(--crm-primary)] hover:border-[var(--crm-primary)]/50 w-full font-medium"
          >
            <ArrowUpRight className="w-3.5 h-3.5 mr-1 text-[var(--crm-primary)]" />
            View in LeadBajaar CRM
          </Button>
        </div>
      </div>
    );
  }

  // Leads Found Search Results
  if (type === 'leads_found') {
    const list = Array.isArray(data) ? data : [];
    return (
      <div className="mt-2.5 p-3 rounded-xl border border-border bg-muted text-xs space-y-2">
        <div className="flex items-center justify-between font-semibold text-foreground">
          <div className="flex items-center gap-1.5">
            <Search className="w-4 h-4 text-[var(--crm-primary)]" />
            <span>Matching Leads ({list.length})</span>
          </div>
          <span className="text-[10px] text-text-tertiary font-normal">Click to open</span>
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {list.map((lead: any) => (
            <div
              key={lead.id}
              onClick={() => navigateToLeads(lead.name || lead.phone)}
              className="p-2 rounded-lg bg-card border border-border hover:border-[var(--crm-primary)]/50 hover:bg-[var(--crm-primary)]/5 cursor-pointer transition-all flex items-center justify-between group"
            >
              <div>
                <p className="font-semibold text-foreground group-hover:text-[var(--crm-primary)] transition-colors">{lead.name}</p>
                <p className="text-[11px] text-text-secondary">
                  {lead.phone ? `+${lead.phone}` : lead.email || 'No contact'}
                  {lead.company ? ` • ${lead.company}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {lead.stage && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-muted border-border text-foreground">
                    {lead.stage}
                  </Badge>
                )}
                <ArrowUpRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-[var(--crm-primary)] transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // CRM Performance Overview Stats Card
  if (type === 'stats_fetched') {
    return (
      <div className="mt-2.5 p-3 rounded-xl border border-border bg-card text-xs space-y-2.5">
        <div className="flex items-center justify-between font-semibold text-foreground">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[var(--crm-primary)]" />
            <span className="font-bold">CRM Performance</span>
          </div>
          <Badge variant="outline" className="text-[9.5px] bg-shell-bg text-shell-text border-0 uppercase px-2 py-0 font-medium tracking-wide">
            {data.period || 'Today'}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-muted p-2 rounded-lg border border-border text-center">
            <span className="text-[9.5px] text-text-tertiary uppercase block font-medium">Total</span>
            <span className="text-base font-extrabold text-foreground">{data.total_leads ?? 0}</span>
          </div>
          <div className="bg-success-bg p-2 rounded-lg border border-success-border text-center">
            <span className="text-[9.5px] text-success uppercase block font-medium">New</span>
            <span className="text-base font-extrabold text-success">+{data.leads_today ?? 0}</span>
          </div>
          <div className="bg-[var(--crm-primary)]/5 p-2 rounded-lg border border-[var(--crm-primary)]/20 text-center">
            <span className="text-[9.5px] text-[var(--crm-primary)] uppercase block font-medium">Won</span>
            <span className="text-base font-extrabold text-[var(--crm-primary)]">{data.converted_leads ?? 0}</span>
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => navigateToLeads()}
          className="h-7 text-xs bg-shell-bg hover:opacity-90 text-shell-text w-full font-medium"
        >
          Open Leads Pipeline
        </Button>
      </div>
    );
  }

  // Stage Updated Card
  if (type === 'stage_updated') {
    return (
      <div className="mt-2.5 p-3 rounded-xl border border-[var(--crm-primary)]/20 bg-[var(--crm-primary)]/5 text-xs space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Tag className="w-4 h-4 text-[var(--crm-primary)]" />
          <span>Stage Updated</span>
        </div>
        <p className="text-foreground">
          Moved <strong>{data.name}</strong> to stage{' '}
          <Badge className="bg-[var(--crm-primary)] text-white text-[10px] ml-1 font-semibold">{data.new_stage}</Badge>
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigateToLeads(data.name)}
          className="h-7 text-xs bg-card border-border text-foreground hover:text-[var(--crm-primary)] w-full"
        >
          View in Pipeline
        </Button>
      </div>
    );
  }

  // Booking Created Card
  if (type === 'booking_created') {
    return (
      <div className="mt-2.5 p-3 rounded-xl border border-border bg-muted text-xs space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Calendar className="w-4 h-4 text-[var(--crm-primary)]" />
          <span>Appointment Scheduled</span>
        </div>
        <div className="space-y-1 text-foreground bg-card p-2.5 rounded-lg border border-border">
          <p className="font-bold text-sm text-foreground">{data.attendee_name}</p>
          <p className="text-text-secondary">Time: <strong className="text-foreground">{data.start_time}</strong></p>
        </div>
        <Button
          size="sm"
          onClick={navigateToMeetings}
          className="h-7 text-xs bg-shell-bg hover:opacity-90 text-shell-text w-full font-medium"
        >
          View in Bookings
        </Button>
      </div>
    );
  }

  return null;
}
