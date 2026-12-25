const PRIMITIVES = /^(?:radix-ui|@radix-ui\/react-(?!icons$).+|cmdk|react-day-picker|sonner)$|\/components\/ui\//

export default {
  meta: {
    type: 'problem',
    docs: { description: 'Import components from baseplate-ui instead of the primitives it wraps.' },
    schema: [],
    messages: {
      primitive: 'Import the component from baseplate-ui instead of "{{source}}"; the library already wraps it.',
    },
  },
  create(context) {
    function check(node, source, typeOnly = false) {
      if (!typeOnly && typeof source === 'string' && PRIMITIVES.test(source)) context.report({ node, messageId: 'primitive', data: { source } })
    }
    const reexport = (node) => {
      const typeOnly = node.exportKind === 'type' || (node.specifiers?.length > 0 && node.specifiers.every((specifier) => specifier.exportKind === 'type'))
      check(node, node.source?.value, typeOnly)
    }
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
