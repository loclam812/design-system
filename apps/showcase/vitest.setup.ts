import { configure } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

configure({ asyncUtilTimeout: 5000 })

window.scrollTo = () => {}

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Element.prototype.scrollIntoView ??= () => {}
