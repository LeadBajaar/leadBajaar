import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Sparkles, Bot, BookOpen, UserCheck } from 'lucide-react';
import { AiNodeData } from '@/types/nodes';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

function AiNode({ data, selected }: { data: AiNodeData; selected?: boolean }) {
  const systemPrompt = data.system_prompt || data.prompt || '';

  return (
    <div
      className={cn(
 'group relative w-[280px] rounded-xl bg-card shadow-sm border transition-all duration-200',
        selected
          ? 'border-purple ring-2 ring-border  shadow-md'
          : 'border-purple hover:border-purple hover:shadow-md'
      )}
    >
      {/* Target handle from previous step */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-purple !border-2 !border-white dark:!border-border transition-transform group-hover:scale-125"
      />

      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-purple bg-purple-bg rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple text-white flex items-center justify-center shadow-sm ">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-foreground truncate">
            {data.label || 'AI Agent'}
          </span>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] font-medium bg-purple-bg text-purple border-purple px-1.5 py-0"
        >
          AI Response
        </Badge>
      </div>

      {/* Body Content */}
      <div className="p-3.5 space-y-2.5">
        <div className="text-xs text-text-tertiary line-clamp-3 leading-relaxed whitespace-pre-wrap bg-muted p-2 rounded-lg border border-border ">
          {systemPrompt ? (
            systemPrompt
          ) : (
            <span className="text-text-tertiary ">Configure system instructions & business knowledge...</span>
          )}
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {data.knowledge_base && (
            <div className="flex items-center gap-1 text-[10px] bg-brand-soft text-brand px-1.5 py-0.5 rounded border border-brand-soft ">
              <BookOpen className="w-2.5 h-2.5" />
              <span>KB Attached</span>
            </div>
          )}
          {data.fallback_message && (
            <div className="flex items-center gap-1 text-[10px] bg-warning-bg text-warning px-1.5 py-0.5 rounded border border-warning-border ">
              <UserCheck className="w-2.5 h-2.5" />
              <span>Fallback</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Source handle for continuation */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="next"
        className="!w-3 !h-3 !bg-purple !border-2 !border-white dark:!border-border transition-transform group-hover:scale-125"
      />
    </div>
  );
}

export default memo(AiNode);
