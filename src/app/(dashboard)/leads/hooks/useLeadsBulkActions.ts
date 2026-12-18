import { toast } from 'sonner';
import { bulkDeleteLeads, bulkUpdateLeadStage, bulkUpdateLeadStatus } from '@/lib/api';

interface UseLeadsBulkActionsProps {
  selectedLeads: number[];
  setSelectedLeads: (leads: number[]) => void;
  fetchLeads: () => Promise<void>;
  setCurrentPage: (page: number) => void;
  handleError: (error: any, options?: any) => void;
  setShowStageChange: (show: boolean) => void;
  setSelectedStage: (stage: string | null) => void;
  stageType: (name: string) => 'open' | 'won' | 'lost';
  askLostReason: (stage: string, subject?: string) => Promise<string | null>;
}

export function useLeadsBulkActions({
  selectedLeads,
  setSelectedLeads,
  fetchLeads,
  setCurrentPage,
  handleError,
  setShowStageChange,
  setSelectedStage,
  stageType,
  askLostReason
}: UseLeadsBulkActionsProps) {

  /** Deletes the ticked leads. Ask first: the page shows its own confirmation. */
  const handleBulkDelete = async () => {
    try {
      await bulkDeleteLeads(selectedLeads);
      setCurrentPage(1);
      await fetchLeads();
      setSelectedLeads([]);
      toast.success(`${selectedLeads.length} ${selectedLeads.length === 1 ? 'lead' : 'leads'} deleted`);
    } catch (error: any) {
      handleError(error, { title: 'Batch Delete Failed' });
    }
  };

  const handleBulkStageChange = async (newStage: string) => {
    try {
      let reason: string | undefined;
      if (stageType(newStage) === 'lost') {
        setShowStageChange(false);
        const answer = await askLostReason(newStage, `${selectedLeads.length} lead${selectedLeads.length === 1 ? '' : 's'}`);
        if (!answer) return;
        reason = answer;
      }
      await bulkUpdateLeadStage(selectedLeads, newStage, reason);
      setCurrentPage(1);
      await fetchLeads();
      setSelectedLeads([]);
      setShowStageChange(false);
      setSelectedStage(null);
      toast.success(`${selectedLeads.length} ${selectedLeads.length === 1 ? 'lead' : 'leads'} moved to ${newStage}`);
    } catch (error: any) {
      handleError(error, { title: 'Bulk Update Failed' });
    }
  };

  const handleBulkStatusChange = async (status: 'Hot' | 'Warm' | 'Cold') => {
    try {
      await bulkUpdateLeadStatus(selectedLeads, status);
      await fetchLeads();
      toast.success(`${selectedLeads.length} ${selectedLeads.length === 1 ? 'lead' : 'leads'} marked ${status}`);
      setSelectedLeads([]);
    } catch (error: any) {
      handleError(error, { title: 'Bulk Update Failed' });
    }
  };

  return {
    handleBulkStatusChange,
    handleBulkDelete,
    handleBulkStageChange
  };
}
