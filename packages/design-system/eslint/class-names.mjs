const CLASS_HELPERS = new Set(['cn', 'clsx', 'cva', 'twMerge', 'twJoin'])

const CLASS_ATTRIBUTE = /^(?:className|\w+ClassName)$/

function split(text, node, { dropFirst = false, dropLast = false } = {}) {
  const parts = text.split(/(\s+)/)
  const tokens = []
  parts.forEach((part, index) => {
    if (!part || /^\s+$/.test(part)) return
    if (dropFirst && index === 0) return
    if (dropLast && index === parts.length - 1) return
    tokens.push({ token: part, node })
  })
  return tokens
}

function fromTemplate(node, helper) {
  return [
    ...node.quasis.flatMap((quasi, index) =>
      split(quasi.value.cooked ?? '', node, { dropFirst: index > 0, dropLast: index < node.quasis.length - 1 }),
    ),
    ...node.expressions.flatMap((expression) => fromValue(expression, helper)),
  ]
}

function fromValue(node, helper) {
  if (!node) return []
  switch (node.type) {
    case 'Literal':
      return typeof node.value === 'string' ? split(node.value, node) : []
    case 'TemplateLiteral':
      return fromTemplate(node, helper)
    case 'TaggedTemplateExpression':
      return fromTemplate(node.quasi, helper)
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
    case 'TSTypeAssertion':
      return fromValue(node.expression, helper)
    case 'ArrayExpression':
      return node.elements.flatMap((element) => fromValue(element, helper))
    case 'ObjectExpression':
      return node.properties.flatMap((property) => {
        if (property.type !== 'Property') return []
        const key = helper !== 'cva' && property.key.type === 'Literal' && typeof property.key.value === 'string'
          ? split(property.key.value, property.key)
          : []
        return [...key, ...fromValue(property.value, helper)]
      })
    case 'ConditionalExpression':
      return [...fromValue(node.consequent, helper), ...fromValue(node.alternate, helper)]
    case 'LogicalExpression':
      return [...fromValue(node.left, helper), ...fromValue(node.right, helper)]
    case 'CallExpression':
      return fromCall(node)
    default:
      return []
  }
}

function fromCall(node) {
  const { callee } = node
  const name = callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' ? callee.property.name : undefined
  return CLASS_HELPERS.has(name) ? node.arguments.flatMap((argument) => fromValue(argument, name)) : []
}

export function classTokens(attribute) {
  if (attribute.type !== 'JSXAttribute' || !CLASS_ATTRIBUTE.test(attribute.name.name) || !attribute.value) return []
  return fromValue(attribute.value.type === 'JSXExpressionContainer' ? attribute.value.expression : attribute.value)
}

function parts(token) {
  const result = []
  let depth = 0
  let start = 0
  for (let i = 0; i < token.length; i++) {
    const char = token[i]
    if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    else if (char === ':' && depth === 0) {
      result.push(token.slice(start, i))
      start = i + 1
    }
  }
  result.push(token.slice(start))
  return result
}

export function utilityOf(token) {
  return parts(token).at(-1).replace(/^!|!$/g, '')
}

export function variantsOf(token) {
  return parts(token).slice(0, -1)
}
