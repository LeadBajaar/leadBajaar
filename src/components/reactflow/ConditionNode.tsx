import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConditionNodeData {
  label: string;
  content?: string;
  condition?: string;
}

function ConditionNode({ data, selected }: { data: ConditionNodeData; selected?: boolean }) {
  return (
    <div
      className={cn(
 'w-[250px] rounded-xl bg-card border transition-all duration-200 shadow-sm select-none',
        selected
          ? 'border-warning ring-2 ring-border  shadow-md'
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
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-warning-bg border-b border-warning-border rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-warning-bg flex items-center justify-center text-warning ">
            <GitBranch className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-foreground truncate max-w-[140px]">
            {data.label || 'Condition'}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-warning bg-warning-bg px-2 py-0.5 rounded-full uppercase tracking-wider">
          Branch
        </span>
      </div>

      {/* Body Content */}
      <div className="p-3 text-xs text-text-tertiary ">
        <div className="font-mono text-[11px] bg-muted p-2 rounded-lg border border-border ">
          {data.condition || data.content || 'If message matches...'}
        </div>
      </div>

      {/* Handles */}
      <div className="relative flex justify-between px-4 pb-2 text-[10px] font-bold text-text-tertiary">
        <span>True</span>
        <span>False</span>
        <Handle
          type="source"
          position={Position.Bottom}
          id="true"
          className="!w-3 !h-3 !bg-success !border-2 !border-white dark:!border-border !left-[25%]"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          id="false"
          className="!w-3 !h-3 !bg-destructive !border-2 !border-white dark:!border-border !left-[75%]"
        />
      </div>
    </div>
  );
}

export default memo(ConditionNode);
