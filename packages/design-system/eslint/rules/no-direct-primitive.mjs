const PRIMITIVES = /^(?:radix-ui|@radix-ui\/react-(?!icons$).+|cmdk|react-day-picker|sonner)$|\/components\/ui\//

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
    function check(node, source, typeOnly = false) {
      if (!typeOnly && typeof source === 'string' && PRIMITIVES.test(source)) context.report({ node, messageId: 'primitive', data: { source } })
    }
    const reexport = (node) => check(node, node.source?.value, node.exportKind === 'type')
    return {
      ImportDeclaration(node) {
        const typeOnly = node.importKind === 'type' || (node.specifiers.length > 0 && node.specifiers.every((specifier) => specifier.importKind === 'type'))
        check(node, node.source.value, typeOnly)
      },
      ExportNamedDeclaration: reexport,
      ExportAllDeclaration: reexport,
      ImportExpression(node) {
        check(node, node.source.value)
      },
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require') check(node, node.arguments[0]?.value)
      },
    }
  },
}
