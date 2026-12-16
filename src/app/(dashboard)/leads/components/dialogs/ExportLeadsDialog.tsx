'use client'

import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2, FileDown, DownloadCloud, FileSpreadsheet, CheckCircle2 } from 'lucide-react'
import { useModalHistory } from '@/hooks/use-modal-history'
import { cn } from '@/lib/utils'

interface ExportLeadsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  isExporting: boolean;
  isExportSuccess?: boolean;
  onExport: (all: boolean) => void;
  onCancel: () => void;
}

export const ExportLeadsDialog: React.FC<ExportLeadsDialogProps> = ({
  isOpen,
  onOpenChange,
  selectedCount,
  isExporting,
  isExportSuccess,
  onExport,
  onCancel
}) => {
  const handleOpenChange = useModalHistory(isOpen, onOpenChange, 'exportLeadsDialog');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[450px] p-0 overflow-hidden bg-card border-border sm:rounded-2xl shadow-2xl max-sm:w-full max-sm:max-w-none max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:rounded-none max-sm:border-0 max-sm:flex max-sm:flex-col">
        <div className="px-6 py-8 flex flex-col items-center text-center border-b border-border bg-gradient-to-b  to-transparent shrink-0">
          <div className={cn(
 "h-16 w-16 rounded-2xl flex items-center justify-center mb-5 shadow-sm border transition-all duration-300",
            isExportSuccess 
              ? "bg-success-bg border-success-border text-success "
              : "bg-info-bg border-info-border text-info "
          )}>
            {isExportSuccess ? <CheckCircle2 className="h-8 w-8" /> : <DownloadCloud className="h-8 w-8" />}
          </div>
          <DialogTitle className="text-xl font-bold text-foreground">
            {isExportSuccess ? "Export Complete" : "Export Leads"}
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-text-secondary max-w-[280px]">
            {isExportSuccess 
              ? "Your leads have been successfully exported."
              : "Download your leads data as a CSV spreadsheet."}
          </DialogDescription>
        </div>

        <div className="p-6 grid gap-4 bg-card overflow-y-auto">
          {selectedCount > 0 && (
            <button
              type="button"
              onClick={() => onExport(false)}
              disabled={isExporting || isExportSuccess}
              className="group relative flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:border-info hover:bg-info-bg transition-all text-left focus:outline-none  disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <div className="h-10 w-10 shrink-0 rounded-full bg-muted flex items-center justify-center border border-border group-hover:bg-info-bg group-hover:border-info-border transition-colors">
                <CheckCircle2 className="h-5 w-5 text-text-secondary group-hover:text-info transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-foreground mb-1">Export Selected</h4>
                <p className="text-[13px] text-text-secondary leading-snug">
                  Download only the {selectedCount} leads currently selected.
                </p>
              </div>
              {isExporting && (
                 <div className="absolute right-4 top-4">
                   <Loader2 className="h-5 w-5 animate-spin text-info" />
                 </div>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onExport(true)}
            disabled={isExporting || isExportSuccess}
            className={cn(
 "group relative flex items-start gap-4 p-4 rounded-xl border border-border bg-card transition-all text-left focus:outline-none  disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md",
              selectedCount === 0 ? "hover:border-info hover:bg-info-bg " : "hover:border-[var(--crm-text-tertiary)] hover:bg-muted"
            )}
          >
            <div className={cn(
 "h-10 w-10 shrink-0 rounded-full bg-muted flex items-center justify-center border border-border transition-colors",
              selectedCount === 0 ? "group-hover:bg-info-bg group-hover:border-info-border " : "group-hover:bg-secondary"
            )}>
              <FileSpreadsheet className={cn(
 "h-5 w-5 text-text-secondary transition-colors",
                selectedCount === 0 ? "group-hover:text-info " : "group-hover:text-foreground"
              )} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-sm text-foreground mb-1">Export All Leads</h4>
              <p className="text-[13px] text-text-secondary leading-snug">
                Download your entire leads database as a CSV file.
              </p>
            </div>
            {isExporting && selectedCount === 0 && (
               <div className="absolute right-4 top-4">
                 <Loader2 className="h-5 w-5 animate-spin text-info" />
               </div>
            )}
          </button>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border bg-muted shrink-0 max-sm:mt-auto">
          <Button
            variant="outline"
            onClick={() => { onCancel(); handleOpenChange(false); }}
            disabled={isExporting || isExportSuccess}
            className="w-full h-10 max-sm:h-12 rounded-xl font-medium shadow-sm bg-card hover:bg-muted transition-colors"
          >
            {isExportSuccess ? 'Close' : 'Cancel'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
