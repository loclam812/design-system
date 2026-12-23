import { ScrollArea as ScrollAreaPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'

export type ScrollAreaProps = Omit<ComponentProps<typeof ScrollAreaPrimitive.Root>, 'aria-label' | 'aria-labelledby'> &
  ({ 'aria-label': string; 'aria-labelledby'?: never } | { 'aria-labelledby': string; 'aria-label'?: never })

/**
 * Rules:
 * - A ScrollArea bounds a list inside a panel. The main page content never gets a second scrollbar.
 * - A scrollable region is focusable, so it scrolls with the keyboard; give it an accessible name.
 * - Set the height on the root (for example `className="max-h-42"`).
 * - In forced colors (Windows contrast themes) the scrollbar thumb stays visible.
 * - Accessibility: The viewport is a focusable `region` (a Tab stop, so the keyboard can scroll it) named by the required `aria-label` or `aria-labelledby`.
 */
export function ScrollArea({ className, children, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, ...props }: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn('relative w-full overflow-hidden rounded-md border border-border', className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        role="region"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn('size-full max-h-[inherit] rounded-[inherit]', focusRingInset)}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation="vertical" />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        'flex touch-none select-none p-0.5',
        orientation === 'vertical' ? 'h-full w-2.5' : 'h-2.5 flex-col',
      )}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="relative flex-1 rounded-full bg-border-strong" />
    </ScrollAreaPrimitive.Scrollbar>
  )
}
