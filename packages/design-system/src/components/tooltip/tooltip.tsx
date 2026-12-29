import { Slot, Tooltip as TooltipPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { floatInMotion } from '../../lib/motion.js'

export const Tooltip = TooltipPrimitive.Root

/** Radix gives its trigger the tooltip's own `data-state`, which would replace the state that draws a Switch or a chosen item. */
function KeepState({ 'data-state': _tooltipState, ...props }: ComponentProps<typeof Slot.Root> & { 'data-state'?: string }) {
  return <Slot.Root {...props} />
}

export function TooltipTrigger({ asChild, children, ...props }: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return (
    <TooltipPrimitive.Trigger asChild={asChild} {...props}>
      {asChild ? <KeepState>{children}</KeepState> : children}
    </TooltipPrimitive.Trigger>
  )
}

export function TooltipProvider({ delayDuration = 300, ...props }: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
}

/**
 * Rules:
 * - Tooltip: a short label for an icon-only control. Shows on hover and on keyboard focus. Never holds buttons or links.
 * - Wrap the app (or the area) once in TooltipProvider; the open delay is 300ms.
 * - It fades in and leaves at once: the next Escape goes to the Dialog or the menu under it.
 * - In forced colors (Windows contrast themes) the tooltip has an edge.
 * - `container` shows the tooltip inside that element instead of `document.body`, for an element shown full screen, where anything outside it is not seen.
 * - Accessibility: `role="tooltip"`, linked to its trigger by `aria-describedby` while open; it opens on keyboard focus as well as on hover, and Escape closes it; it holds no focusable content, so the trigger needs its own accessible name.
 */
export function TooltipContent({ className, sideOffset = 6, container, ...props }: ComponentProps<typeof TooltipPrimitive.Content> & { container?: HTMLElement | null }) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn('z-50 max-w-xs rounded-sm bg-fg px-2 py-1 text-caption text-bg', floatInMotion, className)}
        {...props}
      />
    </TooltipPrimitive.Portal>
  )
}
