import React from 'react';
import Link from 'next/link';
import { Bell, Calendar, Facebook, UserPlus, Megaphone, Check, Trash2, ChevronRight, Mail, MousePointerClick } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { Notification } from './types';

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: (ids: number[]) => void;
  onDelete: (id: number) => void;
  isSelected?: boolean;
  onSelectToggle?: () => void;
}

const getNotificationConfig = (type: string) => {
  switch (type) {
    case 'meeting_booked':
    case 'old_lead_reactivation':
      return { icon: Calendar, color: 'text-success', bg: 'bg-success-bg ', border: 'border-success-border ' };
    case 'facebook_lead_activity':
    case 'old_lead_facebook_reactivation':
      return { icon: Facebook, color: 'text-info', bg: 'bg-info-bg ', border: 'border-info-border ' };
    case 'new_lead_created':
      return { icon: UserPlus, color: 'text-brand', bg: 'bg-brand-soft ', border: 'border-brand-soft ' };
    case 'platform_modal':
    case 'platform_broadcast':
      return { icon: Megaphone, color: 'text-brand', bg: 'bg-brand-soft ', border: 'border-brand-soft ' };
    case 'email_opened':
      return { icon: Mail, color: 'text-purple', bg: 'bg-purple-bg ', border: 'border-purple ' };
    case 'email_clicked':
      return { icon: MousePointerClick, color: 'text-info', bg: 'bg-info-bg ', border: 'border-info-border ' };
    default:
      return { icon: Bell, color: 'text-text-secondary', bg: 'bg-secondary', border: 'border-border' };
  }
};

export function NotificationItem({ notification: n, onMarkRead, onDelete, isSelected, onSelectToggle }: NotificationItemProps) {
  const config = getNotificationConfig(n.type);
  return (
    <div
      className={cn(
 "group relative p-5 transition-all duration-300 border-b border-border",
        n.is_read
          ? "bg-card hover:bg-muted"
          : "bg-info-bg ",
        isSelected && "bg-info-bg "
      )}
    >
      <div className="flex items-start gap-3">
        <div 
          onClick={onSelectToggle}
          className={cn(
 "shrink-0 h-10 w-10 rounded-full flex items-center justify-center border transition-all duration-300 shadow-sm cursor-pointer",
            isSelected 
              ? "bg-info border-info text-white" 
              : cn(config.bg, config.border, config.color)
          )}
        >
          {isSelected ? <Check className="h-5 w-5" /> : <config.icon className="h-4 w-4" />}
        </div>
        
        <div className="flex-1 min-w-0 pr-4 sm:pr-6">
          <div className="flex items-start justify-between gap-2 flex-wrap sm:flex-nowrap">
            <p className={cn("text-[13px] font-bold break-words leading-tight flex-1 min-w-[120px]", n.is_read ? "text-foreground" : "text-info ")}>
              {n.title}
            </p>
            <span className="shrink-0 text-[11px] font-medium text-text-tertiary ml-2">
              {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
            </span>
          </div>
          
          <p className="text-[12px] text-text-secondary mt-1.5 leading-relaxed break-words line-clamp-2">
            {n.message}
          </p>

          {/* Metadata / Days Ago badge */}
          {n.data?.days_since_creation !== undefined && (
            <div className="mt-2.5 flex items-center gap-1.5">
               <div className="h-1.5 w-1.5 rounded-full bg-[var(--crm-text-tertiary)]" />
               <p className="text-[9px] font-bold text-text-tertiary uppercase tracking-widest">
                 CREATED {Math.round(n.data.days_since_creation)} DAYS AGO
               </p>
            </div>
          )}

          {/* Actions Row */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {n.lead && (
              <Link href={`/leads?id=${n.lead.id}`}>
                <Button variant="outline" className="h-7 px-2.5 text-[10px] font-bold uppercase tracking-widest bg-card border-border text-foreground hover:bg-secondary transition-all rounded-lg gap-1.5">
                  View Lead <ChevronRight className="h-3 w-3" />
                </Button>
              </Link>
            )}
            {!n.is_read && (
              <Button
                variant="outline"
                onClick={() => onMarkRead([n.id])}
                className="h-7 px-2.5 text-[10px] font-bold uppercase tracking-widest bg-card border-border text-foreground hover:bg-secondary rounded-lg gap-1.5 transition-all"
              >
                <Check className="h-3.5 w-3.5 text-info" /> Mark Read
              </Button>
            )}
            <div className="flex-1" />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(n.id)}
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-all text-text-secondary hover:text-destructive hover:bg-destructive-bg rounded-lg"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Unread dot */}
      {!n.is_read && (
        <div className="absolute top-5 right-5 h-2 w-2 bg-info rounded-full shadow-sm" />
      )}
    </div>
  );
}
