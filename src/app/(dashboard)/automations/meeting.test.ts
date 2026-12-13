import { stepSummary, TEMPLATES, toFlow, triggerSummary, waitModes, type Options } from './workflows'

const options = { eventTypes: [{ value: 'demo', label: 'Demo call' }], sources: [], stages: [] } as unknown as Options
const meeting = (status: string) => ({ type: 'appointment_status' as const, config: { status } })
const template = (name: string) => toFlow(TEMPLATES.find((t) => t.name === name)!.build())
const modes = (...statuses: string[]) => waitModes(statuses.map(meeting)).map((m) => m.value)

describe('meetings', () => {
  it('says the booking event and what happens to the meeting', () => {
    const trigger = { type: 'appointment_status' as const, config: { event_type_id: 'demo', status: 'no_show' } }

    expect(triggerSummary(trigger, options)).toBe('Demo call, Lead is marked as a no-show')
  })

  it('offers meeting waits only when every trigger has a meeting', () => {
    expect(modes('booked', 'rescheduled')).toEqual(['duration', 'before_start', 'after_end'])
    expect(modes('completed')).toEqual(['duration', 'after_end'])
    expect(waitModes([meeting('booked'), { type: 'lead_created', config: {} }]).map((m) => m.value)).toEqual(['duration'])
  })

  it('reminds by waiting until before the meeting, twice', () => {
    const { triggers, steps } = template('Meeting reminder')
    const waits = steps.filter((s) => s.type === 'wait')

    expect(triggers).toEqual([meeting('booked')])
    expect(waits.map((w) => stepSummary(w, options))).toEqual(['Until 1 day before the meeting', 'Until 30 minutes before the meeting'])
  })

  it('thanks the lead only for a meeting marked completed', () => {
    const { triggers, steps } = template('Meeting follow-up')

    expect(triggers).toEqual([meeting('completed')])
    expect(steps.map((s) => s.type)).toEqual(['wait', 'send_email'])
    expect(stepSummary(steps[0], options)).toBe('2 hours')
  })
})
