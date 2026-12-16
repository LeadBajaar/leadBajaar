'use client'

import React from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { TableColumnToggle } from '@/components/ui/table-column-toggle'
import { tableColumns as columns } from './types'

interface LeadsHeaderProps {
  visibleColumns: string[];
  handleColumnToggle: (columnId: string) => void;
  setShowStageManager: (show: boolean) => void;
  setShowNewLead: (show: boolean) => void;
  setShowExportDialog: (show: boolean) => void;
  handleImportClick: () => void;
  openFacebookRetrieval: () => void;
}

export const LeadsHeader: React.FC<LeadsHeaderProps> = ({
  visibleColumns,
  handleColumnToggle,
  setShowStageManager,
  setShowNewLead,
  setShowExportDialog,
  handleImportClick,
  openFacebookRetrieval
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1.5 px-2 border-b bg-card" style={{ borderColor: 'var(--crm-border)' }}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 px-2 border-r border-border pr-4">
          <h2 className="text-[13px] font-medium text-foreground">Leads</h2>
          <i className="ti ti-info-circle text-[14px] text-text-tertiary" />
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-[var(--r-sm)] bg-muted text-[12px] font-medium text-text-secondary cursor-pointer hover:text-foreground transition-colors">
          <i className="ti ti-users-group text-success" />
          <span>All Leads</span>
          <i className="ti ti-chevron-down text-xs" />
        </div>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
        <TableColumnToggle
          columns={columns}
          visibleColumns={visibleColumns}
          onColumnToggle={handleColumnToggle}
        />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                onClick={() => setShowStageManager(true)}
                className="h-7 px-2.5 flex items-center justify-center gap-1.5 bg-card hover:bg-muted text-foreground text-[12px] font-extrabold rounded-[6px] border border-border hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shadow-sm"
              >
                <i className="ti ti-settings text-text-secondary " />
                <span>View settings</span>
              </button>
            </TooltipTrigger>
            <TooltipContent><p>Manage Lead Stages</p></TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="h-7 px-2.5 flex items-center justify-center gap-2 bg-card text-foreground text-[12px] font-extrabold rounded-[6px] border border-border whitespace-nowrap shadow-sm">
          <span onClick={handleImportClick} className="cursor-pointer hover:text-foreground transition-colors flex items-center gap-1">
            <i className="ti ti-download text-text-secondary " />
            Import
          </span>
          <span className="text-text-tertiary ">/</span>
          <span onClick={() => setShowExportDialog(true)} className="cursor-pointer hover:text-foreground transition-colors flex items-center gap-1">
            <i className="ti ti-upload text-text-secondary " />
            Export
          </span>
        </div>

        <button
          onClick={openFacebookRetrieval}
          className="h-7 px-2.5 flex items-center justify-center gap-1.5 bg-card hover:bg-muted text-foreground text-[12px] font-extrabold rounded-[6px] border border-border hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap shadow-sm"
        >
          <i className="ti ti-brand-facebook text-text-secondary " />
          <span className="hidden lg:inline">Sync</span>
        </button>

        <button
          onClick={() => setShowNewLead(true)}
          className="h-7 px-4 flex items-center justify-center gap-1.5 crm-gradient-brand text-white text-[12px] font-extrabold rounded-full shadow-sm border border-transparent hover:scale-[1.05] active:scale-[0.95] transition-all ml-2 whitespace-nowrap"
        >
          <i className="ti ti-plus text-[12px] font-extrabold" />
          New Lead
        </button>
      </div>
    </div>
  )
}
