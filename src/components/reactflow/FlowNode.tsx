import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlowNodeData {
  label: string;
  content: string;
  trigger?: string;
}

function FlowNode({ data, selected }: { data: FlowNodeData; selected?: boolean }) {
  return (
    <div
      className={cn(
 'w-[270px] rounded-xl bg-card border transition-all duration-200 shadow-sm select-none',
        selected
          ? 'border-brand ring-2 shadow-md'
          : 'border-border hover:border-border '
      )}
    >
      {/* Header Banner */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-brand rounded-t-xl text-white">
        <div className="flex items-center gap-2">
           <div className="w-6 h-6 rounded-md bg-card flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white/80" />
          </div>
          <span className="text-xs font-bold tracking-tight truncate max-w-[150px]">
            {data.label || 'Trigger'}
          </span>
        </div>
        <span className="text-[10px] font-semibold bg-card px-2 py-0.5 rounded-full uppercase tracking-wider">
          Start
        </span>
      </div>

      {/* Body Content */}
      <div className="p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-text-secondary ">Trigger Keyword</span>
          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-brand-soft text-brand border border-brand ">
            {data.trigger || 'message'}
          </span>
        </div>

        {data.content && (
          <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2">
            {data.content}
          </p>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-brand dark:!bg-brand-soft !border-2 !border-white dark:!border-border transition-transform hover:!scale-125"
      />
    </div>
  );
}

export default memo(FlowNode);
