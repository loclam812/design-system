import { classTokens, utilityOf } from '../class-names.mjs'
import { colorTokens } from '../tokens.mjs'

export const PALETTE_FAMILIES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet',
  'purple', 'fuchsia', 'pink', 'rose', 'slate', 'gray', 'zinc', 'neutral', 'stone', 'mauve', 'olive', 'mist', 'taupe',
]

const COLOR_UTILITY = /^(?:bg|text|border(?:-[xytrblse])?|ring|outline|fill|stroke|from|via|to|divide|placeholder|caret|accent|decoration|shadow)-(.+?)(?:\/\d+)?$/
const PALETTE_COLOR = new RegExp(`^(?:white|black|(?:${PALETTE_FAMILIES.join('|')})-(?:50|[1-9]00|950))$`)
const RAW_CSS_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Use theme colour tokens instead of Tailwind palette colours or raw CSS colours.' },
    schema: [],
    messages: {
      palette: '"{{value}}" is not a theme colour. Use a colour token from the token line in AGENTS.md (for example bg-primary, text-fg-muted).',
    },
  },
  create(context) {
    const tokens = colorTokens()
    return {
      JSXAttribute(node) {
        for (const { token, node: at } of classTokens(node)) {
          const color = COLOR_UTILITY.exec(utilityOf(token))?.[1]
          if (color && PALETTE_COLOR.test(color) && !tokens.has(color)) context.report({ node: at, messageId: 'palette', data: { value: token } })
        }
        if (node.name.name !== 'style' || node.value?.expression?.type !== 'ObjectExpression') return
        for (const property of node.value.expression.properties) {
          const value = property.type === 'Property' && property.value.type === 'Literal' ? property.value.value : undefined
          if (typeof value === 'string' && RAW_CSS_COLOR.test(value)) context.report({ node: property.value, messageId: 'palette', data: { value } })
        }
      },
    }
  },
}
