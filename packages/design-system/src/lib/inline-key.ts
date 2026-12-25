import type { Direction } from './direction.js'

/** ← and → swapped in right-to-left, so "next" stays the key toward the end of the line. */
export function inlineKey(key: string, dir: Direction) {
  if (dir === 'ltr') return key
  return key === 'ArrowLeft' ? 'ArrowRight' : key === 'ArrowRight' ? 'ArrowLeft' : key
}
