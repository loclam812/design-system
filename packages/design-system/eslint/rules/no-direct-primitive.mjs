const PRIMITIVES = /^(?:radix-ui|@radix-ui\/.+|cmdk|react-day-picker|sonner)$|\/components\/ui\//

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Import components from design-system instead of the primitives it wraps.' },
    schema: [],
    messages: {
      primitive: 'Import the component from design-system instead of "{{source}}"; the library already wraps it.',
    },
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type' || !PRIMITIVES.test(node.source.value)) return
        context.report({ node, messageId: 'primitive', data: { source: node.source.value } })
      },
    }
  },
}
