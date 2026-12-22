'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Search, Loader2, Globe, Plus, Settings2, FileDown, FileUp, Facebook, SlidersHorizontal,
  ChevronDown, X, List, KanbanSquare
} from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TableColumnToggle } from '@/components/ui/table-column-toggle'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { MultiSelectFilter } from '@/components/ui/multi-select-filter'
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { cn } from "@/lib/utils"
import { sourceConfig, tableColumns as columns } from './types'
import { DateRange } from "react-day-picker"
import { integrationApi } from '@/lib/api'
import { useUser } from '@/contexts/UserContext'

interface LeadsFiltersProps {
  filters: {
    search: string;
    status: string[];
    stage: string[];
    source: string[];
    webhookId?: string;
    dateRange: DateRange | undefined;
    createdAt: DateRange | undefined;
  };
  handleFilterChange: (key: string, value: any) => void;
  clearFilters: () => void;
  isSearching: boolean;
  setShowNewLead?: (show: boolean) => void;
  // Shared with Header
  visibleColumns?: string[];
  handleColumnToggle?: (columnId: string) => void;
  setShowStageManager?: (show: boolean) => void;
  setShowExportDialog?: (show: boolean) => void;
  handleImportClick?: () => void;
  openFacebookRetrieval?: () => void;
  stages: Record<string, any>;
  viewMode: 'table' | 'kanban';
  setViewMode: (mode: 'table' | 'kanban') => void;
  onOpenMobileFilters?: () => void;
  /** Total matching leads, shown under the title. */
  totalItems?: number;
}

export const LeadsFilters: React.FC<LeadsFiltersProps> = ({
  filters,
  handleFilterChange,
  clearFilters,
  isSearching,
  setShowNewLead,
  visibleColumns,
  handleColumnToggle,
  setShowStageManager,
  setShowExportDialog,
  handleImportClick,
  openFacebookRetrieval,
  stages,
  viewMode,
  setViewMode,
  onOpenMobileFilters,
  totalItems
}) => {
  const { hasAddon } = useUser();
  const canUseWebhookTracking = hasAddon('webhook_lead_tracking');
  const [sources, setSources] = React.useState<Array<{ id: string; name: string; uuid?: string }>>([]);

  React.useEffect(() => {
    if (!canUseWebhookTracking) return;
    integrationApi.getConnectedIntegrations()
      .then((res: any[]) => {
        const whs = (res || [])
          .filter((i: any) => i.type === 'webhook')
          .map((i: any) => ({
            id: i.id.toString(),
            uuid: i.uuid,
            name: i.config?.name || `Source #${i.id}`,
          }));
        setSources(whs);
      })
      .catch(() => {});
  }, [canUseWebhookTracking]);

  const mobileActiveFiltersCount =
    (canUseWebhookTracking && filters.webhookId && filters.webhookId !== 'all' ? 1 : 0) +
    (filters.status.length > 0 ? 1 : 0) +
    (filters.stage.length > 0 ? 1 : 0) +
    (filters.source.length > 0 ? 1 : 0) +
    (filters.dateRange ? 1 : 0) +
    (filters.createdAt ? 1 : 0);

  const activeFiltersCount = mobileActiveFiltersCount;
  const sourceFilterActive = !!filters.webhookId && filters.webhookId !== 'all';
  const showSourceSelect = canUseWebhookTracking && (sources.length > 0 || sourceFilterActive);
  const selectedSource = sources.find(w => w.id === filters.webhookId || (w.uuid && w.uuid === filters.webhookId));

  const TOOL = 'h-8 gap-1.5 rounded-xl px-3 text-xs font-semibold shadow-sm';

  return (
    <div className="shrink-0 flex flex-col">
      <div className="px-1 py-2.5">
        <div className="flex w-full items-center gap-2">
          {/* Search */}
          <div className="relative min-w-0 flex-1 sm:w-[260px] sm:flex-none md:w-[300px]">
            {isSearching ? (
              <Loader2 aria-hidden="true" className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-text-tertiary" />
            ) : (
              <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
            )}
            <input
              type="search"
              aria-label="Search leads"
              placeholder="Search leads..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="h-8 w-full rounded-xl border border-border bg-card pl-9 pr-8 text-xs text-foreground shadow-sm outline-none transition-all placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => handleFilterChange('search', '')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full text-text-tertiary hover:bg-muted hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Mobile filter button */}
          <div className="flex shrink-0 items-center sm:hidden">
            <Button variant="subtle" size="icon" onClick={() => onOpenMobileFilters?.()} aria-label="Filters" className="relative h-8 w-8 rounded-xl">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {activeFiltersCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 sm:flex">
            {visibleColumns && handleColumnToggle && (
              <TableColumnToggle columns={columns} visibleColumns={visibleColumns} onColumnToggle={handleColumnToggle} />
            )}

            {setShowStageManager && (
              <Button variant="subtle" onClick={() => setShowStageManager(true)} className={TOOL}>
                <Settings2 className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                <span className="hidden lg:inline">Manage Stages</span>
              </Button>
            )}

            {showSourceSelect && (
              <Select value={selectedSource?.id || filters.webhookId || 'all'} onValueChange={(val) => handleFilterChange('webhookId', val)}>
                <SelectTrigger
                  className={cn(
 'h-8 w-auto min-w-[130px] max-w-[210px] gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-sm',
                    sourceFilterActive ? 'border-[var(--crm-accent-border)] bg-brand-soft text-brand' : 'border-border bg-card text-foreground'
                  )}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{sourceFilterActive ? (selectedSource?.name || 'Connected Source') : 'All Sources'}</span>
                </SelectTrigger>
                <SelectContent className="[--select-max:300px]">
                  <SelectItem value="all">All Sources</SelectItem>
                  {sources.map((wh) => (
                    <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="subtle"
                  className={cn(TOOL, activeFiltersCount > 0 && 'border-brand bg-primary text-white hover:bg-primary-hover hover:text-white')}
                >
                  <SlidersHorizontal className={cn('h-3.5 w-3.5', activeFiltersCount > 0 ? 'text-white' : 'text-text-secondary')} aria-hidden="true" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="Clear all filters"
                      className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full hover:bg-card"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); clearFilters(); }}
                    >
                      <X className="h-3 w-3" />
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 rounded-2xl p-4 shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <h4 className="text-xs font-semibold text-foreground">Filters</h4>
                    <button type="button" onClick={clearFilters} className="text-xs font-medium text-link hover:underline">
                      Clear All
                    </button>
                  </div>
                  <MultiSelectFilter label="Temperature" allLabel="All Temps" options={['Hot', 'Warm', 'Cold']} selected={filters.status} onChange={(v) => handleFilterChange('status', v)} />
                  <MultiSelectFilter label="Stage" allLabel="All Stages" options={Object.keys(stages)} selected={filters.stage} onChange={(v) => handleFilterChange('stage', v)} />
                  <MultiSelectFilter label="Source" allLabel="All Sources" options={Object.keys(sourceConfig)} selected={filters.source} onChange={(v) => handleFilterChange('source', v)} />
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-text-secondary">Last Contact</label>
                    <DateRangePicker value={filters.dateRange} onChange={(range) => handleFilterChange('dateRange', range)} placeholder="Select date range" className="h-8 w-full rounded-xl border border-border text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-text-secondary">Created Date</label>
                    <DateRangePicker value={filters.createdAt} onChange={(range) => handleFilterChange('createdAt', range)} placeholder="Select date range" className="h-8 w-full rounded-xl border border-border text-xs" />
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="subtle" className={TOOL}>
                  More Actions <ChevronDown className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 rounded-xl p-1 text-xs">
                <DropdownMenuItem onClick={() => setShowExportDialog?.(true)} className="cursor-pointer gap-2 rounded-lg text-xs">
                  <FileDown className="h-3.5 w-3.5 text-text-secondary" /> Export Leads
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleImportClick?.()} className="cursor-pointer gap-2 rounded-lg text-xs">
                  <FileUp className="h-3.5 w-3.5 text-text-secondary" /> Import Leads
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openFacebookRetrieval?.()} className="cursor-pointer gap-2 rounded-lg text-xs">
                  <Facebook className="h-3.5 w-3.5 text-info" /> Sync Facebook
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="brand" onClick={() => setShowNewLead?.(true)} className="h-8 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Lead
            </Button>

            <SegmentedControl
              aria-label="View mode"
              className="rounded-xl"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'table', label: 'Table', icon: List },
                { value: 'kanban', label: 'Board', icon: KanbanSquare },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Mobile quick actions */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3 pt-1 sm:hidden">
        {setShowExportDialog && (
          <Button variant="subtle" onClick={() => setShowExportDialog(true)} className="h-8 flex-1 rounded-lg text-xs font-semibold">
            <FileDown className="h-3.5 w-3.5 text-success" aria-hidden="true" /> Export
          </Button>
        )}
        {handleImportClick && (
          <Button variant="subtle" onClick={() => handleImportClick()} className="h-8 flex-1 rounded-lg text-xs font-semibold">
            <FileUp className="h-3.5 w-3.5 text-info" aria-hidden="true" /> Import
          </Button>
        )}
        {setShowStageManager && (
          <Button variant="subtle" onClick={() => setShowStageManager(true)} className="h-8 flex-1 rounded-lg text-xs font-semibold">
            <Settings2 className="h-3.5 w-3.5 text-purple" aria-hidden="true" /> Stages
          </Button>
        )}
      </div>
    </div>
  )
}
