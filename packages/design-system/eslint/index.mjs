import noArbitraryValue from './rules/no-arbitrary-value.mjs'
import noDirectPrimitive from './rules/no-direct-primitive.mjs'
import noRawColor from './rules/no-raw-color.mjs'
import noRawElement from './rules/no-raw-element.mjs'
import noRestyle from './rules/no-restyle.mjs'

const plugin = {
  meta: { name: 'design-system' },
  rules: {
    'no-raw-element': noRawElement,
    'no-arbitrary-value': noArbitraryValue,
    'no-raw-color': noRawColor,
    'no-direct-primitive': noDirectPrimitive,
    'no-restyle': noRestyle,
  },
  configs: {},
}

plugin.configs.recommended = {
  files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
  plugins: { 'design-system': plugin },
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    'design-system/no-raw-element': 'error',
    'design-system/no-arbitrary-value': 'error',
    'design-system/no-raw-color': 'error',
    'design-system/no-direct-primitive': 'error',
    'design-system/no-restyle': 'warn',
  },
}

export default plugin
