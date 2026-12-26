import { newTrigger, standardOverlap, stepSummary, TEMPLATES, toDefinition, toFlow, triggerKeys, triggerName, triggerSummary, waitModes, type Options } from './workflows'
import { dataFields } from '@/lib/placeholders'

const options = { eventTypes: [{ value: 'demo', label: 'Demo call' }], sources: [], stages: [] } as unknown as Options
const meeting = (status: string) => ({ type: 'appointment_status' as const, config: { status } })
const template = (name: string) => toFlow(TEMPLATES.find((t) => t.name === name)!.build())
const modes = (...statuses: string[]) => waitModes(statuses.map(meeting)).map((m) => m.value)

describe('meetings', () => {
  it('says the booking event and what happens to the meeting', () => {
    const trigger = { type: 'appointment_status' as const, config: { event_type_id: 'demo', status: 'no_show' } }

    expect(triggerName(trigger)).toBe('Meeting no-show')
    expect(triggerSummary(trigger, options)).toBe('Demo call')
    expect(triggerKeys('appointment_status').map((key) => triggerName(newTrigger(key)))).toHaveLength(5)
  })

  it('offers meeting waits only when every trigger has a meeting', () => {
    expect(modes('booked', 'rescheduled')).toEqual(['duration', 'time_of_day', 'before_start', 'meeting_day', 'after_end'])
    expect(modes('completed')).toEqual(['duration', 'time_of_day', 'after_end'])
    expect(waitModes([meeting('booked'), { type: 'lead_created', config: {} }]).map((m) => m.value)).toEqual(['duration', 'time_of_day'])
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

  it('warns only when a workflow repeats a standard message at once', () => {
    const messages = { events: { booked: { email: true, whatsapp: false } } }
    const flow = (...types: ('send_email' | 'send_whatsapp' | 'wait')[]) => ({
      triggers: [meeting('booked')], steps: types.map((type, i) => ({ id: String(i), type, config: {} })),
    })

    expect(standardOverlap(flow('send_email'), messages)).toHaveLength(1)
    expect(standardOverlap(flow('send_whatsapp'), messages)).toEqual([])
    expect(standardOverlap(flow('wait', 'send_email'), messages)).toEqual([])
  })

  it('names the meeting host on the Notify team card', () => {
    const step = { id: 'a', type: 'notify_team' as const, config: { to: 'host', message: 'Call {{name}}' } }

    expect(stepSummary(step, options)).toBe('Meeting host: Call {{name}}')
  })

  it('offers only the data every run will have', () => {
    const keys = (triggers: Parameters<typeof dataFields>[0], reminds = false) => dataFields(triggers, reminds).map((d) => d.value)

    expect(keys([meeting('booked')], true)).toContain('time_left')
    expect(keys([meeting('booked')])).toContain('host_name')
    expect(keys([meeting('booked'), { type: 'lead_created', config: {} }])).not.toContain('meeting_time')
    expect(keys([{ type: 'whatsapp_message', config: {} }])).toContain('message')
  })
})

describe('waits and triggers for a nurture funnel', () => {
  it('reads a time of day and days before the meeting', () => {
    const wait = (config: Record<string, unknown>) => ({ id: 'w', type: 'wait' as const, config })

    expect(stepSummary(wait({ mode: 'time_of_day', time: '09:00', days: 1 }), options)).toBe('9:00 AM, 1 day later')
    expect(stepSummary(wait({ mode: 'meeting_day', time: '19:00', days: 1 }), options)).toBe('7:00 PM, 1 day before the meeting')
    expect(stepSummary(wait({ mode: 'meeting_day', time: '08:00', days: 0 }), options)).toBe('8:00 AM, on the day of the meeting')
    expect(stepSummary(wait({ mode: 'before_start', amount: 3, unit: 'days' }), options)).toBe('Until 3 days before the meeting')
  })

  it('describes a weekly schedule and the data a payment brings', () => {
    const schedule = { type: 'schedule' as const, config: { frequency: 'weekly', day: 'sunday', time: '10:00', stage: 'Nurture' } }

    expect(triggerSummary(schedule, options)).toBe('Every Sunday at 10:00 AM, Lead stage: Nurture')
    expect(dataFields([{ type: 'payment_received', config: {} }], false).map((d) => d.value)).toContain('payment_amount')
    expect(dataFields([meeting('booked')], false).map((d) => d.value)).toEqual(expect.arrayContaining(['meeting_date', 'meeting_start']))
  })

  it('keeps stop-on-stage-change through a save', () => {
    const flow = toFlow({ triggers: [], start: null, nodes: [], stop_on_stage_change: true })

    expect(flow.stopOnStageChange).toBe(true)
    expect(toFlow(toDefinition(flow)).stopOnStageChange).toBe(true)
  })
})
