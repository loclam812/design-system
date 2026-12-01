import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describeElement, traceSlot } from './trace'

const root = join(__dirname, '../../../..')

describe('traceSlot', () => {
  it.each(['card', 'card-header', 'card-title', 'badge', 'label', 'date-picker-trigger', 'time-picker-trigger', 'button'])(
    'traces %s to a library folder that exists, with a rule',
    (slot) => {
      const trace = traceSlot(slot)!
      expect(existsSync(join(root, trace.source))).toBe(true)
      expect(trace.rule).toBeTruthy()
    },
  )

  it('names the component behind a sub-part', () => {
    expect(traceSlot('date-picker-trigger')?.component).toBe('DatePicker')
    expect(traceSlot('card-header')?.component).toBe('CardHeader')
  })

  it('finds nothing for a slot the library does not own', () => {
    expect(traceSlot('made-up')).toBeUndefined()
  })
})

describe('describeElement', () => {
  it('shows the tag and the first three classes', () => {
    const element = document.createElement('div')
    element.className = 'mt-2 text-[19px] font-bold extra'
    expect(describeElement(element)).toBe('<div class="mt-2 text-[19px] font-bold">')
  })
})
