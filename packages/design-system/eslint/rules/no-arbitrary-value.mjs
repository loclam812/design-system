import { WRAPPERS, classVisitors, staticText, styleProperties, utilityOf, variantsOf } from '../class-names.mjs'
import { motionVariables, tokenNames } from '../tokens.mjs'

const MOTION_REFERENCE = /^(duration|ease)-\((--(?:duration|ease)-[a-z0-9-]+)\)$/

const SCALED_PROPERTY = /^(?:(?:padding|margin)(?:[A-Z]\w*)?|fontSize|gap|borderRadius)$/
const TOKEN_REFERENCE = /^var\(--[\w-]+\)$/

// `none` and `full` are not theme steps in Tailwind, so they are never reported.
const STEP = /^(?:(text)|(rounded)(?:-(?:t|r|b|l|s|e|tl|tr|bl|br|ss|se|ee|es))?|(shadow))-([a-z0-9]+)(?:\/.*)?$/
const DEFAULT_STEPS = {
  text: /^(?:xs|sm|base|lg|xl|[2-9]xl)$/,
  radius: /^(?:xs|sm|md|lg|xl|[234]xl)$/,
  shadow: /^(?:2xs|xs|sm|md|lg|xl|2xl|inner)$/,
}

const isBracketed = (part) => part.includes('[') || part.includes('-(')

function isDefaultStep(token, themeSteps) {
  const match = STEP.exec(utilityOf(token))
  if (!match) return false
  const namespace = match[1] ?? (match[2] ? 'radius' : 'shadow')
  return DEFAULT_STEPS[namespace].test(match[4]) && !themeSteps[namespace].has(match[4])
}

function literal(node) {
  if (WRAPPERS.has(node.type)) return literal(node.expression)
  if (node.type === 'UnaryExpression' && node.operator === '-') {
    const value = literal(node.argument)
    return typeof value === 'number' ? -value : undefined
  }
  const value = staticText(node)
  return typeof value === 'number' || typeof value === 'string' ? value : undefined
}

function isMotionToken(token, variables) {
  const match = MOTION_REFERENCE.exec(utilityOf(token))
  return Boolean(match) && match[2].startsWith(`--${match[1]}-`) && variables.has(match[2])
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Use theme tokens or the Tailwind spacing scale instead of arbitrary values and default type, radius and shadow steps.' },
    schema: [],
    messages: {
      arbitrary: '"{{token}}" is an arbitrary value. Use a theme token, or the Tailwind default scale for spacing (see the token line in AGENTS.md).',
      step: '"{{token}}" is a Tailwind default step, not a theme token. Use a theme token (see the token line in AGENTS.md).',
    },
  },
  create(context) {
    const motion = motionVariables()
    const themeSteps = { text: tokenNames('text'), radius: tokenNames('radius'), shadow: tokenNames('shadow') }
    const classes = classVisitors(context, ({ token, node }) => {
      // A bracketed variant such as data-[state=open]: is a selector, not a value; one that starts with [ is hand-written CSS.
      const handWritten = variantsOf(token).some((variant) => variant.startsWith('['))
      if (handWritten || (isBracketed(utilityOf(token)) && !isMotionToken(token, motion))) context.report({ node, messageId: 'arbitrary', data: { token } })
      else if (isDefaultStep(token, themeSteps)) context.report({ node, messageId: 'step', data: { token } })
    })
    return {
      ...classes,
      JSXAttribute(node) {
        classes.JSXAttribute(node)
        for (const { key, value } of styleProperties(node)) {
          const text = literal(value)
          if (text !== undefined && !TOKEN_REFERENCE.test(text) && SCALED_PROPERTY.test(key)) context.report({ node: value, messageId: 'arbitrary', data: { token: `${key}: ${text}` } })
        }
      },
    }
  },
}
