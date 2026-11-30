import { classTokens, utilityOf } from '../class-names.mjs'

const LAYOUT = [
  'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me',
  'w', 'min-w', 'max-w', 'h', 'min-h', 'max-h', 'size',
  'flex', 'grow', 'shrink', 'basis', 'order', 'self', 'justify-self', 'place-self',
  'col-span', 'col-start', 'col-end', 'row-span', 'row-start', 'row-end',
  'hidden', 'block', 'inline', 'relative', 'absolute', 'sticky', 'fixed',
  'inset', 'top', 'right', 'bottom', 'left', 'z',
  'grid', 'gap', 'justify', 'items', 'content', 'place-items', 'place-content', '@container',
  'text-left', 'text-center', 'text-right', 'text-start', 'text-end',
]
// AGENTS.md tells people to drop the EmptyState border inside a Table.
const BUILT_IN_EXCEPTIONS = ['border-0']

const matches = (utility, name) => utility === name || utility.startsWith(`${name}-`)

function isAllowed(utility, allow) {
  const plain = utility.replace(/^-/, '')
  if (LAYOUT.some((name) => matches(plain, name)) || BUILT_IN_EXCEPTIONS.includes(utility)) return true
  return allow.some((entry) => (entry.endsWith('-') ? utility.startsWith(entry) : utility === entry))
}

export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Use className on design-system components for layout only.' },
    schema: [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: {
      restyle: '"{{token}}" restyles <{{component}}>. Use className for layout only; style through theme tokens or ask for a component variant.',
    },
  },
  create(context) {
    const allow = context.options[0]?.allow ?? []
    const components = new Set()
    const namespaces = new Set()

    function componentName(name) {
      if (name.type === 'JSXIdentifier') return components.has(name.name) ? name.name : undefined
      if (name.type === 'JSXMemberExpression' && name.object.type === 'JSXIdentifier' && namespaces.has(name.object.name)) {
        return `${name.object.name}.${name.property.name}`
      }
      return undefined
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'design-system') return
        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
          else components.add(specifier.local.name)
        }
      },
      JSXOpeningElement(node) {
        const component = componentName(node.name)
        if (!component) return
        for (const attribute of node.attributes) {
          for (const { token, node: at } of classTokens(attribute)) {
            if (!isAllowed(utilityOf(token), allow)) context.report({ node: at, messageId: 'restyle', data: { token, component } })
          }
        }
      },
    }
  },
}
