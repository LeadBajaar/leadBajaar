'use client'

import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Pencil, Trash, CheckCircle2, X, RefreshCcw, Layers } from 'lucide-react'
import { cn } from "@/lib/utils"
import { useModalHistory } from '@/hooks/use-modal-history'

export type StageType = 'open' | 'won' | 'lost'

const TYPE_LABEL: Record<StageType, string> = { open: 'Open', won: 'Won (a sale)', lost: 'Lost' }
const TYPE_HINT = 'Won stages close the deal. Lost stages ask for a reason.'

const TypeSelect = ({ value, onChange, className }: { value: StageType; onChange: (t: StageType) => void; className?: string }) => (
  <Select value={value} onValueChange={(v) => onChange(v as StageType)}>
    <SelectTrigger className={className} title={TYPE_HINT}>
      <SelectValue placeholder="Type" />
    </SelectTrigger>
    <SelectContent>
      {(Object.keys(TYPE_LABEL) as StageType[]).map((t) => (
        <SelectItem key={t} value={t} className="text-xs">{TYPE_LABEL[t]}</SelectItem>
      ))}
    </SelectContent>
  </Select>
)

interface StageManagerDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  stages: Record<string, { color: string; icon: any; type?: StageType }>;
  newStageType: StageType;
  setNewStageType: (t: StageType) => void;
  editedStageType: StageType;
  setEditedStageType: (t: StageType) => void;
  onAddSalesPipeline?: () => void;
  newStageName: string;
  setNewStageName: (name: string) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  selectedIcon?: any;
  setSelectedIcon?: (icon: any) => void;
  editingStage: string | null;
  setEditingStage: (stage: string | null) => void;
  editedStageName: string;
  setEditedStageName: (name: string) => void;
  editedStageColor: string;
  setEditedStageColor: (color: string) => void;
  handleAddStage: () => void;
  handleEditStage: (name: string) => void;
  handleUpdateStage: () => void;
  handleDeleteStage: (name: string) => void;
  onSyncDefault?: () => void;
}

export const StageManagerDialog: React.FC<StageManagerDialogProps> = ({
  isOpen,
  onOpenChange,
  stages,
  newStageName,
  setNewStageName,
  selectedColor,
  setSelectedColor,
  editingStage,
  setEditingStage,
  editedStageName,
  setEditedStageName,
  editedStageColor,
  setEditedStageColor,
  handleAddStage,
  handleEditStage,
  handleUpdateStage,
  handleDeleteStage,
  onSyncDefault,
  newStageType,
  setNewStageType,
  editedStageType,
  setEditedStageType,
  onAddSalesPipeline
}) => {
  const handleOpenChange = useModalHistory(isOpen, onOpenChange, 'stageManagerDialog');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] sm:max-h-[85vh] max-sm:!max-w-none max-sm:w-full max-sm:h-[100dvh] max-sm:!max-h-[100dvh] max-sm:!rounded-none max-sm:border-0 max-sm:!left-0 max-sm:!top-0 max-sm:!translate-x-0 max-sm:!translate-y-0 flex flex-col overflow-hidden bg-card p-0 shadow-2xl">
        <DialogHeader className="px-4 py-3 sm:px-5 sm:py-4 border-b border-border bg-card shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-info-bg text-info ">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle className="text-[15px] font-semibold text-foreground">Manage stages</DialogTitle>
                <DialogDescription className="text-[12px] text-text-secondary">
                  Customize your sales pipeline
                </DialogDescription>
              </div>
            </div>
            {onSyncDefault && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onSyncDefault}
                aria-label="Reset defaults"
                className="h-7 w-7 p-0 text-text-secondary hover:text-info hover:bg-info-bg shrink-0 rounded-md"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 min-h-0 flex flex-col bg-card">
          <div className="p-4 sm:p-5 border-b border-border bg-card">
            <div className="flex flex-col sm:flex-row gap-2">
            <div className="sm:flex-1">
              <Input
                placeholder="Enter new stage name..."
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                className="h-9 sm:h-9 text-[13px] bg-muted border-border rounded-lg"
              />
            </div>
            <div className="flex gap-2">
              <TypeSelect value={newStageType} onChange={setNewStageType} className="flex-1 sm:flex-none sm:w-[130px] h-9 sm:h-9 text-[13px] bg-muted border-border rounded-lg" />
              <Select value={selectedColor} onValueChange={setSelectedColor}>
                <SelectTrigger className="flex-1 sm:flex-none sm:w-[110px] h-9 sm:h-9 text-[13px] bg-muted border-border rounded-lg">
                  <SelectValue placeholder="Color" />
                </SelectTrigger>
                <SelectContent>
                  {['blue', 'green', 'red', 'yellow', 'purple', 'pink', 'orange', 'cyan', 'indigo'].map(color => (
                    <SelectItem key={color} value={color} className="text-xs">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full bg-${color}-500`} />
                        {color}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={handleAddStage} 
                disabled={!newStageName.trim()}
                className="h-9 sm:h-9 px-5 rounded-lg bg-[var(--crm-blue)] hover:opacity-90 font-semibold shadow-sm text-white transition-all active:scale-95 text-[13px]"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </div>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="divide-y divide-[var(--crm-border)]">
                {Object.entries(stages).map(([name, config]) => (
                  <div
                    key={name}
                    className={cn(
 "flex items-center justify-between px-4 sm:px-5 py-2.5 transition-all",
                      editingStage === name 
                        ? "bg-info-bg " 
                        : "bg-card hover:bg-muted"
                    )}
                  >
                    {editingStage === name ? (
                      <div className="flex flex-col sm:flex-row gap-2 w-full animate-in fade-in duration-200">
                        <Input
                          value={editedStageName}
                          onChange={(e) => setEditedStageName(e.target.value)}
                          className="h-9 sm:h-9 text-[13px] bg-card flex-1 rounded-md"
                          autoFocus
                        />
                        <div className="flex items-center gap-2">
                          <TypeSelect value={editedStageType} onChange={setEditedStageType} className="w-full sm:w-[120px] h-9 sm:h-9 text-[13px] bg-card rounded-md" />
                          <Select value={editedStageColor} onValueChange={setEditedStageColor}>
                            <SelectTrigger className="w-full sm:w-[110px] h-9 sm:h-9 text-[13px] bg-card rounded-md">
                            <SelectValue placeholder="Color" />
                          </SelectTrigger>
                          <SelectContent>
                            {['blue', 'green', 'red', 'yellow', 'purple', 'pink', 'orange', 'cyan', 'indigo'].map(color => (
                              <SelectItem key={color} value={color} className="text-xs">
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full bg-${color}-500`} />
                                  {color}
                                </div>
                              </SelectItem>
                            ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-1 shrink-0 ml-auto">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 rounded-full p-0 text-success hover:bg-success-bg "
                              onClick={handleUpdateStage}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 rounded-full p-0 text-text-tertiary hover:text-destructive hover:bg-destructive-bg "
                              onClick={() => setEditingStage(null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <div className={cn("flex h-7 w-7 items-center justify-center rounded-md shadow-sm border border-border", config.color.split(' ')[0])}>
                            {React.createElement(config.icon, { className: "h-3.5 w-3.5" })}
                          </div>
                          <span className="text-[13px] font-semibold text-foreground">{name}</span>
                          {config.type && config.type !== 'open' && (
                            <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                              config.type === 'won' ? 'bg-success-bg text-success' : 'bg-destructive-bg text-destructive')}>
                              {config.type}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 -mr-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 rounded-full p-0 text-info hover:bg-info-bg transition-colors"
                            onClick={() => handleEditStage(name)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive-bg transition-colors"
                            onClick={() => handleDeleteStage(name)}
                            disabled={Object.keys(stages).length <= 1}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 sm:px-5 sm:py-3 border-t border-border bg-card flex max-sm:flex-row max-sm:gap-2 flex-row items-center sm:justify-end gap-2 shrink-0">
          {onAddSalesPipeline && (
            <Button
              variant="outline"
              onClick={onAddSalesPipeline}
              className="max-sm:h-10 sm:h-9 text-[13px] sm:mr-auto"
              title="Adds Contacted, In Discussion, Appointment Completed, Proposal / Negotiation, Deal Won and Deal Lost if you do not have them. Nothing existing is changed."
            >
              Add recommended sales stages
            </Button>
          )}
          <Button
            onClick={() => handleOpenChange(false)}
            className="w-full max-sm:h-10 max-sm:rounded-lg font-semibold sm:w-auto sm:min-w-[100px] sm:h-9 bg-[var(--crm-blue)] hover:opacity-90 text-white shadow-sm transition-all active:scale-95 text-[13px]"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
