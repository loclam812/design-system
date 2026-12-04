import { classTokens, utilityOf } from '../class-names.mjs'
import { motionVariables } from '../tokens.mjs'

const MOTION_REFERENCE = /^(duration|ease)-\((--(?:duration|ease)-[a-z0-9-]+)\)$/

function isMotionToken(token, variables) {
  const match = MOTION_REFERENCE.exec(utilityOf(token))
  return Boolean(match) && match[2].startsWith(`--${match[1]}-`) && variables.has(match[2])
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Use theme tokens or the Tailwind default scale instead of arbitrary values.' },
    schema: [],
    messages: {
      arbitrary: '"{{token}}" is an arbitrary value. Use a theme token or the Tailwind default scale (see the token line in AGENTS.md).',
    },
  },
  create(context) {
    const motion = motionVariables()
    return {
      JSXAttribute(node) {
        for (const { token, node: at } of classTokens(node)) {
          if ((token.includes('[') || token.includes('-(')) && !isMotionToken(token, motion)) context.report({ node: at, messageId: 'arbitrary', data: { token } })
        }
      },
    }
  },
}
