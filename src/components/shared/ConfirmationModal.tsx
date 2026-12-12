"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Loader2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfirmationModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: 'destructive' | 'primary' | 'success' | 'info';
}

export function ConfirmationModal({
  isOpen,
  onOpenChange,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  variant = 'primary',
}: ConfirmationModalProps) {
  
  const variantStyles = {
    destructive: {
      bg: "bg-destructive-bg ",
      icon: <AlertCircle className="h-5 w-5 text-destructive" />,
      button: "bg-destructive hover:bg-destructive",
      btnVariant: "destructive" as const
    },
    success: {
      bg: "bg-success-bg ",
      icon: <CheckCircle2 className="h-5 w-5 text-success" />,
      button: "bg-success hover:bg-success",
      btnVariant: "default" as const
    },
    primary: {
      bg: "bg-brand-soft ",
      icon: <Info className="h-5 w-5 text-primary" />,
      button: "bg-primary hover:bg-brand-hover",
      btnVariant: "default" as const
    },
    info: {
      bg: "bg-info-bg ",
      icon: <Info className="h-5 w-5 text-primary" />,
      button: "bg-primary hover:bg-brand-hover",
      btnVariant: "default" as const
    }
  };

  const currentStyles = variantStyles[variant];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-border rounded-2xl shadow-2xl">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0", currentStyles.bg)}>
              {currentStyles.icon}
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg font-bold text-foreground mb-1">{title}</DialogTitle>
              <DialogDescription className="text-sm text-text-secondary leading-relaxed font-medium">{description}</DialogDescription>
            </div>
          </div>
        </div>
        
        <div className="bg-muted px-6 py-4 flex flex-row items-center justify-end gap-3 border-t border-border ">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-10 px-6 text-[10px] font-bold uppercase tracking-widest text-text-secondary hover:text-foreground hover:bg-secondary transition-all rounded-xl"
            disabled={isLoading}
          >
            {cancelText}
          </Button>
          <Button
            variant={currentStyles.btnVariant}
            size="sm"
            onClick={onConfirm}
            className={cn("h-10 px-6 text-[10px] font-bold uppercase tracking-widest transition-all rounded-xl flex items-center gap-2 shadow-lg", currentStyles.button, variant !== 'destructive' && 'text-white')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
