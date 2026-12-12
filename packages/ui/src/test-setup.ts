// jsdom has no layout, so it lacks the observer that Radix measures with.
class NoLayoutObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= NoLayoutObserver
