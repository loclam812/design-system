import { Separator as SeparatorPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * Rules:
 * - Use a separator only when spacing alone cannot split the groups.
 * - Decorative by default. Pass `decorative={false}` when it divides regions a screen reader should know about.
 * - In forced colors (Windows contrast themes) the line is drawn in the text colour.
 * - Accessibility: Decorative by default (`role="none"`, hidden from assistive tech); with `decorative={false}` it is `role="separator"`, with `aria-orientation` when vertical; no keys and no focus.
 */
export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        'shrink-0',
        orientation === 'horizontal' ? 'h-px w-full bg-border' : 'h-4 w-px bg-border-strong',
        className,
      )}
      {...props}
    />
  )
}
