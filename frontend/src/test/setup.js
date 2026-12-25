import '@testing-library/jest-dom/vitest'

if (!window.IntersectionObserver) {
  window.IntersectionObserver = class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

if (!window.scrollTo) {
  window.scrollTo = () => {}
}
