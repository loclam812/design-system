import { matching, matchScore } from './match.js'

describe('matchScore', () => {
  // The values cmdk 1.1.1 gave, so that what people find did not change when it left.
  it.each([
    ['Order', 'Order', 1],
    ['Order', 'order', 0.9999],
    ['Reorder stock rules', 'order', 0.1683],
    ['Invoice border settings', 'order', 0.1683],
    ['Dr. Linh Nguyen', 'lngu', 0.80174],
    ['Warehouse North', 'wn', 0.890822],
    ['Warehouse North', 'nw', 0],
    ['order_items/list.ts', 'list', 0.792],
    ['Saxony-Anhalt', 'sa', 0.989901],
    ['Saxony-Anhalt', 'san', 0.890822],
    ['Aabb', 'ab', 0.169643],
    ['Order', 'roder', 0.1],
    ['Berlin', 'berrlin', 0.09999],
    ['Müller', 'muller', 0],
    ['Müller', 'mü', 0.989901],
    ['Order', 'zz', 0],
    ['', 'a', 0],
  ])('scores %j for %j', (text, search, score) => {
    expect(matchScore(text, search)).toBeCloseTo(score, 5)
  })
})

describe('matching', () => {
  const teams = [{ name: 'Reorder desk' }, { name: 'Alpha', group: 'Orders' }, { name: 'Order' }, { name: 'Beta' }]
  const texts = ({ name, group }: { name: string; group?: string }) => (group ? [name, group] : [name])

  it('keeps what fits any of its texts, best first', () => {
    expect(matching(teams, 'order', texts).map(({ name }) => name)).toEqual(['Order', 'Alpha', 'Reorder desk'])
  })

  it('keeps everything as given without a search', () => {
    expect(matching(teams, '', texts)).toBe(teams)
  })
})
