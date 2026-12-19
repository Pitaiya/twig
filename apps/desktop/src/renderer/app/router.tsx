import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory
} from '@tanstack/react-router'

import { Layout } from './layout'
import { NotFoundPage } from './pages'
import { readSearch } from './search'
import { WorkspacePage } from './workspace-page'

/** The window loads a file, so routes live in the hash. */
export function createAppRouter(history: RouterHistory = createHashHistory()) {
  const root = createRootRoute({ component: Layout, notFoundComponent: NotFoundPage })
  const routeTree = root.addChildren([
    createRoute({
      getParentRoute: () => root,
      path: '/',
      validateSearch: readSearch,
      component: WorkspacePage
    })
  ])
  return createRouter({ routeTree, history })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
