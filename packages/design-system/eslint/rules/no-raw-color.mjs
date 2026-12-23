import { classTokens, utilityOf } from '../class-names.mjs'
import { colorTokens } from '../tokens.mjs'

export const PALETTE_FAMILIES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet',
  'purple', 'fuchsia', 'pink', 'rose', 'slate', 'gray', 'zinc', 'neutral', 'stone', 'mauve', 'olive', 'mist', 'taupe',
]

const COLOR_UTILITY = /^(?:ring-offset|inset-ring|inset-shadow|text-shadow|drop-shadow|bg|text|border(?:-[xytrblse])?|ring|outline|fill|stroke|from|via|to|divide|placeholder|caret|accent|decoration|shadow)-(.+?)(?:\/(?:\d+|\(.*\)|\[.*\]))?$/
const PALETTE_COLOR = new RegExp(`^(?:white|black|(?:${PALETTE_FAMILIES.join('|')})-(?:50|[1-9]00|950))$`)
// shortcut: only the common CSS named colours, extend the list if a real one slips through.
const NAMED_COLORS = 'red|orange|yellow|green|blue|purple|pink|brown|black|white|gray|grey|cyan|magenta|teal|navy|silver|gold'
const RAW_CSS_COLOR = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\\(`, 'i')
const NAMED_COLOR = new RegExp(`(?:^|\\s)(?:${NAMED_COLORS})(?:\\s|$)`, 'i')

// CSS system colours hold the user's palette only in forced colors; in normal mode they are raw colours. Checked in
// colour properties only, since "canvas", "field" and "mark" are also ordinary words.
const SYSTEM_COLORS = 'accentcolor|accentcolortext|activetext|buttonborder|buttonface|buttontext|canvas|canvastext|field|fieldtext|graytext|highlight|highlighttext|linktext|mark|marktext|selecteditem|selecteditemtext|visitedtext'
const SYSTEM_COLOR = new RegExp(`(?:^|[\\s,(])(?:${SYSTEM_COLORS})(?=$|[\\s,)!])`, 'i')
const COLOR_PROPERTY = /^--|color|background|border|outline|shadow|fill|stroke|decoration|accent|rule|filter|emphasis/i

function staticText(value) {
  if (value.type === 'Literal') return value.value
  if (value.type === 'TemplateLiteral' && value.expressions.length === 0) return value.quasis[0].value.cooked
  return undefined
}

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
          if (property.type !== 'Property') continue
          const value = staticText(property.value)
          const key = property.computed ? undefined : (property.key.name ?? property.key.value)
          const named = !/^font/.test(key ?? '') && NAMED_COLOR.test(value ?? '')
          const system = key !== undefined && COLOR_PROPERTY.test(key) && SYSTEM_COLOR.test(value ?? '')
          if (typeof value === 'string' && (RAW_CSS_COLOR.test(value) || named || system)) context.report({ node: property.value, messageId: 'palette', data: { value } })
        }
      },
    }
  },
}
