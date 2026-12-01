import { catalog } from '../catalog/catalog'
import rules from '../generated/rules.json'

export interface Trace {
  component: string
  source: string
  rule?: string
}

const pascal = (slug: string) => slug.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('')
const ruleOf = (name: string) => (rules as Record<string, string[]>)[name]?.[0]

/** Maps a `data-slot` to the library component that rendered it, its folder and its first rule. */
export function traceSlot(slot: string): Trace | undefined {
  const parts = slot.split('-')
  for (let length = parts.length; length > 0; length--) {
    const component = pascal(parts.slice(0, length).join('-'))
    const entry = catalog.find((item) => item.exports.includes(component))
    if (entry) {
      return { component, source: `packages/design-system/src/components/${entry.slug}/`, rule: ruleOf(component) ?? ruleOf(entry.exports[0]!) }
    }
  }
  return undefined
}

/** What a freehand element offers a tracer: its tag and first classes, and nothing to follow. */
export function describeElement(element: Element) {
  const classes = [...element.classList].slice(0, 3).join(' ')
  return `<${element.tagName.toLowerCase()}${classes ? ` class="${classes}"` : ''}>`
}
