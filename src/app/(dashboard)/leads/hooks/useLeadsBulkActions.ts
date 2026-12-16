import { toast } from 'sonner';
import { bulkDeleteLeads, bulkUpdateLeadStage } from '@/lib/api';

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

  const handleBulkDelete = async () => {
    if (!confirm('Are you sure you want to delete the selected leads?')) return;

    try {
      await bulkDeleteLeads(selectedLeads);
      setCurrentPage(1);
      await fetchLeads();
      setSelectedLeads([]);
      toast.success("Leads deleted successfully");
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
      toast.success("Lead stages updated successfully");
    } catch (error: any) {
      handleError(error, { title: 'Bulk Update Failed' });
    }
  };

  return {
    handleBulkDelete,
    handleBulkStageChange
  };
}
