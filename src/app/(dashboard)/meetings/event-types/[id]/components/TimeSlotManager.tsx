import React, { useState, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash2, Clock, Calendar, Info, Check } from 'lucide-react'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface Break {
  id: string
  startTime: string
  endTime: string
  label: string
}

interface TimeSlot {
  id: string
  startTime: string
  endTime: string
  daysOfWeek: number[] // 0 = Sunday, 1 = Monday, etc.
  breaks: Break[]
}

interface Props {
  slots: TimeSlot[]
  onSlotsChange: (slots: TimeSlot[]) => void
}

const labelStyle = "text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1.5 block"
const inputStyle = "h-10 text-sm bg-muted  border-border  focus:bg-card transition-all rounded-lg no-scrollbar text-foreground "

const formatTo12Hour = (time: string) => {
  if (!time) return '';
  try {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  } catch (e) {
    return time;
  }
};

const BreakEditorDialog = ({ slot, breakItem, onSave, onRemove }: { slot: TimeSlot, breakItem: Break, onSave: (b: Break) => void, onRemove: () => void }) => {
  const [open, setOpen] = React.useState(false);
  const [localBreak, setLocalBreak] = React.useState<Break>(breakItem);
  const [error, setError] = React.useState<string | null>(null);
  const [isSuccess, setIsSuccess] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setLocalBreak(breakItem);
      setError(null);
      setIsSuccess(false);
    }
  }, [open, breakItem]);

  const handleSave = () => {
    const { startTime: breakStart, endTime: breakEnd } = localBreak;
    if (breakStart >= breakEnd) {
      setError(`Start time cannot be after or equal to the end time.`);
      return;
    }
    setError(null);
    setIsSuccess(true);
    onSave(localBreak);
    setTimeout(() => {
      setOpen(false);
    }, 600);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="group/break flex items-center justify-between p-3 bg-card border border-border rounded-lg cursor-pointer hover:border-brand-soft :border-brand transition-all shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 bg-muted rounded-md flex items-center justify-center border border-border">
              <Clock className="h-3 w-3 text-text-secondary" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-foreground uppercase tracking-tight leading-none">{breakItem.label}</p>
              <p className="text-[9px] font-bold text-primary uppercase tracking-widest mt-1">
                {formatTo12Hour(breakItem.startTime)} — {formatTo12Hour(breakItem.endTime)}
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            className="h-7 w-7 text-text-tertiary hover:text-text-tertiary hover:bg-destructive-bg rounded-md transition-all sm:opacity-0 sm:group-hover/break:opacity-100"
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="rounded-xl border-none shadow-2xl p-0 overflow-hidden max-w-sm">
        <DialogHeader className="p-5 bg-muted border-b border-border">
          <DialogTitle className="text-[11px] font-bold uppercase tracking-widest text-foreground">Edit {localBreak.label} ({formatTo12Hour(localBreak.startTime)} — {formatTo12Hour(localBreak.endTime)})</DialogTitle>
        </DialogHeader>
        <div className="p-6 space-y-6">
          <div className="space-y-1.5">
            <Label className={labelStyle}>Sequence Title</Label>
            <Input
              value={localBreak.label}
              onChange={(e) => setLocalBreak(prev => ({ ...prev, label: e.target.value }))}
              placeholder="e.g., Lunch Break"
              className={inputStyle}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelStyle}>Start</Label>
              <Input
                type="time"
                value={localBreak.startTime}
                onChange={(e) => setLocalBreak(prev => ({ ...prev, startTime: e.target.value }))}
                className={inputStyle}
              />
            </div>
            <div className="space-y-1.5">
              <Label className={labelStyle}>End</Label>
              <Input
                type="time"
                value={localBreak.endTime}
                onChange={(e) => setLocalBreak(prev => ({ ...prev, endTime: e.target.value }))}
                className={inputStyle}
              />
            </div>
          </div>
          {error && (
            <div className="p-3 bg-destructive-bg border border-destructive-border rounded-lg animate-in fade-in slide-in-from-top-1">
              <p className="text-xs text-destructive font-semibold">{error}</p>
            </div>
          )}
        </div>
        <DialogFooter className="p-5 bg-muted border-t border-border">
          <Button 
            onClick={handleSave}
            className={cn(
 "w-full font-bold h-10 rounded-lg text-xs uppercase tracking-widest transition-all duration-300",
              isSuccess 
                ? "bg-success hover:bg-success text-white" 
                : "bg-brand hover:opacity-90 text-white"
            )}
          >
            {isSuccess ? 'Saved' : 'Save Sequence'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const TimeSlotManager = ({ slots, onSlotsChange }: Props) => {
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const [isAdding, setIsAdding] = useState(false)
  const slotsEndRef = useRef<HTMLDivElement>(null)

  const addSlot = () => {
    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      startTime: '09:00',
      endTime: '17:00',
      daysOfWeek: [1, 2, 3, 4, 5],
      breaks: []
    }
    onSlotsChange([...slots, newSlot])
    
    setIsAdding(true)
    setTimeout(() => {
      setIsAdding(false)
    }, 1000)
    
    setTimeout(() => {
      slotsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 100)
  }

  const updateSlot = (id: string, field: keyof TimeSlot, value: any) => {
    onSlotsChange(
      slots.map(slot => 
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    )
  }

  const removeSlot = (id: string) => {
    onSlotsChange(slots.filter(slot => slot.id !== id))
  }

  const toggleDay = (slotId: string, day: number) => {
    const slot = slots.find(s => s.id === slotId)
    if (!slot) return

    const newDays = slot.daysOfWeek.includes(day)
      ? slot.daysOfWeek.filter(d => d !== day)
      : [...slot.daysOfWeek, day]

    updateSlot(slotId, 'daysOfWeek', newDays)
  }

  const addBreak = (slotId: string) => {
    const newBreak: Break = {
      id: Date.now().toString(),
      startTime: '12:00',
      endTime: '13:00',
      label: 'Lunch Break'
    }

    onSlotsChange(
      slots.map(slot => 
        slot.id === slotId 
          ? { ...slot, breaks: [...(slot.breaks || []), newBreak] }
          : slot
      )
    )
  }

  const updateBreakComplete = (slotId: string, updatedBreak: Break) => {
    onSlotsChange(
      slots.map(slot => 
        slot.id === slotId 
          ? {
              ...slot,
              breaks: slot.breaks?.map(b => 
                b.id === updatedBreak.id ? updatedBreak : b
              )
            }
          : slot
      )
    )
  }

  const removeBreak = (slotId: string, breakId: string) => {
    onSlotsChange(
      slots.map(slot => 
        slot.id === slotId 
          ? { ...slot, breaks: slot.breaks?.filter(b => b.id !== breakId) }
          : slot
      )
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <Label className="text-[11px] font-bold uppercase tracking-widest text-foreground mb-0 leading-none">Weekly Hours</Label>
          <p className="text-xs text-text-secondary mt-1">Repeating availability — applies every week on the selected days.</p>
        </div>
        <Button 
          onClick={addSlot} 
          variant="outline"
          disabled={isAdding}
          className={cn(
 "w-full sm:w-auto h-9 sm:h-8 px-4 sm:px-3.5 gap-2 transition-all shadow-sm shrink-0",
            isAdding && "bg-success-bg text-success border-success-border"
          )}
        >
          {isAdding ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {isAdding ? "Added" : "Add Window"}
        </Button>
      </div>

      <div className="space-y-4">
        {slots.map((slot) => (
          <div key={slot.id} className="relative group/slot">
            <Card className="border-border shadow-sm rounded-xl overflow-hidden bg-card transition-all hover:border-brand-soft relative">
              <div className="absolute top-4 right-4 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSlot(slot.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive-bg h-8 w-8 rounded-lg transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardContent className="p-4 sm:p-5 space-y-6">
                <div className="space-y-2.5 pr-10">
                  <Label className={labelStyle}>Active Days</Label>
                  <div className="grid grid-cols-7 gap-1 sm:gap-1.5 w-full">
                    {daysOfWeek.map((day, index) => {
                      const isActive = slot.daysOfWeek.includes(index)
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(slot.id, index)}
                          className={cn(
 "h-10 sm:h-8 w-full rounded-lg text-[9px] sm:text-[10px] font-bold uppercase tracking-tight transition-all duration-200 border",
                            isActive 
                              ? "bg-brand border-brand text-white shadow-sm" 
                              : "bg-card border-border text-text-secondary hover:border-brand-soft hover:text-brand"
                          )}
                        >
                          {day.charAt(0)}
                          <span className="hidden sm:inline">{day.slice(1)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 max-w-sm">
                  <div className="space-y-1.5">
                    <Label className={labelStyle}>Start</Label>
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateSlot(slot.id, 'startTime', e.target.value)}
                      className={cn(inputStyle, "pl-1.5 h-11 sm:h-10")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className={labelStyle}>End</Label>
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateSlot(slot.id, 'endTime', e.target.value)}
                      className={cn(inputStyle, "pl-1.5 h-11 sm:h-10")}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-5 border-t border-border">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-secondary mb-0">Break Sequences</Label>
                    <button 
                      type="button"
                      onClick={() => addBreak(slot.id)} 
                      className="text-[9px] font-bold uppercase tracking-widest text-brand hover:underline flex items-center gap-1"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      Add Break
                    </button>
                  </div>

                  <div className="grid gap-2">
                    {slot.breaks?.map((breakItem) => (
                      <BreakEditorDialog
                        key={breakItem.id}
                        slot={slot}
                        breakItem={breakItem}
                        onSave={(updated) => updateBreakComplete(slot.id, updated)}
                        onRemove={() => removeBreak(slot.id, breakItem.id)}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
        <div ref={slotsEndRef} className="h-1 w-full shrink-0" />

        {slots.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 bg-card border border-border rounded-xl">
            <p className="text-sm font-bold text-foreground uppercase tracking-widest mb-1">No Availability Windows</p>
            <p className="text-[11px] text-text-secondary font-medium mb-4">Define your first working window.</p>
            <Button 
              onClick={addSlot} 
              variant="outline"
              disabled={isAdding}
              className={cn("gap-2 h-9 text-xs", isAdding && "bg-success-bg text-success border-success-border")}
            >
              {isAdding ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
              {isAdding ? "Added" : "Initialize Window"}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

