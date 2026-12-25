const CLASS_HELPERS = new Set(['cn', 'clsx', 'cva', 'twMerge', 'twJoin'])

const CLASS_ATTRIBUTE = /^(?:className|\w+ClassName)$/

function split(text, node, { dropFirst = false, dropLast = false } = {}) {
  const parts = text.split(/(\s+)/)
  const tokens = []
  parts.forEach((part, index) => {
    if (!part || /^\s+$/.test(part)) return
    if (dropFirst && index === 0) return
    if (dropLast && index === parts.length - 1) return
    tokens.push({ token: part, node, index })
  })
  return tokens
}

export const WRAPPERS = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion', 'ChainExpression'])

const isReference = (node) => node?.type === 'Identifier' || node?.type === 'MemberExpression' || (node?.type === 'ChainExpression' && isReference(node.expression))

const helperName = ({ callee }) => (callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' ? callee.property.name : undefined)

const keyName = (property) => (property.computed ? property.key.value : (property.key.name ?? property.key.value))

// The values an expression can take, through its ternary and logical branches.
export function branches(node) {
  if (!node) return []
  if (WRAPPERS.has(node.type) || node.type === 'JSXExpressionContainer') return branches(node.expression)
  if (node.type === 'ConditionalExpression') return [...branches(node.consequent), ...branches(node.alternate)]
  if (node.type !== 'LogicalExpression') return [node]
  // The left side of && is a condition, not a value.
  return node.operator === '&&' ? branches(node.right) : [...branches(node.left), ...branches(node.right)]
}

export function staticText(node) {
  if (node.type === 'Literal') return node.value
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0].value.cooked
  return undefined
}

export function styleProperties(attribute) {
  if (attribute.name.name !== 'style') return []
  return objectProperties(attribute.value).map((property) => ({ key: property.computed ? undefined : (property.key.name ?? property.key.value), value: property.value }))
}

const objectProperties = (node) =>
  branches(node)
    .flatMap((object) => (object.type === 'ObjectExpression' ? object.properties : []))
    .flatMap((property) => (property.type === 'SpreadElement' ? objectProperties(property.argument) : [property]))

function constValue(node, scopes) {
  for (let scope = scopes.sourceCode?.getScope(node); scope; scope = scope.upper) {
    const variable = scope.set.get(node.name)
    if (!variable) continue
    const [def] = variable.defs
    return def?.type === 'Variable' && def.parent.kind === 'const' && def.node.id.type === 'Identifier' ? def.node.init : undefined
  }
  return undefined
}

// The expressions a same-file const or a member of one can stand for.
function deref(node, ctx) {
  if (!node || ctx.visiting.has(node)) return []
  if (WRAPPERS.has(node.type)) return deref(node.expression, ctx)
  if (node.type !== 'Identifier' && node.type !== 'MemberExpression') return [node]
  ctx.visiting.add(node)
  const values = node.type === 'Identifier' ? deref(constValue(node, ctx), ctx) : members(node, ctx).flatMap((value) => deref(value, ctx))
  ctx.visiting.delete(node)
  return values
}

function members({ object, property, computed }, ctx) {
  const key = computed ? (property.type === 'Literal' ? String(property.value) : undefined) : property.name
  return deref(object, ctx).flatMap((target) => {
    if (target.type === 'ArrayExpression') return key === undefined ? target.elements.filter(Boolean) : [target.elements[key]].filter(Boolean)
    if (target.type !== 'ObjectExpression') return []
    return target.properties.filter((p) => p.type === 'Property' && (key === undefined || String(keyName(p)) === key)).map((p) => p.value)
  })
}

function fromTemplate(node, helper, ctx) {
  const text = node.quasis.map((quasi) => quasi.value.cooked ?? '')
  return [
    ...node.quasis.flatMap((quasi, index) =>
      split(text[index], node, { dropFirst: index > 0, dropLast: index < node.quasis.length - 1 })
        // Every quasi shares the template node, so the quasi number keeps once() keys apart.
        .map((token) => ({ ...token, index: `${index}.${token.index}` })),
    ),
    ...node.expressions.flatMap((expression, index) => {
      const glued = /\S$/.test(text[index]) || /^\S/.test(text[index + 1])
      return glued && isReference(expression) ? [] : fromValue(expression, helper, ctx)
    }),
  ]
}

function fromValue(node, helper, ctx) {
  if (!node) return []
  switch (node.type) {
    case 'Literal':
      return typeof node.value === 'string' ? split(node.value, node) : []
    case 'TemplateLiteral':
      return fromTemplate(node, helper, ctx)
    case 'TaggedTemplateExpression':
      return fromTemplate(node.quasi, helper, ctx)
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
    case 'TSTypeAssertion':
    case 'ChainExpression':
      return fromValue(node.expression, helper, ctx)
    case 'Identifier':
    case 'MemberExpression': {
      if (ctx.condition || ctx.visiting.has(node)) return []
      ctx.visiting.add(node)
      // Only an object handed to a helper by name uses its keys as classes; a map that is indexed does not.
      const tokens = node.type === 'Identifier'
        ? fromValue(constValue(node, ctx), helper ?? 'map', ctx)
        : members(node, ctx).flatMap((value) => fromValue(value, 'map', ctx))
      ctx.visiting.delete(node)
      return tokens
    }
    case 'ArrayExpression':
      return node.elements.flatMap((element) => fromValue(element, helper, ctx))
    case 'ObjectExpression': {
      const clsx = helper !== 'cva' && helper !== 'map'
      return node.properties.flatMap((property) => {
        if (property.type !== 'Property') return []
        const key = clsx && property.key.type === 'Literal' && typeof property.key.value === 'string'
          ? split(property.key.value, property.key)
          : []
        // In clsx object syntax the value is a condition, so a name in it is not a class string.
        return [...key, ...fromValue(property.value, helper, helper && clsx ? { ...ctx, condition: true } : ctx)]
      })
    }
    case 'ConditionalExpression':
      return [...fromValue(node.consequent, helper, ctx), ...fromValue(node.alternate, helper, ctx)]
    case 'LogicalExpression':
      return [
        ...fromValue(node.left, helper, node.operator === '&&' ? { ...ctx, condition: true } : ctx),
        ...fromValue(node.right, helper, ctx),
      ]
    case 'CallExpression':
      return fromCall(node, ctx)
    default:
      return []
  }
}

const classProperties = (node, ctx) =>
  deref(node, ctx).flatMap((target) =>
    target.type === 'ObjectExpression'
      ? target.properties.filter((p) => p.type === 'Property' && ['class', 'className'].includes(keyName(p))).flatMap((p) => fromValue(p.value, 'cva', ctx))
      : [],
  )

function fromCva([base, config], ctx) {
  return [
    ...fromValue(base, 'cva', ctx),
    ...deref(config, ctx).flatMap((target) =>
      (target.properties ?? []).flatMap((property) => {
        if (property.type !== 'Property') return []
        if (keyName(property) === 'variants') return fromValue(property.value, 'cva', ctx)
        if (keyName(property) !== 'compoundVariants') return []
        return deref(property.value, ctx).flatMap((list) => (list.elements ?? []).flatMap((entry) => classProperties(entry, ctx)))
      }),
    ),
  ]
}

function fromCall(node, ctx) {
  const name = helperName(node)
  if (name === 'cva') return fromCva(node.arguments, ctx)
  if (CLASS_HELPERS.has(name)) return node.arguments.flatMap((argument) => fromValue(argument, name, ctx))
  // Calling what cva returned: its own classes, plus the class or className passed in.
  if (ctx.visiting.has(node)) return []
  ctx.visiting.add(node)
  const tokens = deref(node.callee, ctx)
    .filter((target) => target.type === 'CallExpression' && helperName(target) === 'cva')
    .flatMap((target) => [...fromCva(target.arguments, ctx), ...node.arguments.flatMap((argument) => classProperties(argument, ctx))])
  ctx.visiting.delete(node)
  return tokens
}

export function classTokens(attribute, sourceCode) {
  if (attribute.type !== 'JSXAttribute' || !CLASS_ATTRIBUTE.test(attribute.name.name) || !attribute.value) return []
  const value = attribute.value.type === 'JSXExpressionContainer' ? attribute.value.expression : attribute.value
  return fromValue(value, undefined, { sourceCode, visiting: new Set() })
}

// A string reached by more than one path is handed to the rule once.
export function once() {
  const seen = new Set()
  return (tokens) =>
    tokens.filter(({ node, index }) => {
      const key = `${node.range[0]}:${index}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

export function classVisitors(context, check) {
  const fresh = once()
  return {
    JSXAttribute: (node) => fresh(classTokens(node, context.sourceCode)).forEach(check),
    CallExpression(node) {
      if (!CLASS_HELPERS.has(helperName(node))) return
      fresh(fromCall(node, { sourceCode: context.sourceCode, visiting: new Set() })).forEach(check)
    },
  }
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
