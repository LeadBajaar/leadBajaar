'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  WandSparkles,
  X,
  ArrowUp,
  RotateCcw,
  Loader2,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { copilotApi, CopilotMessage } from '@/lib/api/copilot.api';
import { CopilotActionCard } from './CopilotActionCard';
import { BookingForm, type BookedMeeting } from '@/components/booking/BookingForm';
import { cn } from '@/lib/utils';

/** Minimal inline markdown: **bold** only (the assistant's replies use it). */
function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
  );
}

export function CopilotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I am your **LeadBajaar AI Copilot**. I can help you create leads, search your CRM records, track performance metrics, or schedule appointments in real time.",
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
 "Show today's CRM stats",
 "Create lead Rahul Sharma with phone 9876543210",
 "Search leads in Follow up stage",
 "How many total leads do we have?"
  ]);

  // The launcher lives in the topbar; it toggles the panel via this event.
  useEffect(() => {
    const toggle = () => setIsOpen((o) => !o);
    window.addEventListener('copilot:toggle', toggle);
    return () => window.removeEventListener('copilot:toggle', toggle);
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen, isExpanded]);

  // Load smart suggestions on open
  useEffect(() => {
    if (isOpen) {
      copilotApi.getSuggestions().then((items) => {
        if (items && items.length > 0) {
          setSuggestions(items);
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMessage: CopilotMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Build lightweight history for multi-turn context
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await copilotApi.chat(query, historyPayload);

      const aiMessage: CopilotMessage = {
        id: 'res_' + Date.now(),
        role: 'assistant',
        content: res.reply || "I've processed your request.",
        action_card: res.action_card,
        data: res.data,
        tool_called: res.tool_called,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'assistant',
          content: "Sorry, I encountered an issue processing that action. Please check your connection or try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Turn the form into the "scheduled" card, so it cannot be sent twice.
  const handleBooked = (id: string | undefined, meeting: BookedMeeting) => {
    setMessages((prev) => prev.map((m) => m.id === id
      ? { ...m, content: `Meeting booked with ${meeting.attendee_name} on ${meeting.start_time}.`, action_card: 'booking_created', data: meeting }
      : m));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome_fresh',
        role: 'assistant',
        content: "Chat reset! How can I assist you with your pipeline or leads?",
        timestamp: 'Just now'
      }
    ]);
  };

  const isFresh = messages.length <= 1 && !isLoading;
  const iconBtn = "flex h-8 w-8 items-center justify-center rounded-lg text-shell-dim transition-colors hover:bg-shell-hover hover:text-shell-text crm-focus-ring";

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="LeadBajaar AI Copilot"
      className={cn(
 "fixed bottom-5 right-5 z-50 flex max-h-[calc(100dvh-96px)] flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-2xl ring-1 ring-black/10 animate-in fade-in slide-in-from-bottom-4 duration-200",
        isExpanded ? "h-[780px] w-[95vw] sm:w-[680px]" : "h-[620px] w-[92vw] sm:w-[420px]"
      )}
    >
      {/* Header */}
      <div className="flex shrink-0 select-none items-center justify-between bg-shell-bg px-4 py-3 text-shell-text">
        <div className="flex items-center gap-3">
          <span className="crm-ai-badge flex h-9 w-9 items-center justify-center rounded-xl shadow-sm">
            <WandSparkles className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold leading-tight">LeadBajaar Copilot</h3>
            <p className="text-caption text-shell-dim">Ask, create and update — in plain English</p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <button type="button" onClick={() => setIsExpanded(!isExpanded)} className={cn(iconBtn, "hidden sm:flex")} aria-label={isExpanded ? 'Collapse' : 'Expand'} title={isExpanded ? 'Collapse' : 'Expand'}>
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button type="button" onClick={handleClearChat} className={iconBtn} aria-label="Reset conversation" title="Reset conversation">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setIsOpen(false)} className={iconBtn} aria-label="Close Copilot" title="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Conversation */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-muted p-4">
        {isFresh ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
            <span className="crm-ai-badge flex h-14 w-14 items-center justify-center rounded-2xl shadow-card-md">
              <WandSparkles className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h4 className="text-heading-lg font-bold text-foreground">How can I help today?</h4>
              <p className="mx-auto mt-1 max-w-[300px] text-body-md text-text-secondary">
                Create leads, search your CRM, check performance or schedule appointments.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-body-lg text-foreground shadow-sm transition-colors hover:border-brand hover:bg-brand-soft crm-focus-ring"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={cn("flex max-w-[90%] gap-2", msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto", msg.action_card === 'booking_form' && "w-full max-w-full")}>
              {msg.role === 'assistant' && (
                <span className="crm-ai-badge mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                  <WandSparkles className="h-3 w-3" aria-hidden="true" />
                </span>
              )}
              <div className={cn("min-w-0 space-y-1", msg.action_card === 'booking_form' && "flex-1")}>
                <div
                  className={cn(
 "whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-body-lg leading-relaxed",
                    msg.role === 'user'
                      ? "rounded-tr-sm bg-shell-bg text-shell-text"
                      : "rounded-tl-sm border border-border bg-card text-foreground shadow-sm"
                  )}
                >
                  {renderInline(msg.content)}
                  {msg.action_card === 'booking_form' ? (
                    <BookingForm prefill={msg.data ?? {}} onBooked={(meeting) => handleBooked(msg.id, meeting)} />
                  ) : msg.action_card && (
                    <CopilotActionCard type={msg.action_card} data={msg.data} onActionClick={() => setIsOpen(false)} />
                  )}
                </div>
                {msg.timestamp && (
                  <p className={cn("px-1 text-micro font-medium text-text-tertiary", msg.role === 'user' ? "text-right" : "text-left")}>
                    {msg.timestamp}
                  </p>
                )}
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex items-center gap-2">
            <span className="crm-ai-badge flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
              <WandSparkles className="h-3 w-3" aria-hidden="true" />
            </span>
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-card px-3.5 py-2.5 text-body-md text-text-secondary shadow-sm">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden="true" />
              Working on it…
            </div>
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-border bg-card p-3">
        <div className="crm-field flex items-end gap-2 rounded-xl border border-border bg-muted p-1.5 transition-shadow">
          {/* Plain textarea on purpose: the wrapper above owns the single focus state */}
          <textarea
            data-bare
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your leads…"
            aria-label="Message the Copilot"
            className="max-h-28 min-h-[38px] w-full resize-none border-0 bg-transparent p-1.5 text-body-lg text-foreground outline-none ring-0 placeholder:text-text-tertiary focus:outline-none  focus-visible:outline-none  disabled:opacity-50"
            rows={1}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className={cn(
 "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all crm-focus-ring",
              input.trim() && !isLoading ? "crm-ai-badge shadow-sm hover:brightness-105" : "bg-secondary text-text-tertiary"
            )}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.5} />}
          </button>
        </div>
        <p className="mt-1.5 px-1 text-micro text-text-tertiary">
          Enter to send · Shift+Enter for a new line · Only sees your company&apos;s data
        </p>
      </div>
    </div>
  );
}
