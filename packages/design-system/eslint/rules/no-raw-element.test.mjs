// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-raw-element.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })

const clickable = (code) => ({ code, errors: [{ messageId: 'clickable' }] })

const invalid = (code, component) => ({
  code,
  errors: [{ message: new RegExp(`<${component}>.*baseplate-ui`) }],
})

ruleTester.run('no-raw-element', rule, {
  valid: ['<input type="hidden" name="a" />', '<input type={\'hidden\'} />', '<Button />', '<div />',
    '<a href="/" onClick={go}>Home</a>', '<label onClick={go} />', '<summary onClick={go} />', '<Card onClick={go} />',
    '<motion.div onClick={go} />', '<motion.button />', "createElement('button')", '<div role="group" onKeyDown={go} />', '<Card role="button" />',
    '<a />', '<label />',
    ...['option', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab', 'treeitem', 'row', 'gridcell'].map((role) => `<div role="${role}" onClick={go} />`),
  ],
  invalid: [
    clickable('<div onClick={go}>Save</div>'),
    clickable('<div role="button" tabIndex={0} onClick={go} />'),
    clickable('<span onClick={go} />'),
    clickable('<li onClick={go} />'),
    clickable('<p onClick={go} />'),
    clickable('<section onClick={go} />'),
    clickable('<a role="button" />'),
    ...['ellipse', 'polygon', 'polyline', 'line', 'text', 'tspan', 'canvas', 'video', 'address'].map((element) => clickable(`<${element} onClick={go} />`)),
    clickable('<div role={on ? "button" : "option"} />'),
    clickable('<span role={on ? "button" : undefined} />'),
    invalid('<button onClick={go} role="button" />', 'Button'),
    invalid('<dialog />', 'Dialog'),
    invalid('<details />', 'Accordion'),
    invalid('<progress />', 'Progress'),
    invalid('<hr />', 'Separator'),
    invalid('<input type="file" />', 'FileUpload'),
    invalid('<input type="date" />', 'DatePicker'),
    invalid('<input type="time" />', 'TimePicker'),
    invalid('<input type="number" />', 'NumberInput'),
    invalid('<input type="search" />', 'SearchField'),
    invalid('<button />', 'Button'),
    invalid('<input />', 'Input'),
    invalid('<input type="checkbox" />', 'Checkbox'),
    invalid('<input type="radio" />', 'RadioGroup'),
    invalid('<input type={"checkbox"} />', 'Checkbox'),
    invalid('<input type={`radio`} />', 'RadioGroup'),
    invalid('<input type="range" />', 'Slider'),
    invalid('<select />', 'Select'),
    invalid('<textarea />', 'Textarea'),
    invalid('<table />', 'Table'),
  ],
})

describe('baseplate-ui plugin', () => {
  it('is named baseplate-ui and turns no-raw-element on as an error', () => {
    expect(plugin.meta.name).toBe('baseplate-ui')
    expect(plugin.configs.recommended.plugins['baseplate-ui']).toBe(plugin)
    expect(plugin.configs.recommended.rules['baseplate-ui/no-raw-element']).toBe('error')
  })
})
