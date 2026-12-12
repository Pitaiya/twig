// The router scrolls on navigation, which jsdom does not implement.
if (typeof window !== 'undefined') window.scrollTo = () => undefined

// Radix measures some controls (the checkbox) with ResizeObserver, which jsdom lacks.
if (typeof window !== 'undefined' && typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
