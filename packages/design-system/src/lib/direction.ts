import { Direction } from 'radix-ui'
import type { ComponentType, ReactNode } from 'react'

/**
 * Rules:
 * - Put `dir` on `<html>` and wrap the app in DirectionProvider with the same value; the logical classes follow `dir`, the components follow the provider.
 * - Inside it the components mirror: arrow keys swap, direction chevrons flip.
 * - Without a provider the direction is left-to-right.
 */
export type Direction = 'ltr' | 'rtl'

export const DirectionProvider: ComponentType<{ dir: Direction; children?: ReactNode }> = Direction.Provider

/** The reading direction from the nearest DirectionProvider: 'ltr' without one. */
export const useDirection = Direction.useDirection

/** ← and → swapped in right-to-left, so "next" stays the key toward the end of the line. */
export function inlineKey(key: string, dir: Direction) {
  if (dir === 'ltr') return key
  return key === 'ArrowLeft' ? 'ArrowRight' : key === 'ArrowRight' ? 'ArrowLeft' : key
}
