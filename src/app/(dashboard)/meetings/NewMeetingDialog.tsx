'use client'

import { X } from 'lucide-react'
import { BookingForm, type BookedMeeting } from '@/components/booking/BookingForm'
import { dsButton } from '@/components/ds'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

/** Book a meeting for someone, with the same questions as the booking link. */
export function NewMeetingDialog({ open, onOpenChange, onBooked }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked: (meeting: BookedMeeting) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideCloseButton className="flex max-h-[100dvh] w-screen max-w-none flex-col gap-0 p-0 sm:max-h-[90vh] sm:w-full sm:max-w-md">
        <header className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div>
            <DialogTitle className="text-base font-semibold text-foreground">New meeting</DialogTitle>
            <DialogDescription className="text-xs text-text-secondary">Book a time for a lead using one of your booking links.</DialogDescription>
          </div>
          <DialogClose className={dsButton({ variant: 'text', size: 'icon' })}>
            <X aria-hidden="true" /><span className="sr-only">Close</span>
          </DialogClose>
        </header>
        <div className="custom-scrollbar min-h-0 overflow-y-auto px-4 pb-4 pt-1">
          <BookingForm prefill={{}} onBooked={onBooked} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
