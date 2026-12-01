const REPLACEMENTS = { button: 'Button', select: 'Select', textarea: 'Textarea', table: 'Table' }
const INPUT_REPLACEMENTS = { checkbox: 'Checkbox', radio: 'RadioGroup' }

function inputType(node) {
  const type = node.attributes.find((attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === 'type')
  return type?.value?.type === 'Literal' ? type.value.value : undefined
}

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Use the design-system component instead of a raw form or table element.' },
    schema: [],
    messages: { raw: 'Use <{{component}}> from design-system instead of a raw <{{element}}>.' },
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
      },
    }
  },
}
