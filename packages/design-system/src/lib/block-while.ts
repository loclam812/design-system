import type { KeyboardEvent, SyntheticEvent } from 'react'

const activating = new Set([' ', 'Enter', 'ArrowDown', 'ArrowUp'])
const stop = (event: SyntheticEvent) => event.preventDefault()

/**
 * Blocks a control while it loads without `disabled`, so it keeps focus. Capture handlers cancel the click,
 * pointer down and activating keys first; Radix skips an event that is already default-prevented.
 */
export function blockWhile(loading: boolean | undefined) {
  if (!loading) return {}
  return {
    'aria-busy': true,
    'aria-disabled': true,
    onClickCapture: stop,
    onPointerDownCapture: stop,
    onKeyDownCapture: (event: KeyboardEvent) => {
      if (activating.has(event.key)) event.preventDefault()
    },
  } as const
}
