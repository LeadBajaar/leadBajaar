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
