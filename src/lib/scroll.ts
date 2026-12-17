/** Fraction of the page scrolled, from 0 (top) to 1 (bottom). */
export function getScrollFraction(): number {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}
