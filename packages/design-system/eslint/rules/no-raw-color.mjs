import { branches, classVisitors, staticText, styleProperties, utilityOf } from '../class-names.mjs'
import { colorTokens } from '../tokens.mjs'

export const PALETTE_FAMILIES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet',
  'purple', 'fuchsia', 'pink', 'rose', 'slate', 'gray', 'zinc', 'neutral', 'stone', 'mauve', 'olive', 'mist', 'taupe',
]

const COLOR_UTILITY = /^(?:ring-offset|inset-ring|inset-shadow|text-shadow|drop-shadow|bg|text|border(?:-[xytrblse])?|ring|outline|fill|stroke|from|via|to|divide|placeholder|caret|accent|decoration|shadow)-(.+?)(?:\/(?:\d+|\(.*\)|\[.*\]))?$/
const PALETTE_COLOR = new RegExp(`^(?:white|black|(?:${PALETTE_FAMILIES.join('|')})-(?:50|[1-9]00|950))$`)
// Checked in every style property but the font ones, so no ordinary word belongs here.
const NAMED_COLORS = 'red|orange|yellow|green|blue|purple|pink|brown|black|white|gray|grey|cyan|magenta|teal|navy|silver|gold'
const RAW_CSS_COLOR = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\\(`, 'i')
const NAMED_COLOR = new RegExp(`(?:^|\\s)(?:${NAMED_COLORS})(?:\\s|$)`, 'i')

// The rest of the CSS named colours. Ordinary words are among them ("tan", "snow"), so colour properties only.
const RARE_COLORS = [
  'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|blanchedalmond|blueviolet|burlywood|cadetblue|chartreuse',
  'chocolate|coral|cornflowerblue|cornsilk|crimson|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki',
  'darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray',
  'darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite',
  'forestgreen|fuchsia|gainsboro|ghostwhite|goldenrod|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender',
  'lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey',
  'lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen',
  'linen|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen',
  'mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|oldlace|olive|olivedrab|orangered',
  'orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|plum|powderblue|rebeccapurple',
  'rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|skyblue|slateblue|slategray|slategrey|snow',
  'springgreen|steelblue|tan|thistle|tomato|turquoise|violet|wheat|whitesmoke|yellowgreen',
].join('|')

// CSS system colours hold the user's palette only in forced colors; in normal mode they are raw colours. Checked in
// colour properties only, since "canvas", "field" and "mark" are also ordinary words.
const SYSTEM_COLORS = 'accentcolor|accentcolortext|activetext|buttonborder|buttonface|buttontext|canvas|canvastext|field|fieldtext|graytext|highlight|highlighttext|linktext|mark|marktext|selecteditem|selecteditemtext|visitedtext'
const PROPERTY_COLOR = new RegExp(`(?:^|[\\s,(])(?:${NAMED_COLORS}|${SYSTEM_COLORS}|${RARE_COLORS})(?=$|[\\s,)!])`, 'i')
// url(#fade) points at an element; its id is not a hex colour.
const FRAGMENT_URL = /url\(\s*['"]?#[^)]*\)/gi
const COLOR_ATTRIBUTES = new Set(['fill', 'stroke', 'color', 'stopColor'])
const COLOR_PROPERTY = /^--|color|background|border|outline|shadow|fill|stroke|decoration|accent|rule|filter|emphasis/i

// Inside a mask or clip path, white and black are mask values, not theme colours.
function isMaskContent(element) {
  for (let node = element; node; node = node.parent) {
    if (node.type === 'JSXElement' && ['mask', 'clipPath'].includes(node.openingElement.name.name)) return true
  }
  return false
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
    const classes = classVisitors(context, ({ token, node }) => {
      const color = COLOR_UTILITY.exec(utilityOf(token))?.[1]
      if (color && PALETTE_COLOR.test(color) && !tokens.has(color)) context.report({ node, messageId: 'palette', data: { value: token } })
    })
    function checkValue(expression, key) {
      for (const node of branches(expression)) {
        const value = staticText(node)
        if (typeof value !== 'string') continue
        const text = value.replace(FRAGMENT_URL, '')
        const named = !/^font/.test(key ?? '') && NAMED_COLOR.test(text)
        const property = key !== undefined && COLOR_PROPERTY.test(key) && PROPERTY_COLOR.test(text)
        if (RAW_CSS_COLOR.test(text) || named || property) context.report({ node, messageId: 'palette', data: { value } })
      }
    }
    return {
      ...classes,
      JSXAttribute(node) {
        classes.JSXAttribute(node)
        for (const { key, value } of styleProperties(node)) checkValue(value, key)
        // The browser paints a <link> colour outside the page, where no token reaches.
        const host = node.parent.name.type === 'JSXIdentifier' && /^[a-z]/.test(node.parent.name.name) && node.parent.name.name !== 'link'
        if (host && COLOR_ATTRIBUTES.has(node.name.name) && !isMaskContent(node.parent.parent)) checkValue(node.value, node.name.name)
      },
    }
  },
}
