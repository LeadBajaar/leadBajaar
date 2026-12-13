import { TEMPLATES, toFlow, triggerSummary, type Options } from './workflows'

const options = { eventTypes: [{ value: 'demo', label: 'Demo call' }], sources: [], stages: [] } as unknown as Options

describe('meeting triggers', () => {
  it('reads a trigger saved with one time as a list', () => {
    const flow = toFlow({ triggers: [{ type: 'meeting_before', config: { amount: 1, unit: 'days' } }], start: null, nodes: [] })

    expect(flow.triggers[0].config).toEqual({ times: [{ amount: 1, unit: 'days' }] })
  })

  it('says the booking event and every reminder time', () => {
    const trigger = { type: 'meeting_before' as const, config: { event_type_id: 'demo', times: [{ amount: 1, unit: 'days' }, { amount: 10, unit: 'minutes' }] } }

    expect(triggerSummary(trigger, options)).toBe('Demo call, 1 day, 10 minutes before')
  })

  it('has a reminder template with two times', () => {
    const reminder = TEMPLATES.find((t) => t.name === 'Meeting reminder')!.build()

    expect(reminder.triggers![0].config.times).toHaveLength(2)
  })
})
