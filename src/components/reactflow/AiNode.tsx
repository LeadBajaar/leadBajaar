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
        'group relative w-[280px] rounded-xl bg-white dark:bg-slate-900 shadow-sm border transition-all duration-200',
        selected
          ? 'border-purple-500 ring-2 ring-purple-500/20 shadow-md'
          : 'border-purple-200/90 dark:border-purple-900/60 hover:border-purple-400 hover:shadow-md'
      )}
    >
      {/* Target handle from previous step */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-purple-600 !border-2 !border-white dark:!border-slate-900 transition-transform group-hover:scale-125"
      />

      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-purple-100 dark:border-purple-950/60 bg-gradient-to-r from-purple-50/80 via-indigo-50/40 to-transparent dark:from-purple-950/30 dark:via-indigo-950/20 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-sm shadow-purple-500/20">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
            {data.label || 'AI Agent'}
          </span>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 px-1.5 py-0"
        >
          AI Response
        </Badge>
      </div>

      {/* Body Content */}
      <div className="p-3.5 space-y-2.5">
        <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed whitespace-pre-wrap bg-slate-50/80 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
          {systemPrompt ? (
            systemPrompt
          ) : (
            <span className="text-slate-400 italic">Configure system instructions & business knowledge...</span>
          )}
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {data.knowledge_base && (
            <div className="flex items-center gap-1 text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-900">
              <BookOpen className="w-2.5 h-2.5" />
              <span>KB Attached</span>
            </div>
          )}
          {data.fallback_message && (
            <div className="flex items-center gap-1 text-[10px] bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-100 dark:border-amber-900">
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
        className="!w-3 !h-3 !bg-purple-600 !border-2 !border-white dark:!border-slate-900 transition-transform group-hover:scale-125"
      />
    </div>
  );
}

export default memo(AiNode);
