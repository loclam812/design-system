import { describe, expect, it } from 'vitest'
import { extractRules } from './extract-rules.mjs'

describe('extractRules', () => {
  it('returns one string per bullet of a Rules block', () => {
    const source = `
/**
 * Rules:
 * - First rule.
 * - Second rule
 *   continued here.
 */
export function Thing() {}
`
    expect(extractRules(source)).toEqual({ Thing: ['First rule.', 'Second rule continued here.'] })
  })

  it('adds no key for a component without Rules', () => {
    const source = `
/** Just a description. */
export function Plain() {}

export const Other = 1
`
    expect(extractRules(source)).toEqual({})
  })

  it('maps a Rules block on an XProps type to the component name', () => {
    const source = `
/**
 * Rules:
 * - Label every input.
 */
export type InputProps = {}
`
    expect(extractRules(source)).toEqual({ Input: ['Label every input.'] })
  })

  it('does not attach a Rules block to a later export', () => {
    const source = `/**
 * Rules:
 * - A rule.
 */
export type FooProps = {}
/** Plain. */
export function Bar() {}`
    expect(extractRules(source)).toEqual({ Foo: ['A rule.'] })
  })
})
