import { Tooltip as TooltipPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { floatingMotion } from '../../lib/motion.js'

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipProvider({ delayDuration = 300, ...props }: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
}

/**
 * Rules:
 * - Tooltip: a short label for an icon-only control. Shows on hover and on keyboard focus. Never holds buttons or links.
 * - Wrap the app (or the area) once in TooltipProvider; the open delay is 300ms.
 */
export function TooltipContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn('z-50 max-w-xs rounded-sm bg-fg px-2 py-1 text-caption text-bg', floatingMotion, className)}
        {...props}
      />
    </TooltipPrimitive.Portal>
  )
}
