import '@testing-library/jest-dom/vitest'

Object.defineProperty(globalThis.navigator, 'clipboard', {
  value: {
    writeText: vi.fn(),
  },
  configurable: true,
})
