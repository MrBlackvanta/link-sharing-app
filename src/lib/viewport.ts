export function visibleBottom() {
  const { scrollPaddingBottom } = getComputedStyle(document.documentElement);
  return window.innerHeight - (parseFloat(scrollPaddingBottom) || 0);
}
