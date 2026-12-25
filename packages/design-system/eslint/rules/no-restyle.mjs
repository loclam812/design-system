import { classTokens, once, utilityOf } from '../class-names.mjs'

const LAYOUT = [
  'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me', 'mbs', 'mbe',
  'w', 'min-w', 'max-w', 'h', 'min-h', 'max-h', 'size',
  'flex', 'grow', 'shrink', 'basis', 'order', 'self', 'justify-self', 'place-self',
  'col-span', 'col-start', 'col-end', 'row-span', 'row-start', 'row-end',
  'hidden', 'block', 'inline', 'relative', 'absolute', 'sticky', 'fixed',
  'inset', 'top', 'bottom', 'start', 'end', 'z',
  'grid', 'gap', 'justify', 'items', 'content', 'place-items', 'place-content', '@container',
  'overflow', 'truncate', 'sr-only', 'not-sr-only', 'invisible', 'visible', 'aspect', 'whitespace',
  'text-left', 'text-center', 'text-right', 'text-start', 'text-end',
]
const matches = (utility, name) =>
  !/^inset-(?:ring|shadow)(?:-|$)/.test(utility) && (utility === name || utility.startsWith(`${name}-`) || (name === '@container' && utility.startsWith('@container/')))

function isAllowed(utility, allow) {
  const plain = utility.replace(/^-/, '')
  if (LAYOUT.some((name) => matches(plain, name))) return true
  return allow.some((entry) => (entry.endsWith('-') ? utility.startsWith(entry) : utility === entry))
}

export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Use className on baseplate-ui components for layout only, and no style prop.' },
    schema: [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: {
      style: '"style" restyles <{{component}}>. Use className for layout only; style through theme tokens or ask for a component variant.',
      restyle: '"{{token}}" restyles <{{component}}>. Use className for layout only; style through theme tokens or ask for a component variant.',
    },
  },
  create(context) {
    const allow = context.options[0]?.allow ?? []
    const components = new Set()
    const namespaces = new Set()
    const fresh = once()

    function componentName(name) {
      if (name.type === 'JSXIdentifier') return components.has(name.name) ? name.name : undefined
      if (name.type === 'JSXMemberExpression' && name.object.type === 'JSXIdentifier' && namespaces.has(name.object.name)) {
        return `${name.object.name}.${name.property.name}`
      }
      return undefined
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'baseplate-ui') return
        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
          else components.add(specifier.local.name)
        }
      },
      JSXOpeningElement(node) {
        const component = componentName(node.name)
        if (!component) return
        for (const attribute of node.attributes) {
          if (attribute.type === 'JSXAttribute' && attribute.name.name === 'style' && !allow.includes('style')) {
            context.report({ node: attribute, messageId: 'style', data: { component } })
          }
          for (const { token, node: at } of fresh(classTokens(attribute, context.sourceCode))) {
            if (!isAllowed(utilityOf(token), allow)) context.report({ node: at, messageId: 'restyle', data: { token, component } })
          }
        }
      },
    }
  },
}
