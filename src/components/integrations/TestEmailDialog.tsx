"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Mail, 
  Send, 
  Loader2, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles,
  Info
} from "lucide-react";

interface TestEmailDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  setEmail: (email: string) => void;
  onSend?: () => Promise<void>;
  onSendTest?: () => Promise<void>;
  isConnecting?: boolean;
}

export function TestEmailDialog({
  isOpen,
  onOpenChange,
  email,
  setEmail,
  onSend,
  onSendTest,
  isConnecting = false,
}: TestEmailDialogProps) {
  const handleSend = onSend || onSendTest || (async () => {});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    handleSend();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] w-full rounded-2xl p-6 bg-card border border-border shadow-2xl">
        <DialogHeader className="space-y-1 text-left pb-4 border-b border-border ">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-info-bg text-brand flex items-center justify-center shrink-0 border border-info-border shadow-2xs">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground satoshi-heading">
                Dispatch Test Email
              </DialogTitle>
              <DialogDescription className="text-xs text-text-secondary font-medium">
                Verify inbox reach, DKIM, and delivery handshake in real-time.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground ">
              Recipient Email Address <span className="text-destructive">*</span>
            </Label>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-tertiary">
                <Mail className="h-4 w-4" />
              </div>
              <Input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                className="pl-10 h-11 rounded-xl bg-muted border-border text-xs font-semibold "
              />
            </div>
            
            <p className="text-[11px] text-text-tertiary font-medium leading-relaxed">
              We'll send an authentication handshake message with custom headers to verify your mail pipeline.
            </p>
          </div>

          {/* Diagnostic Features Card */}
          <div className="p-3.5 rounded-xl bg-muted border border-border space-y-2">
            <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider block">
              Automated Diagnostic Checks Included:
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-text-tertiary font-semibold">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                <span>DKIM Signature</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                <span>SPF Alignment</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                <span>TLS Encryption</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                <span>Queue Latency Check</span>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-between gap-3 pt-3 border-t border-border sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="h-10 px-4 rounded-xl text-xs font-bold text-text-secondary hover:text-foreground "
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isConnecting || !email.trim()}
              className="h-10 px-5 rounded-xl  hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition-all"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Test Email</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
