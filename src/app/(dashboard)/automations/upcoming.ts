import type { Config, StepType, WorkflowDefinition, WorkflowRun } from '@/lib/api/workflows.api'

export interface Upcoming { id: string; type: StepType; config: Config; at: Date | null; waitingFor?: Config }

const UNIT_MS: Record<string, number> = { minutes: 60_000, hours: 3_600_000, days: 86_400_000 }

/**
 * What a waiting lead has still to go through, and when. The run waits to do its next step at `wake_at`.
 * A wait of a set length keeps the times exact. A wait for a time of day or a meeting, and a split on a
 * condition, make what follows uncertain: waits are then named instead of timed, and a split ends the list.
 */
export function upcomingSteps(
  run: Pick<WorkflowRun, 'status' | 'wake_at' | 'current_node_id' | 'context'>,
  definition?: Pick<WorkflowDefinition, 'nodes'> | null,
): { steps: Upcoming[]; split: boolean } {
  const steps: Upcoming[] = []
  if (run.status !== 'waiting' || run.context?.test || !definition || !run.current_node_id) return { steps, split: false }

  const nodes = new Map(definition.nodes.map((node) => [node.id, node]))
  let at: Date | null = run.wake_at ? new Date(run.wake_at) : null
  let waitingFor: Config | undefined
  let id: string | null = run.current_node_id

  for (let guard = 0; id && guard < 100; guard++) {
    const node = nodes.get(id)
    if (!node) break
    if (node.type === 'if_else') return { steps, split: true }

    if (node.type === 'wait') {
      const fixed = !node.config.mode || node.config.mode === 'duration'
      if (fixed && at && node.config.amount && UNIT_MS[node.config.unit]) {
        at = new Date(at.getTime() + Number(node.config.amount) * UNIT_MS[node.config.unit])
      } else {
        at = null
        waitingFor = node.config
      }
    } else {
      steps.push({ id: node.id, type: node.type, config: node.config, at, waitingFor: at ? undefined : waitingFor })
    }
    id = node.next
  }

  return { steps, split: false }
}
