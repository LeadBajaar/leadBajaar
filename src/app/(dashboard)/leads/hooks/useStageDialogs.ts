import { useState } from 'react';
import { toast } from 'sonner';
import { LucideIcon } from 'lucide-react';
import { updateLead, updateLeadStage, createPayment, createStage, updateStage, deleteStage, syncDefaultStages, addSalesPipeline } from '@/lib/api';
import { useLostReason } from '../components/dialogs/LostReasonDialog';
import { Lead, defaultStages, iconMapping } from '../types';
import { Stage as ApiStage } from '@/lib/api/types/stages.types';

interface UseStageDialogsProps {
  leads: Lead[];
  fetchLeads: () => Promise<void>;
  fetchStagesData: () => Promise<void>;
  handleError: (error: any, options?: any) => void;
  editingLead: Lead | null;
  setEditingLead: (lead: Lead | null) => void;
  stages: Record<string, { color: string; icon: LucideIcon; id?: number; type?: 'open' | 'won' | 'lost' }>;
}

export function useStageDialogs({
  leads,
  fetchLeads,
  fetchStagesData,
  handleError,
  editingLead,
  setEditingLead,
  stages
}: UseStageDialogsProps) {
  const lost = useLostReason();

  /** What a stage means: open, won or lost. Older stages are recognised by name until a type is set. */
  const stageType = (name: string): 'open' | 'won' | 'lost' => {
    const known = stages[name]?.type;
    if (known && known !== 'open') return known;
    if (known === 'open') return 'open';
    return ['Deal Closed', 'Closed Won', 'Deal Won'].includes(name) ? 'won' : 'open';
  };

  // Stage Manager State
  const [newStageType, setNewStageType] = useState<'open' | 'won' | 'lost'>('open');
  const [editedStageType, setEditedStageType] = useState<'open' | 'won' | 'lost'>('open');
  const [showStageManager, setShowStageManager] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [selectedColor, setSelectedColor] = useState('blue');
  const [selectedIcon] = useState<keyof typeof iconMapping>('User');
  const [editingStage, setEditingStage] = useState<string | null>(null);
  const [editedStageName, setEditedStageName] = useState('');
  const [editedStageColor, setEditedStageColor] = useState('');

  // Stage Change State
  const [showStageChange, setShowStageChange] = useState(false);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);

  // Deal Value State
  const [showDealValue, setDealValueOpen] = useState(false);
  // Set only while a stage change is waiting for its deal value.
  const [closingStage, setClosingStage] = useState<string | null>(null);
  const setShowDealValue = (open: boolean) => {
    if (!open) setClosingStage(null);
    setDealValueOpen(open);
  };
  const [dealValueAmount, setDealValueAmount] = useState('');
  const [recordInitialPayment, setRecordInitialPayment] = useState(false);
  const [initialPaymentAmount, setInitialPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isSavingDealValue, setIsSavingDealValue] = useState(false);

  const handleDealValueClick = (lead: Lead) => {
    setClosingStage(null);
    setEditingLead(lead);
    setShowDealValue(true);
  }

  const handleSaveDealValue = async () => {
    if (!editingLead || !dealValueAmount) return;

    setIsSavingDealValue(true);
    try {
      const amount = parseFloat(dealValueAmount);

      // Saving a value on its own never moves the lead to another stage.
      if (closingStage) await updateLeadStage(editingLead.id, closingStage, amount);
      else await updateLead(editingLead.id, { deal_value: amount });

      if (recordInitialPayment && initialPaymentAmount) {
        await createPayment({
          lead_id: editingLead.id,
          amount: parseFloat(initialPaymentAmount),
          payment_method: paymentMethod,
          status: 'Completed',
          payment_date: new Date().toISOString().split('T')[0]
        });
      }

      await fetchLeads()

      const saved = closingStage ? "Deal closed" : "Deal value saved";
      toast.success(recordInitialPayment ? `${saved} and payment recorded` : saved);
      setShowDealValue(false);
      setEditingLead(null);
      setDealValueAmount('');
      setInitialPaymentAmount('');
      setRecordInitialPayment(false);

    } catch (error: any) {
      handleError(error, { title: 'Deal Update Failed' });
    } finally {
      setIsSavingDealValue(false);
    }
  }

  const handleStageChange = async (leadId: number | undefined, newStage: string) => {
    if (typeof leadId !== 'number') return;

    try {
      const lead = leads.find(l => l.id === leadId);

      // A lost stage needs a reason before anything is saved.
      if (stageType(newStage) === 'lost' && lead?.stage !== newStage) {
        setShowStageChange(false);
        const reason = await lost.ask(newStage, lead?.name);
        if (!reason) return;
        await updateLeadStage(leadId, newStage, undefined, reason);
        await fetchLeads();
        setEditingLead(null);
        setSelectedStage(null);
        toast.success("Lead marked as lost");
        return;
      }

      if (stageType(newStage) === 'won') {
        if (lead && stageType(lead.stage) !== 'won') {
          setEditingLead(lead || null);
          setShowStageChange(false);
          setClosingStage(newStage);
          setShowDealValue(true);
          return;
        }
      }

      await updateLeadStage(leadId, newStage);
      await fetchLeads()

      setShowStageChange(false);
      setEditingLead(null);
      setSelectedStage(null);

      toast.success("Lead stage has been updated successfully");

    } catch (error: any) {
      handleError(error, { title: 'Stage Update Failed' });
    }
  }

  const handleAddStage = async () => {
    if (newStageName && !stages[newStageName]) {
      try {
        await createStage({
          name: newStageName,
          type: newStageType,
          color: selectedColor,
          icon: selectedIcon,
          order: Object.keys(stages).length + 1
        });
        await fetchStagesData();
        setNewStageName('')
        setNewStageType('open')
        toast.success("Stage created successfully")
      } catch (error) {
        console.error('Failed to create stage:', error);
        toast.error("Failed to create stage")
      }
    }
  }

  const handleEditStage = (stageName: string) => {
    setEditingStage(stageName)
    setEditedStageName(stageName)
    setEditedStageType(stages[stageName].type ?? 'open')
    setEditedStageColor(stages[stageName].color.split(' ')[0].replace('bg-', '').replace(/-\d+$/, ''))
  }

  const handleUpdateStage = async () => {
    if (editedStageName && editingStage) {
      const stageConfig = stages[editingStage]
      if (!stageConfig.id) return

      try {
        await updateStage(stageConfig.id, {
          name: editedStageName,
          type: editedStageType,
          color: editedStageColor,
        });
        await fetchStagesData();
        setEditingStage(null)
        setEditedStageName('')
        setEditedStageColor('')
        toast.success("Stage updated successfully")
      } catch (error: any) {
        handleError(error, { title: 'Stage Config Error' });
      }
    }
  }

  const handleDeleteStage = async (stageName: string) => {
    const stageConfig = stages[stageName]
    if (!stageConfig.id) return

    if (!confirm(`Are you sure you want to delete the stage "${stageName}"?`)) return

    try {
      await deleteStage(stageConfig.id);
      await fetchStagesData();
      toast.success("Stage deleted successfully")
    } catch (error) {
      console.error('Failed to delete stage:', error);
      toast.error("Failed to delete stage")
    }
  }

  const handleAddSalesPipeline = async () => {
    try {
      const { added } = await addSalesPipeline();
      await fetchStagesData();
      toast.success(added.length ? `Added ${added.length} stages: ${added.join(', ')}` : 'You already have every recommended stage');
    } catch (error) {
      toast.error('Failed to add the recommended stages');
    }
  }

  const handleSyncDefaultStages = async () => {
    try {
      await syncDefaultStages();
      await fetchStagesData();
      toast.success("Default stages synced successfully");
    } catch (error) {
      console.error('Failed to sync default stages:', error);
      toast.error("Failed to sync default stages");
    }
  }

  return {
    stageType,
    lostDialog: lost.dialog,
    askLostReason: lost.ask,
    newStageType, setNewStageType,
    editedStageType, setEditedStageType,
    handleAddSalesPipeline,
    showStageManager, setShowStageManager,
    newStageName, setNewStageName,
    selectedColor, setSelectedColor,
    selectedIcon,
    editingStage, setEditingStage,
    editedStageName, setEditedStageName,
    editedStageColor, setEditedStageColor,
    showStageChange, setShowStageChange,
    selectedStage, setSelectedStage,
    showDealValue, setShowDealValue,
    dealValueAmount, setDealValueAmount,
    recordInitialPayment, setRecordInitialPayment,
    initialPaymentAmount, setInitialPaymentAmount,
    paymentMethod, setPaymentMethod,
    isSavingDealValue, setIsSavingDealValue,
    handleDealValueClick, handleSaveDealValue, handleStageChange,
    handleAddStage, handleEditStage, handleUpdateStage, handleDeleteStage, handleSyncDefaultStages
  };
}
