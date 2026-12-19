const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const kebabFilename = {
  meta: {
    type: 'problem',
    docs: { description: 'file names are kebab-case' },
    schema: [],
    messages: { kebab: 'Name this file in kebab-case.' }
  },
  create(context) {
    return {
      Program(node) {
        const base = context.filename.split(/[\\/]/).pop() ?? ''
        const name = base.split('.')[0] ?? ''
        if (name && !kebab.test(name)) context.report({ node, messageId: 'kebab' })
      }
    }
  }
}
