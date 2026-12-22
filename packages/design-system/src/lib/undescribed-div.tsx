import type { ComponentProps } from 'react'

/**
 * A `div` for a TooltipTrigger whose tooltip only repeats its own truncated label. Radix always adds the tooltip as
 * `aria-describedby`, which would make a screen reader read the label twice.
 */
export function UndescribedDiv({ 'aria-describedby': _repeatedLabel, ...props }: ComponentProps<'div'>) {
  return <div {...props} />
}
