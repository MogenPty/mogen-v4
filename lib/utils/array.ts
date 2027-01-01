/**
 * Polyfill-like helper for `toSorted` to support browsers without native implementation.
 * Array.prototype.toSorted() was introduced in ES2023.
 */
export function toSorted<T>(
  array: T[],
  compareFn?: (a: T, b: T) => number
): T[] {
  if (typeof Array.prototype.toSorted === 'function') {
    return array.toSorted(compareFn);
  }
  return [...array].sort(compareFn);
}
