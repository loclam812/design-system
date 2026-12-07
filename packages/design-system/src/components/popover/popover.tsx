import { Popover as PopoverPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { floatingMotion } from '../../lib/motion.js'

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor

/**
 * Rules:
 * - Popover: interactive content. Opens on click and closes on Esc or a click outside.
 * - Accessibility: A Radix `dialog` opened by its trigger (`aria-expanded`); focus moves into the content on open, and Esc or a click outside closes it and returns focus to the trigger. Name the content with `aria-label` or `aria-labelledby`.
 */
export function PopoverContent({ className, sideOffset = 6, align = 'start', ...props }: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(
          'z-50 max-w-(--radix-popover-content-available-width) rounded-md border border-border bg-surface p-1 text-body text-fg shadow-md focus-visible:outline-none',
          floatingMotion,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}
