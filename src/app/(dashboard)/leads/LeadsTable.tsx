'use client'

import React from 'react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { WhatsAppIcon } from '@/components/ds'
import { IconAction } from '@/components/ui/icon-action'
import { TemperatureBadge } from '@/components/ui/temperature-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Pencil,
  Trash,
  Phone,
  MessageCircle,
  IndianRupee,
  Clock,
  RefreshCcw,
  AlertCircle,
  UserCheck,
  Globe,
  Flame,
  ThermometerSun,
  Snowflake,
  Eye,
  MoreHorizontal
} from 'lucide-react'
import { cn } from "@/lib/utils"
import { Lead, tableColumns as columns, temperatureConfig, sourceConfig, defaultStages } from './types'
import { format } from 'date-fns'
import { getAgentColor } from '@/utils/agentColors'
import { useTheme } from 'next-themes'

interface LeadsTableProps {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  visibleColumns: string[];
  selectedLeads: number[];
  handleSelectLead: (id: number) => void;
  handleSelectAll: () => void;
  handleEdit: (lead: Lead) => void;
  handleView?: (lead: Lead) => void;
  handleDelete: (lead: Lead) => void;
  handleWhatsAppClick: (lead: Lead) => void;
  handleCallClick: (lead: Lead) => void;
  handleDealValueClick: (lead: Lead) => void;
  handleAssignAgentClick: (lead: Lead) => void;
  fetchLeads: () => void;
  setError: (error: string | null) => void;
  stages: Record<string, any>;
}

export const LeadsTableSkeleton = ({ columns, visibleColumns }: { columns: any[], visibleColumns: string[] }) => (
  <div className="flex-1 flex flex-col min-h-0 bg-card rounded-xl border border-border shadow-card overflow-hidden">
    <div className="flex-1 overflow-auto min-h-0 custom-scrollbar">
      <table className="crm-table w-full border-collapse">
        <thead>
          <tr>
            <th className="sticky top-0 z-30 px-3 py-2 bg-muted border-b border-border w-10 text-left backdrop-blur-sm">
              <Skeleton className="h-4 w-4 rounded" />
            </th>
            {columns.filter(c => visibleColumns.includes(c.id)).map(c => (
              <th key={c.id} className="sticky top-0 z-30 px-4 py-3 bg-muted border-b border-border text-left backdrop-blur-sm">
                <Skeleton className="h-3 w-16 rounded" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 10 }).map((_, i) => (
            <tr key={i} className="border-b border-border last:border-b-0">
              <td className="px-3 py-2 w-12 text-left">
                <Skeleton className="h-4 w-4 rounded" />
              </td>
              {columns.filter(c => visibleColumns.includes(c.id)).map(c => (
                <td key={c.id} className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className={cn("h-3.5", c.id === 'name' ? "w-28" : "w-16", "rounded")} />
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

export const LeadsTable: React.FC<LeadsTableProps> = ({
  leads,
  isLoading,
  error,
  visibleColumns,
  selectedLeads,
  handleSelectLead,
  handleSelectAll,
  handleEdit,
  handleView,
  handleDelete,
  handleWhatsAppClick,
  handleCallClick,
  handleDealValueClick,
  handleAssignAgentClick,
  fetchLeads,
  setError,
  stages
}) => {
  const { theme, resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark' || theme === 'dark'

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-text-secondary bg-card rounded-xl border border-border">
        <AlertCircle className="h-8 w-8 text-destructive mb-3" />
        <h3 className="text-sm font-bold text-foreground mb-1">Error Loading Leads</h3>
        <p className="text-xs text-text-secondary mb-4 max-w-sm">{error}</p>
        <Button
          variant="default"
          onClick={() => { setError(null); fetchLeads(); }}
          className="rounded-xl font-bold"
        >
          <RefreshCcw className="h-3 w-3 mr-1.5" />
          Try Again
        </Button>
      </div>
    )
  }

  if (isLoading) {
    return <LeadsTableSkeleton columns={columns} visibleColumns={visibleColumns} />
  }

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center text-text-tertiary bg-card rounded-xl border border-border shadow-card">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-text-tertiary mb-3">
          <i className="ti ti-users text-2xl" />
        </div>
        <h3 className="text-sm font-bold text-foreground">No leads found</h3>
        <p className="text-xs text-text-secondary mt-1">Adjust your filters or add a new lead to get started.</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-card rounded-xl border border-border shadow-card overflow-hidden">
      <div className="flex-1 overflow-auto min-h-0 custom-scrollbar">
        <table className="crm-table w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky top-0 z-30 px-3 py-2 bg-muted border-b border-border w-10 text-left select-none backdrop-blur-sm">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 rounded border-border accent-[var(--crm-primary)]  cursor-pointer"
                  checked={selectedLeads.length > 0 && selectedLeads.length === leads.length}
                  onChange={handleSelectAll}
                />
              </th>
              {columns
                .filter(column => visibleColumns.includes(column.id))
                .map(column => (
                  <th 
                    key={column.id}
                    className={cn(
                      "sticky top-0 z-30 whitespace-nowrap px-3 py-2 text-micro font-semibold uppercase tracking-wider text-text-secondary bg-muted border-b border-border select-none backdrop-blur-sm",
                      'text-left',
                      column.id === 'name' && 'w-[34%]',
                    )}
                  >
                    <div className={cn("flex items-center gap-1.5", column.id === 'actions' && 'justify-end')}>
                      {column.icon && <column.icon className="h-3.5 w-3.5 text-text-tertiary shrink-0" />}
                      <span>{column.label}</span>
                    </div>
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const isSelected = selectedLeads.includes(lead.id);

              return (
                <tr
                  key={`lead-${lead.id}`}
                  className={cn(
 "border-b border-border last:border-b-0 transition-colors",
                    isSelected 
                      ? "bg-brand-soft" 
                      : "hover:bg-muted"
                  )}
                >
                  <td className="px-3 py-2 w-10 text-left">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-border accent-[var(--crm-primary)]  cursor-pointer"
                      checked={isSelected}
                      onChange={() => handleSelectLead(lead.id)}
                    />
                  </td>
                  {columns
                    .filter(column => visibleColumns.includes(column.id))
                    .map(column => {
                      const value = (lead as any)[column.id];

                      return (
                        <td key={`${lead.id}-${column.id}`} className="whitespace-nowrap px-3 py-2 text-[13px] font-normal text-foreground">
                          {column.id === 'actions' ? (
                            null
                          ) : column.id === 'agent' ? (
                            <Button variant="ghost"
                              onClick={() => handleAssignAgentClick(lead)}
                              className="group/agent flex items-center justify-between gap-1.5 py-1 px-1.5 rounded-lg hover:bg-muted transition-all text-left cursor-pointer border border-transparent hover:border-border max-w-[165px] h-auto w-auto"
                              title={lead.agent ? `Assigned to ${lead.agent.name} (click to change)` : 'Click to assign agent'}
                            >
                              {lead.agent ? (
                                <>
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <div
                                      className="h-6 w-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-xs"
                                      style={{ backgroundColor: getAgentColor(lead.agent.id).bg }}
                                    >
                                      {lead.agent.name ? lead.agent.name.charAt(0).toUpperCase() : 'A'}
                                    </div>
                                    <span className="text-xs font-medium text-foreground truncate group-hover/agent:text-brand transition-colors">
                                      {lead.agent.name}
                                    </span>
                                  </div>
                                  <Pencil className="h-3 w-3 text-text-tertiary group-hover/agent:text-brand shrink-0 opacity-60 group-hover/agent:opacity-100 transition-all ml-1" />
                                </>
                              ) : (
                                <div className="flex items-center gap-1.5 text-text-tertiary group-hover/agent:text-brand transition-colors">
                                  <div className="h-6 w-6 rounded-full bg-muted border border-dashed border-border flex items-center justify-center shrink-0">
                                    <UserCheck className="h-3 w-3 text-text-tertiary group-hover/agent:text-brand transition-colors" />
                                  </div>
                                  <span className="text-xs font-normal ">Assign</span>
                                  <Pencil className="h-2.5 w-2.5 text-text-tertiary group-hover/agent:text-brand transition-colors shrink-0 ml-0.5" />
                                </div>
                              )}
                            </Button>
                          ) : column.id === 'name' ? (
                            <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-[13px] text-foreground truncate flex items-center gap-1.5 leading-snug">
                                {(() => {
                                  const dot = lead.status === 'Hot' ? 'bg-red-500' : lead.status === 'Warm' ? 'bg-orange-500' : lead.status === 'Cold' ? 'bg-blue-500' : null
                                  return dot ? <span title={`${lead.status} lead`} className={cn('h-2 w-2 shrink-0 rounded-full', dot)} /> : null
                                })()}
                                {handleView ? (<button type="button" onClick={() => handleView(lead)} className="truncate text-left hover:text-brand hover:underline">{lead.name}</button>) : lead.name}
                                {lead.is_incomplete ? (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <AlertCircle className="h-3 w-3 text-warning cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>Missing Phone Number</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                ) : null}
                              </span>
                              {(() => {
                                const detail = [lead.company || lead.profession, (lead as any).city].filter(Boolean).join(' · ')
                                return detail ? (
                                  <span className="mt-0.5 max-w-[260px] truncate text-xs font-normal leading-tight text-text-secondary">{detail}</span>
                                ) : <span className="mt-0.5 text-xs font-normal text-text-tertiary">No address</span>
                              })()}
                            </div>
                            <TooltipProvider>
                              <div className="flex items-center shrink-0 gap-1.5 whitespace-nowrap">
                                {handleView && <IconAction icon={Eye} label="View details" tone="neutral" onClick={() => handleView(lead)} />}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button type="button" aria-label="More actions" className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-text-secondary transition-colors hover:bg-muted hover:text-foreground crm-focus-ring">
                                      <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-44">
                                    <DropdownMenuItem onClick={() => handleEdit(lead)}><Pencil className="mr-2 h-3.5 w-3.5" />Open & edit</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleDelete(lead)} className="text-destructive focus:text-destructive"><Trash className="mr-2 h-3.5 w-3.5" />Delete lead</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TooltipProvider>
                            </div>
                          ) : column.id === 'contact' ? (
                            <TooltipProvider>
                              <div className="flex items-center gap-3">
                                <div className="flex min-w-0 flex-col leading-tight">
                                  <span className="text-[13px] tabular-nums text-foreground">{lead.phone || 'No phone'}</span>
                                  <span className="max-w-[200px] truncate text-xs text-text-secondary">{lead.email || 'No email'}</span>
                                </div>
                                {lead.phone && (
                                  <div className="flex items-center gap-1.5">
                                    <IconAction icon={WhatsAppIcon} label="WhatsApp" tone="success" onClick={() => handleWhatsAppClick(lead)} />
                                    <IconAction icon={Phone} label="Call" tone="info" onClick={() => handleCallClick(lead)} />
                                  </div>
                                )}
                              </div>
                            </TooltipProvider>
                          ) : column.id === 'stage' ? (
                            <div className="flex flex-col items-start gap-1">
                              <Badge className={cn("border-none font-medium text-white text-xs", stages[lead.stage]?.color || (defaultStages as any)[lead.stage]?.color || 'bg-text-secondary')}>
                                {lead.stage}
                              </Badge>
                              <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                                {lead.status && (
                                  <span className={cn('h-1.5 w-1.5 rounded-full', lead.status === 'Hot' ? 'bg-red-500' : lead.status === 'Warm' ? 'bg-orange-500' : 'bg-blue-500')} />
                                )}
                                {[lead.status, lead.source].filter(Boolean).join(' · ') || '—'}
                              </span>
                            </div>
                          ) : column.id === 'status' ? (
                            <TemperatureBadge status={lead.status} icon={(temperatureConfig as any)[lead.status]?.icon} />
                          ) : column.id === 'source' ? (
                            <div className="flex items-center gap-1.5 text-xs text-foreground">
                              {(() => {
                                const config = (sourceConfig as any)[lead.source];
                                const Icon = config?.icon || Globe;
                                return <Icon className="h-3.5 w-3.5 text-text-tertiary shrink-0" />
                              })()}
                              <span className="font-medium">{lead.source || 'Direct'}</span>
                            </div>
                          ) : column.id === 'lastContact' ? (
                            <div className="flex flex-col leading-tight tabular-nums">
                              <span className="text-xs text-foreground">{lead.last_contact ? format(new Date(lead.last_contact), 'dd MMM, yy') : 'No contact yet'}</span>
                              <span className="text-xs text-text-tertiary">Added {format(new Date(lead.created_at), 'dd MMM, yy')}</span>
                            </div>
                          ) : column.id === 'deal_value' ? (
                            <div className="flex flex-col leading-tight tabular-nums">
                              <span className="text-[13px] font-semibold text-foreground">₹{Number(lead.deal_value || 0).toLocaleString('en-IN')}</span>
                              {Number(lead.paid_amount) > 0 && <span className="text-xs text-success">₹{Number(lead.paid_amount).toLocaleString('en-IN')} paid</span>}
                            </div>
                          ) : column.id === 'notes' ? (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="truncate max-w-[200px] inline-block cursor-help text-text-secondary font-medium text-xs">
                                    {value || '-'}
                                  </span>
                                </TooltipTrigger>
                                {value && (
                                  <TooltipContent className="max-w-[300px] p-3 text-xs leading-relaxed">
                                    <p className="whitespace-pre-wrap font-normal">{value}</p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <span className="truncate max-w-[150px] inline-block font-semibold text-[13px] text-foreground">{value || '-'}</span>
                          )}
                        </td>
                      );
                    })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
