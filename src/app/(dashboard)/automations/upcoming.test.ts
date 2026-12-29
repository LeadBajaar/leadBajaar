import { upcomingSteps } from './upcoming'

const wait = (id: string, next: string | null, config: any = { amount: 1, unit: 'days' }) => ({ id, type: 'wait' as const, config, next })
const send = (id: string, next: string | null) => ({ id, type: 'send_whatsapp' as const, config: {}, next })
const run = { status: 'waiting' as const, wake_at: '2026-12-28T10:00:00Z', current_node_id: 'd1', context: null }

describe('upcomingSteps', () => {
  it('times each message by the waits between them', () => {
    const nodes = [send('d1', 'w1'), wait('w1', 'd2'), send('d2', 'w2'), wait('w2', 'd3'), send('d3', null)]
    const { steps } = upcomingSteps(run, { nodes })
    expect(steps.map((s) => s.at?.toISOString())).toEqual(['2026-12-28T10:00:00.000Z', '2026-12-29T10:00:00.000Z', '2026-12-30T10:00:00.000Z'])
  })

  it('names a wait it cannot time, and stops timing after it', () => {
    const nodes = [send('d1', 'w1'), wait('w1', 'd2', { mode: 'time_of_day', time: '10:00' }), send('d2', null)]
    const { steps } = upcomingSteps(run, { nodes })
    expect(steps[0].at).not.toBeNull()
    expect(steps[1].at).toBeNull()
    expect(steps[1].waitingFor).toMatchObject({ mode: 'time_of_day' })
  })

  it('stops at a split, which depends on the lead', () => {
    const nodes = [send('d1', 'c'), { id: 'c', type: 'if_else' as const, config: {}, next: 'a', else: 'b' }, send('a', null), send('b', null)]
    const result = upcomingSteps(run, { nodes })
    expect(result.steps).toHaveLength(1)
    expect(result.split).toBe(true)
  })

  it('lists nothing for a run that is not waiting, or a test', () => {
    const nodes = [send('d1', null)]
    expect(upcomingSteps({ ...run, status: 'completed' }, { nodes }).steps).toEqual([])
    expect(upcomingSteps({ ...run, context: { test: true } }, { nodes }).steps).toEqual([])
  })
})
