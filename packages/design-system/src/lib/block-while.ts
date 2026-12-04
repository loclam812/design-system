import type { KeyboardEvent, SyntheticEvent } from 'react'

const activating = new Set([' ', 'Enter', 'ArrowDown', 'ArrowUp', 'Backspace', 'Delete'])
const stop = (event: SyntheticEvent) => event.preventDefault()

/**
 * Blocks a control while it loads without `disabled`, so it keeps focus. Capture handlers cancel the click,
 * pointer down, activating and deleting keys, typed, pasted and composed text (Radix Select's typeahead) first; Radix skips an event that is already default-prevented.
 */
export function blockWhile(loading: boolean | undefined) {
  if (!loading) return {}
  return {
    'aria-busy': true,
    'aria-disabled': true,
    onClickCapture: stop,
    onPointerDownCapture: stop,
    onBeforeInputCapture: stop,
    onPasteCapture: stop,
    onKeyDownCapture: (event: KeyboardEvent) => {
      const typing = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
      if (typing || activating.has(event.key)) event.preventDefault()
    },
  } as const
}
