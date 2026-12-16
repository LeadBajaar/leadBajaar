'use client'

import React, { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Lead, defaultStages, temperatureConfig, sourceConfig } from './types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { WhatsAppIcon } from '@/components/ds'
import { IconAction } from '@/components/ui/icon-action'
import { TemperatureBadge } from '@/components/ui/temperature-badge'
import { toneStyles } from '@/components/ui/panel'
import { cn } from "@/lib/utils"
import { getAgentColor } from '@/utils/agentColors'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Phone, 
  MessageCircle, 
  Pencil, 
  UserPlus, 
  IndianRupee, 
  Globe, 
  AlertCircle, 
  Flame, 
  ThermometerSun, 
  Snowflake,
  User,
  Building2,
  Calendar
} from 'lucide-react'
import { format } from 'date-fns'
import { useTheme } from 'next-themes'

interface KanbanBoardProps {
  leads: Lead[];
  stages: Record<string, any>;
  isLoading: boolean;
  error: string | null;
  handleStageChange: (leadId: number, newStage: string) => Promise<void>;
  handleEdit: (lead: Lead) => void;
  handleWhatsAppClick: (lead: Lead) => void;
  handleCallClick: (lead: Lead) => void;
  handleDealValueClick: (lead: Lead) => void;
  handleAssignAgentClick: (lead: Lead) => void;
  handleDelete: (lead: Lead) => void;
  handleCardClick?: (id: number) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  leads,
  stages,
  isLoading,
  error,
  handleStageChange,
  handleEdit,
  handleWhatsAppClick,
  handleCallClick,
  handleDealValueClick,
  handleAssignAgentClick,
  handleDelete,
  handleCardClick
}) => {
  const { theme, resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark' || theme === 'dark'

  // Local state for optimistic updates during drag
  const [boardLeads, setBoardLeads] = useState<Lead[]>(leads);

  useEffect(() => {
    setBoardLeads(leads);
  }, [leads]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-text-secondary h-full bg-card rounded-xl border border-border">
        <i className="ti ti-alert-circle text-3xl text-destructive mb-3" />
        <h3 className="text-sm font-bold text-foreground mb-1">Error Loading Leads</h3>
        <p className="text-xs text-text-secondary mb-4 max-w-sm">{error}</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex gap-5 p-4 sm:p-5 h-full overflow-x-auto bg-muted rounded-xl border border-border">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="min-w-[310px] w-[310px] bg-card rounded-xl border border-border p-3.5 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 skeleton rounded-md" />
              <div className="h-5 w-8 skeleton rounded-full" />
            </div>
            <div className="h-32 bg-muted rounded-xl skeleton" />
            <div className="h-32 bg-muted rounded-xl skeleton" />
            <div className="h-32 bg-muted rounded-xl skeleton" />
          </div>
        ))}
      </div>
    );
  }

  const stageKeys = Object.keys(stages && Object.keys(stages).length > 0 ? stages : defaultStages);

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const leadId = parseInt(draggableId.split('-')[1]);
    const newStage = destination.droppableId;
    const oldStage = source.droppableId;

    if (newStage !== oldStage) {
      // Optimistic update
      setBoardLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage } : l));
      try {
        await handleStageChange(leadId, newStage);
      } catch (e) {
        // Revert on failure
        setBoardLeads(leads);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-muted rounded-xl border border-border shadow-[0_2px_12px_rgba(0,0,0,0.02)] p-4 sm:p-5">
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 flex gap-5 overflow-x-auto overflow-y-hidden pb-2 items-start select-none custom-scrollbar">
          {stageKeys.map(stageName => {
            const stageLeads = boardLeads.filter(l => l.stage === stageName);
            const stageConfig = stages[stageName] || (defaultStages as any)[stageName];
            const totalStageValue = stageLeads.reduce((sum, lead) => sum + (Number(lead.deal_value) || 0), 0);

            return (
              <div 
                key={stageName} 
                className="flex flex-col min-w-[310px] w-[310px] max-h-full bg-card rounded-xl border border-border shadow-sm overflow-hidden shrink-0 transition-all duration-200"
              >
                {/* Stage Column Header */}
                <div className="p-3.5 shrink-0 border-b border-border flex flex-col gap-1.5 bg-muted">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span 
                        className={cn(
 "w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-card shadow-sm", 
                          stageConfig?.color ? stageConfig.color.split(' ')[0] : 'bg-text-tertiary'
                        )} 
                      />
                      <h3 className="font-bold text-[13.5px] text-foreground truncate tracking-tight">
                        {stageName}
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-text-secondary bg-card border border-border px-2 py-0.5 rounded-full shadow-xs shrink-0">
                      {stageLeads.length}
                    </span>
                  </div>

                  {totalStageValue > 0 && (
                    <div className="flex items-center justify-between text-xs font-bold text-text-secondary px-0.5">
                      <span>Total Value:</span>
                      <span className="text-foreground font-extrabold tabular-nums">₹{totalStageValue.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>

                {/* Droppable Area */}
                <Droppable droppableId={stageName}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={cn(
 "flex-1 overflow-y-auto p-3 space-y-3 min-h-[160px] custom-scrollbar transition-colors rounded-b-2xl",
                        snapshot.isDraggingOver && "bg-brand-soft/60 ring-2 ring-inset"
                      )}
                    >
                      {stageLeads.length === 0 && !snapshot.isDraggingOver ? (
                        <div className="h-28 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center text-text-tertiary text-xs font-semibold gap-1">
                          <i className="ti ti-arrow-down-left text-lg opacity-60" />
                          <span>Drop leads here</span>
                        </div>
                      ) : null}

                      {stageLeads.map((lead, index) => {
                        const tempConfig = (temperatureConfig as any)[lead.status];
                        const TempIcon = tempConfig?.icon || Flame;

                        return (
                          <Draggable key={`lead-${lead.id}`} draggableId={`lead-${lead.id}`} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => handleCardClick?.(lead.id)}
                                className={cn(
 "group relative bg-card rounded-xl border border-border p-3.5 cursor-grab active:cursor-grabbing transition-all duration-200",
                                  snapshot.isDragging 
                                    ? "shadow-2xl scale-[1.03] border-ring ring-2 z-50 rotate-[0.5deg]" 
                                    : "shadow-xs hover:shadow-card-md hover:border-[var(--crm-border-hover)]"
                                )}
                              >
                                {/* Top Row: Avatar Initial, Name, Temp Badge */}
                                <div className="flex items-start justify-between gap-2.5 mb-2.5">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--crm-navy)] text-white font-bold text-[12px]">
                                      {lead.name ? lead.name.charAt(0).toUpperCase() : 'L'}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                      <span className="font-semibold text-[13px] text-foreground truncate group-hover:text-brand transition-colors leading-tight flex items-center gap-1">
                                        {lead.name}
                                        {lead.is_incomplete && (
                                          <AlertCircle className="h-3 w-3 text-warning shrink-0" />
                                        )}
                                      </span>
                                      {(lead.company || lead.profession || lead.city || lead.email) ? (
                                        <span className="text-xs text-text-secondary truncate font-normal mt-0.5">
                                          {lead.company || lead.profession || lead.city || lead.email}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>

                                  {/* Temperature Tag */}
                                  {lead.status && (
                                    <TemperatureBadge status={lead.status} size="sm" className="shrink-0" />
                                  )}
                                </div>

                                {/* Contact & Details Row */}
                                <div className="space-y-1 my-2 py-1.5 border-y border-border text-xs text-text-secondary font-normal">
                                  {lead.phone && (
                                    <div className="flex items-center gap-1.5 truncate">
                                      <Phone className="h-3 w-3 text-text-tertiary shrink-0" />
                                      <span className="truncate tabular-nums font-normal">{lead.phone}</span>
                                    </div>
                                  )}
                                  {lead.source && (
                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                                      <Globe className="h-3 w-3 text-text-tertiary shrink-0" />
                                      <span className="truncate">{lead.source}</span>
                                    </div>
                                  )}
                                </div>
                                
                                {/* Bottom Row: Deal Value & Action Icons */}
                                <div className="flex items-center justify-between pt-1.5">
                                  <div className="flex items-center gap-1 text-[12px] font-semibold text-foreground tabular-nums">
                                    {lead.deal_value ? (
                                      <span className="text-link font-semibold">₹{Number(lead.deal_value).toLocaleString('en-IN')}</span>
                                    ) : (
                                      <span className="text-xs text-text-tertiary font-normal">₹0</span>
                                    )}
                                  </div>
                                  
                                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                    <TooltipProvider>
                                      <IconAction icon={WhatsAppIcon} label="WhatsApp" tone="success" onClick={(e) => { e.stopPropagation(); handleWhatsAppClick(lead); }} />
                                      <IconAction icon={Phone} label="Call" tone="info" onClick={(e) => { e.stopPropagation(); handleCallClick(lead); }} />
                                      <IconAction icon={IndianRupee} label="Deal value" tone="warning" onClick={(e) => { e.stopPropagation(); handleDealValueClick(lead); }} />
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <button
                                            type="button"
                                            aria-label={lead.agent ? `Assigned to ${lead.agent.name}` : 'Assign agent'}
                                            onClick={(e) => { e.stopPropagation(); handleAssignAgentClick(lead); }}
                                            className={cn(
 "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-all hover:brightness-95 active:scale-95 crm-focus-ring",
                                              !lead.agent && toneStyles.purple.soft + " border-transparent"
                                            )}
                                            style={lead.agent ? {
                                              backgroundColor: isDark ? getAgentColor(lead.agent.id).bgDark : getAgentColor(lead.agent.id).bg,
                                              color: isDark ? getAgentColor(lead.agent.id).textDark : getAgentColor(lead.agent.id).text,
                                              borderColor: isDark ? getAgentColor(lead.agent.id).borderDark : getAgentColor(lead.agent.id).border,
                                            } : {}}
                                          >
                                            {lead.agent ? (
                                              <span className="text-xs font-bold">{lead.agent.name.charAt(0).toUpperCase()}</span>
                                            ) : (
                                              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                            )}
                                          </button>
                                        </TooltipTrigger>
                                        <TooltipContent className="text-micro">
                                          {lead.agent ? `Assigned to: ${lead.agent.name}` : 'Assign agent'}
                                        </TooltipContent>
                                      </Tooltip>
                                      <IconAction icon={Pencil} label="Edit lead" tone="purple" onClick={(e) => { e.stopPropagation(); handleEdit(lead); }} />
                                    </TooltipProvider>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        )
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            )
          })}
        </div>
      </DragDropContext>
    </div>
  )
}
