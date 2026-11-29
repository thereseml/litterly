if (typeof window !== 'undefined' && !window.screen) {
  Object.defineProperty(window, 'screen', { value: {}, configurable: true });
}
