// Import rules of the monorepo, described in docs/architecture.md.
import { posix } from 'node:path'

const toPosix = (path) => path.replaceAll('\\', '/')

/** Places a path (relative to the repository root) in the architecture. */
function locate(path) {
  const [area, name, ...rest] = path.split('/')
  if ((area !== 'apps' && area !== 'packages') || !name) return null
  const place = { area, name, rest, feature: null, inFeature: [], process: null }
  const at = rest.indexOf('features')
  if (area === 'apps' && at >= 0 && rest[at + 1]) {
    place.feature = rest[at + 1]
    place.inFeature = rest.slice(at + 2)
  }
  if (area === 'apps' && name === 'desktop' && rest[0] === 'src') place.process = rest[1] ?? null
  return place
}

const isFeaturePackage = (place) => place.area === 'packages' && place.name.startsWith('feature-')

/** What ui may use from the repository. */
const uiAllowed = new Set(['ui', 'config'])

export const boundaries = {
  meta: {
    type: 'problem',
    docs: { description: 'keep the import rules of the monorepo' },
    schema: [{ type: 'object', properties: { root: { type: 'string' } } }],
    messages: {
      appToApp: 'An app cannot import another app. Move the shared code to a package.',
      packageToApp: 'A package cannot import an app.',
      featureToFeature: 'A feature package cannot import another feature package.',
      uiDependency: 'ui knows no business rule: it cannot import "{{name}}".',
      relativeAcrossPackages: 'Import "{{name}}" by its package name, not by a relative path.',
      appFeatureToFeature: 'A feature cannot import another one. Compose them in a route or page.',
      featureInternals: 'Use the index of the feature "{{name}}".',
      rendererNative: 'The renderer has no Node or Electron. Add an operation to the preload API.',
      processBoundary: 'Electron processes share code only through src/shared.'
    }
  },
  create(context) {
    const root = toPosix(context.options[0]?.root ?? context.cwd).replace(/\/$/, '')
    const filename = toPosix(context.filename)
    if (!filename.startsWith(`${root}/`)) return {}
    const file = filename.slice(root.length + 1)
    const from = locate(file)
    if (!from) return {}

    const isTest = /\.test\.[jt]sx?$/.test(file)

    const check = (node, source) => {
      if (typeof source !== 'string') return
      const report = (messageId, data) => context.report({ node, messageId, data })

      const native = source === 'electron' || source.startsWith('node:')
      if (from.process === 'renderer' && native && !isTest) {
        return report('rendererNative')
      }

      let to = null
      const relative = source.startsWith('.')
      if (relative) {
        to = locate(posix.normalize(posix.join(posix.dirname(file), source)))
      } else if (source.startsWith('@twig/')) {
        const name = source.split('/')[1]
        const area = name === 'web' || name === 'desktop' ? 'apps' : 'packages'
        to = locate(`${area}/${name}`)
      }
      if (!to) return

      const samePlace = to.area === from.area && to.name === from.name
      if (!samePlace) {
        if (to.area === 'apps') {
          return report(from.area === 'apps' ? 'appToApp' : 'packageToApp')
        }
        if (from.area === 'packages' && from.name === 'ui' && !uiAllowed.has(to.name)) {
          return report('uiDependency', { name: to.name })
        }
        if (isFeaturePackage(from) && isFeaturePackage(to)) return report('featureToFeature')
        if (relative) return report('relativeAcrossPackages', { name: `@twig/${to.name}` })
        return
      }

      if (from.process && to.process && from.process !== to.process && to.process !== 'shared') {
        return report('processBoundary')
      }
      if (to.feature && to.feature !== from.feature) {
        if (from.feature) return report('appFeatureToFeature')
        const entry = to.inFeature.join('/')
        if (entry !== '' && !/^index(\.[jt]sx?)?$/.test(entry)) {
          return report('featureInternals', { name: to.feature })
        }
      }
    }

    const fromSource = (node) => node.source && check(node, node.source.value)
    return {
      ImportDeclaration: fromSource,
      ExportNamedDeclaration: fromSource,
      ExportAllDeclaration: fromSource,
      ImportExpression: fromSource
    }
  }
}
