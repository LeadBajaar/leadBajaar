import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { MessageSquare, ExternalLink, ListFilter } from 'lucide-react';
import { MessageNodeData } from '@/types/nodes';
import { cn } from '@/lib/utils';

function MessageNode({ data, selected }: { data: MessageNodeData; selected?: boolean }) {
  const renderContent = () => {
    switch (data.messageType) {
      case 'cta_url':
        return (
          <div className="space-y-2">
            {data.ctaUrl?.header && (
              <div className="text-xs font-bold text-foreground ">{data.ctaUrl.header}</div>
            )}
            <div className="text-xs text-text-tertiary leading-relaxed whitespace-pre-wrap">{data.ctaUrl?.body}</div>
            {data.ctaUrl?.footer && (
              <div className="text-[10px] text-text-tertiary ">{data.ctaUrl.footer}</div>
            )}
            {data.ctaUrl?.button && (
              <div className="relative mt-2">
                <div className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-success-bg text-success border border-success-border text-[11px] font-semibold">
                  <span>{data.ctaUrl.button.display_text}</span>
                  <ExternalLink className="h-3 w-3" />
                </div>
                <Handle
                  type="source"
                  position={Position.Right}
                  id="button-cta"
                  className="!w-2.5 !h-2.5 !bg-success !border-2 !border-white dark:!border-border"
                  style={{ right: -6, top: '50%' }}
                />
              </div>
            )}
          </div>
        );

      case 'template':
        return (
          <div className="space-y-2">
            <div className="text-xs text-foreground whitespace-pre-wrap leading-relaxed">
              {data.content || 'Template Message'}
            </div>
            {data.buttons && data.buttons.length > 0 && (
              <div className="flex flex-col gap-1.5 mt-2">
                {data.buttons.map((button) => (
                  <div key={button.id} className="relative">
                    <div className="w-full text-center py-1 px-2.5 rounded-lg bg-muted border border-border text-[11px] font-medium text-foreground ">
                      {button.text}
                    </div>
                    <Handle
                      type="source"
                      position={Position.Right}
                      id={`button-${button.id}`}
                      className="!w-2.5 !h-2.5 !bg-info !border-2 !border-white dark:!border-border"
                      style={{ right: -6, top: '50%' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default: // text message
        return (
          <div className="space-y-2">
            {data.media_url && (
              <div className="mb-2 w-full rounded-md overflow-hidden border border-border bg-muted flex items-center justify-center min-h-[100px]">
                {data.media_type === 'video' ? (
                  <video src={data.media_url} controls className="w-full h-auto max-h-[140px] object-cover" />
                ) : data.media_type === 'audio' ? (
                  <audio src={data.media_url} controls className="w-full h-8" />
                ) : data.media_type === 'document' ? (
                  <a href={data.media_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 w-full justify-center hover:bg-muted transition-colors">
                    <span className="font-medium underline text-xs text-info">Download Document</span>
                  </a>
                ) : (
                  <img src={data.media_url} alt="Media message" className="w-full h-auto max-h-[140px] object-cover" loading="lazy" />
                )}
              </div>
            )}
            <div className="text-xs text-foreground whitespace-pre-wrap leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar">
              {data.content || (!data.media_url && <span className="text-text-tertiary ">No message content set...</span>)}
            </div>
            {data.buttons && data.buttons.length > 0 && (
              <div className="flex flex-col gap-1.5 mt-2">
                {data.buttons.map((button) => (
                  <div key={button.id} className="relative">
                    <div className="w-full text-center py-1 px-2.5 rounded-lg bg-muted border border-border text-[11px] font-medium text-foreground ">
                      {button.text}
                    </div>
                    <Handle
                      type="source"
                      position={Position.Right}
                      id={`button-${button.id}`}
                      className="!w-2.5 !h-2.5 !bg-info !border-2 !border-white dark:!border-border"
                      style={{ right: -6, top: '50%' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div
      className={cn(
 'w-[270px] rounded-xl bg-card border transition-all duration-200 shadow-sm select-none',
        selected
          ? 'border-brand ring-2 shadow-md'
          : 'border-border hover:border-border '
      )}
    >
      {/* Top Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-text-secondary dark:!bg-text-secondary !border-2 !border-white dark:!border-border"
      />

      {/* Header Banner */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-muted border-b border-border rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-info-bg border border-info-border flex items-center justify-center text-info ">
            <MessageSquare className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-foreground truncate max-w-[140px]">
            {data.label || 'Message'}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-text-secondary bg-secondary px-2 py-0.5 rounded-full uppercase tracking-wider">
          {data.messageType || 'Text'}
        </span>
      </div>

      {/* Message Bubble Body */}
      <div className="p-3.5 bg-card rounded-b-2xl">
        <div className="p-2.5 rounded-xl bg-muted dark:bg-[var(--crm-bg)] border border-border shadow-2xs">
          {renderContent()}
        </div>
      </div>

      {/* Bottom Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="main"
        className="!w-3 !h-3 !bg-brand dark:!bg-brand-soft !border-2 !border-white dark:!border-border transition-transform hover:!scale-125"
      />
    </div>
  );
}

export default memo(MessageNode);
