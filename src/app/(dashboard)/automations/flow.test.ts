import { insertStep, newStep, removeStep, splitOf, toDefinition, toFlow, withListAt } from './workflows'

const note = (id: string) => ({ ...newStep('add_note', { body: id }), id })
const split = { ...newStep('if_else'), id: 'if' }

describe('If / else', () => {
  const steps = insertStep([note('a'), note('b')], 1, split)

  it('takes the later steps into its Yes path', () => {
    expect(steps.map((s) => s.id)).toEqual(['a', 'if'])
    expect(splitOf(steps)!.yes!.map((s) => s.id)).toEqual(['b'])
  })

  it('saves both paths and reads them back', () => {
    const flow = { triggers: [], steps: withListAt(steps, 'no', [note('c')]) }
    const definition = toDefinition(flow)

    expect(definition.nodes.map(({ id, next, else: no }) => [id, next, no])).toEqual([['a', 'if', undefined], ['if', 'b', 'c'], ['b', null, undefined], ['c', null, undefined]])
    expect(toFlow(definition).steps).toEqual(flow.steps)
  })

  it('leaves the Yes path behind when removed', () => {
    expect(removeStep(steps, 'if').map((s) => s.id)).toEqual(['a', 'b'])
  })
})

describe('stop settings', () => {
  it('keep every setting, including applying to leads already waiting, through saving and loading', () => {
    const flow = { triggers: [], steps: [note('a')], stopOnReply: true, stopOnStageChange: true, stopsApplyToQueued: true }
    const definition = toDefinition(flow)
    expect(definition).toMatchObject({ stop_on_reply: true, stop_on_stage_change: true, stops_apply_to_queued: true })
    expect(toFlow(definition)).toMatchObject({ stopOnReply: true, stopOnStageChange: true, stopsApplyToQueued: true })
  })

  it('leave the setting out when it is off', () => {
    expect(toDefinition({ triggers: [], steps: [note('a')], stopOnReply: true })).not.toHaveProperty('stops_apply_to_queued')
  })
})
