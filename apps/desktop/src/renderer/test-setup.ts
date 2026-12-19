import { configure } from '@testing-library/react'

// A busy machine takes longer than the default second to draw a screen.
configure({ asyncUtilTimeout: 5000 })

// jsdom has no layout, so it lacks the measuring tools the graph uses.
class NoLayoutObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

class IdentityMatrix {
  m22 = 1
}

if (typeof window !== 'undefined') {
  globalThis.ResizeObserver ??= NoLayoutObserver
  globalThis.DOMMatrixReadOnly ??= IdentityMatrix as unknown as typeof DOMMatrixReadOnly
}
