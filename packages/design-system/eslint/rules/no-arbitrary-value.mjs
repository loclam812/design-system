import { classTokens } from '../class-names.mjs'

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
    return {
      JSXAttribute(node) {
        for (const { token, node: at } of classTokens(node)) {
          if (token.includes('[') || token.includes('-(')) context.report({ node: at, messageId: 'arbitrary', data: { token } })
        }
      },
    }
  },
}
