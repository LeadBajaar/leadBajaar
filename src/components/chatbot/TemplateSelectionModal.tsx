"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Sparkles,
  Target,
  LifeBuoy,
  CalendarCheck,
  Moon,
  Package,
  ArrowRight,
  Workflow,
  Zap,
  CheckCircle2,
  LayoutTemplate,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { chatbotService } from '@/services/chatbot';

export interface ChatbotTemplate {
  id: string;
  name: string;
  description: string;
  category: 'all' | 'lead_gen' | 'support' | 'sales' | 'automation';
  badge: string;
  icon: string;
  trigger: string;
  nodes: any[];
  edges: any[];
}

interface TemplateSelectionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: ChatbotTemplate) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'All Templates' },
  { id: 'lead_gen', label: 'Lead Generation' },
  { id: 'support', label: 'Support & FAQ' },
  { id: 'sales', label: 'Sales & Booking' },
  { id: 'automation', label: 'Automation' },
];

export function TemplateSelectionModal({
  isOpen,
  onOpenChange,
  onSelectTemplate,
}: TemplateSelectionModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templates, setTemplates] = useState<ChatbotTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      chatbotService.getEvolutionTemplates().then((data) => {
        setTemplates(data);
        setIsLoading(false);
      });
    }
  }, [isOpen]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.trigger.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' || template.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, templates]);

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Target':
        return <Target className="h-5 w-5 text-foreground " />;
      case 'LifeBuoy':
        return <LifeBuoy className="h-5 w-5 text-foreground " />;
      case 'CalendarCheck':
        return <CalendarCheck className="h-5 w-5 text-foreground " />;
      case 'Moon':
        return <Moon className="h-5 w-5 text-foreground " />;
      case 'Package':
        return <Package className="h-5 w-5 text-foreground " />;
      default:
        return <LayoutTemplate className="h-5 w-5 text-foreground " />;
    }
  };

  const getIconBg = (iconName: string) => {
    return 'bg-muted border-border ';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[850px] max-h-[85vh] p-0 overflow-hidden rounded-xl border border-border bg-card dark:bg-[var(--crm-bg)] shadow-xl flex flex-col">
        {/* Header */}
        <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-border shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-foreground ">
                  <Workflow className="h-4 w-4" />
                </div>
                <DialogTitle className="text-lg sm:text-xl font-extrabold text-foreground font-['Satoshi']">
                  Choose a Chatbot Template
                </DialogTitle>
              </div>
              <DialogDescription className="text-xs text-text-secondary ">
                Start with a pre-configured automation flow or build your own from scratch.
              </DialogDescription>
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-tertiary" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs rounded-xl bg-muted border-border "
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-4 pb-1">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
 'px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer',
                    isActive
                      ? 'bg-shell-bg text-white shadow-xs'
                      : 'bg-muted text-text-secondary hover:bg-secondary '
                  )}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid Container */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 custom-scrollbar">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-brand dark:border-t-indigo-500" />
                <p className="text-xs font-semibold text-text-secondary">Loading templates...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredTemplates.map((template) => {
              const isBlank = template.id === 'blank';
              const nodeCount = template.nodes.length;

              return (
                <div
                  key={template.id}
                  onClick={() => onSelectTemplate(template)}
                  className={cn(
 'group relative p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-md active:scale-[0.99]',
                    isBlank
                      ? 'border-dashed border-border bg-muted hover:border-brand '
                      : 'border-border bg-card hover:border-border '
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div
                        className={cn(
 'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105',
                          getIconBg(template.icon)
                        )}
                      >
                        {renderIcon(template.icon)}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={cn(
 'text-[10px] font-bold px-2 py-0.5 rounded-md border-0',
                            isBlank
                              ? 'bg-muted text-text-tertiary '
                              : 'bg-info-bg text-info '
                          )}
                        >
                          {template.badge}
                        </Badge>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-foreground leading-snug group-hover:text-brand transition-colors">
                      {template.name}
                    </h4>
                    <p className="text-xs text-text-secondary mt-1 leading-relaxed line-clamp-2">
                      {template.description}
                    </p>
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-text-secondary font-medium">
                      <span className="inline-flex items-center gap-1 bg-muted px-2 py-0.5 rounded-md font-mono text-[10px]">
                        Trigger: &quot;{template.trigger}&quot;
                      </span>
                      <span>•</span>
                      <span>{nodeCount} {nodeCount === 1 ? 'node' : 'nodes'}</span>
                    </div>

                    <span className="text-xs font-bold text-brand inline-flex items-center gap-1 opacity-90 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                      Use Flow <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          )}

          {filteredTemplates.length === 0 && (
            <div className="py-12 text-center text-text-tertiary text-xs font-medium">
              No chatbot templates found matching &quot;{searchQuery}&quot;.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-3.5 bg-muted border-t border-border flex items-center justify-between shrink-0">
          <p className="text-xs text-text-secondary font-medium">
            You can customize any template anytime in the visual canvas.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs font-semibold rounded-xl"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
