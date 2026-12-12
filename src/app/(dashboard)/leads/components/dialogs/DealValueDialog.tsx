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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, IndianRupee, Wallet } from 'lucide-react'
import { useModalHistory } from '@/hooks/use-modal-history'

interface DealValueDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  leadName: string;
  dealValueAmount: string;
  setDealValueAmount: (amount: string) => void;
  recordInitialPayment: boolean;
  setRecordInitialPayment: (record: boolean) => void;
  initialPaymentAmount: string;
  setInitialPaymentAmount: (amount: string) => void;
  paymentMethod: string;
  setPaymentMethod: (method: string) => void;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
}

export const DealValueDialog: React.FC<DealValueDialogProps> = ({
  isOpen,
  onOpenChange,
  leadName,
  dealValueAmount,
  setDealValueAmount,
  recordInitialPayment,
  setRecordInitialPayment,
  initialPaymentAmount,
  setInitialPaymentAmount,
  paymentMethod,
  setPaymentMethod,
  isSaving,
  onSave,
  onCancel
}) => {
  const handleOpenChange = useModalHistory(isOpen, onOpenChange, 'dealValueDialog');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="max-w-[450px] max-sm:!max-w-none max-sm:w-full max-sm:h-[100dvh] max-sm:!max-h-[100dvh] max-sm:!rounded-none max-sm:border-0 max-sm:!left-0 max-sm:!top-0 max-sm:!translate-x-0 max-sm:!translate-y-0 max-sm:flex max-sm:flex-col max-sm:overflow-y-auto"
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-radix-popper-content-wrapper]')) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader className="max-sm:text-left">
          <DialogTitle>Contract Details</DialogTitle>
          <DialogDescription>
            Set the agreement details for {leadName}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-sm:flex-1 max-sm:content-start">
          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Total Deal Amount (Contract Value)</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-text-tertiary" />
              <Input
                type="number"
                placeholder="0.00"
                className="pl-9 h-11 bg-muted border-border focus:bg-card transition-colors font-bold text-lg"
                value={dealValueAmount}
                onChange={(e) => setDealValueAmount(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 rounded-xl bg-muted border border-border ">
            <input
              type="checkbox"
              id="recordPayment"
              className="h-4 w-4 rounded border-border accent-brand"
              checked={recordInitialPayment}
              onChange={(e) => setRecordInitialPayment(e.target.checked)}
            />
            <Label htmlFor="recordPayment" className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-foreground ">
              <Wallet className="h-4 w-4 text-primary " />
              Record an initial payment now
            </Label>
          </div>

          {recordInitialPayment && (
            <div className="grid gap-4 p-5 bg-brand-soft rounded-2xl border border-brand-soft animate-in slide-in-from-top-2 duration-300">
              <div className="grid gap-2">
                <Label className="text-xs font-bold text-primary ">Initial Paid Amount</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-brand" />
                  <Input
                    type="number"
                    placeholder="0.00"
                    className="pl-9 h-10 bg-card border-brand-soft focus:bg-card text-sm"
                    value={initialPaymentAmount}
                    onChange={(e) => setInitialPaymentAmount(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold text-primary ">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="bg-card border-brand-soft h-10 text-sm">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="border-t pt-4 max-sm:mt-auto flex max-sm:flex-row max-sm:gap-3 flex-row items-center sm:justify-end gap-2 px-4 pb-4 sm:px-0 sm:pb-0">
          <Button variant="outline" onClick={() => { onCancel(); handleOpenChange(false); }} className="max-sm:flex-1 max-sm:h-12 max-sm:rounded-xl">
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={!dealValueAmount || isSaving}
            className="bg-primary hover:bg-brand-hover font-bold max-sm:flex-1 max-sm:h-12 max-sm:rounded-xl"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
 'Confirm Contract'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
