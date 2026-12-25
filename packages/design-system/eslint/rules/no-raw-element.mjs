import { branches, staticText } from '../class-names.mjs'

const REPLACEMENTS = { button: 'Button', select: 'Select', textarea: 'Textarea', table: 'Table', dialog: 'Dialog', details: 'Accordion', progress: 'Progress', hr: 'Separator' }
const INPUT_REPLACEMENTS = { checkbox: 'Checkbox', radio: 'RadioGroup', range: 'Slider', file: 'FileUpload', date: 'DatePicker', time: 'TimePicker', number: 'NumberInput', search: 'SearchField' }
// a, label and summary are left out: they take clicks by themselves.
const NON_INTERACTIVE = new Set(
  'div span li ul ol dl dt dd p section article aside header footer main nav h1 h2 h3 h4 h5 h6 img figure figcaption blockquote pre code strong em b i small form fieldset legend tr td th thead tbody tfoot caption address canvas video svg g path rect circle ellipse line polygon polyline text tspan'.split(' '),
)
// A Button inside a listbox, menu, tab list, tree or grid would break the widget's semantics.
const ITEM_ROLES = new Set(['option', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab', 'treeitem', 'row', 'gridcell'])

const attributeNamed = (node, name) => node.attributes.find((attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === name)

function isClickable(node, element) {
  if (!/^[a-z]/.test(element)) return false
  const roles = branches(attributeNamed(node, 'role')?.value).map(staticText)
  if (roles.includes('button')) return true
  return NON_INTERACTIVE.has(element) && Boolean(attributeNamed(node, 'onClick')) && !roles.some((role) => ITEM_ROLES.has(role))
}

function inputType(node) {
  const type = attributeNamed(node, 'type')?.value
  const value = type?.type === 'JSXExpressionContainer' ? type.expression : type
  return value ? staticText(value) : undefined
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Use the baseplate-ui component instead of a raw or hand-made control.' },
    schema: [],
    messages: {
      raw: 'Use <{{component}}> from baseplate-ui instead of a raw <{{element}}>.',
      clickable: 'Use a control from baseplate-ui, such as <Button>, instead of a clickable <{{element}}>.',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return
        const element = node.name.name
        let component = REPLACEMENTS[element]
        if (element === 'input') {
          const type = inputType(node)
          if (type === 'hidden') return
          component = INPUT_REPLACEMENTS[type] ?? 'Input'
        }
        if (component) context.report({ node, messageId: 'raw', data: { component, element } })
        else if (isClickable(node, element)) context.report({ node, messageId: 'clickable', data: { element } })
      },
    }
  },
}
