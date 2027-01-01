import noArbitraryValue from './rules/no-arbitrary-value.mjs'
import noDirectPrimitive from './rules/no-direct-primitive.mjs'
import noRawColor from './rules/no-raw-color.mjs'
import noRawElement from './rules/no-raw-element.mjs'
import noRestyle from './rules/no-restyle.mjs'

const plugin = {
  meta: { name: 'baseplate-ui' },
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
  plugins: { 'baseplate-ui': plugin },
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    'baseplate-ui/no-raw-element': 'error',
    'baseplate-ui/no-arbitrary-value': 'error',
    'baseplate-ui/no-raw-color': 'error',
    'baseplate-ui/no-direct-primitive': 'error',
    'baseplate-ui/no-restyle': 'error',
  },
}

export default plugin
