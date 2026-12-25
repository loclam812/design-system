import { type RefObject, useEffect, useRef, useState } from 'react'

function Opener({ into }: { into: RefObject<HTMLElement | null> }) {
  // Read while rendering: an `autoFocus` inside the content takes focus before any effect or Radix event.
  const [focused] = useState(() => document.activeElement as HTMLElement | null)
  useEffect(() => {
    // Safari focuses the container around a clicked button: when that holds the Trigger, Radix knows better.
    into.current = focused?.querySelector('[aria-haspopup="dialog"][aria-expanded="true"]') ? null : focused
  }, [focused, into])
  return null
}

/**
 * Radix sends focus back to its Trigger only, so an overlay opened from state drops it on `<body>`.
 * Render `opener` first inside the overlay's Content, so a reopen during the exit animation keeps it,
 * with `children` in `Slot.Slottable` for `asChild`; put `onCloseAutoFocus` on the same Content.
 */
export function useReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  const element = useRef<HTMLElement | null>(null)
  return {
    opener: <Opener into={element} />,
    onCloseAutoFocus(event: Event) {
      onCloseAutoFocus?.(event)
      const target = element.current
      if (event.defaultPrevented || !target?.isConnected || target === document.body) return
      // Something else took focus meanwhile, such as the next dialog.
      if (document.activeElement && document.activeElement !== document.body) return
      target.focus()
      if (document.activeElement === target) event.preventDefault()
    },
  }
}
