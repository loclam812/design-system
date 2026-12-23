import { Progress as ProgressPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * `value` runs from 0 to `max` (default 100); `null` or omitted means the amount is unknown: the bar moves without end.
 *
 * Rules:
 * - Pass a value whenever the work can be measured (an upload, the steps of an import); `null` only while it cannot.
 * - Under reduced motion an unknown amount shows a still bar in the middle.
 * - In forced colors (Windows contrast themes) the bar has an outlined rail and a solid fill.
 * - Accessibility: `role="progressbar"` with `aria-valuemin` 0, `aria-valuemax` and `aria-valuenow` (clamped to that range); `null` leaves `aria-valuenow` out, which reads as indeterminate; name it with `aria-label` or `aria-labelledby` (what is progressing); no keys and no focus, and changes are not announced, so the result goes to a Toast or a `role="status"` text.
 */
export function Progress({ className, value, max = 100, ...props }: ComponentProps<typeof ProgressPrimitive.Root>) {
  const unknown = value == null
  const clamped = unknown ? value : Math.min(max, Math.max(0, value))
  const percent = Math.min(100, Math.max(0, ((clamped ?? 0) / max) * 100))
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={clamped}
      max={max}
      className={cn('h-1.5 overflow-hidden rounded-full bg-surface-3', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          'h-full rounded-full bg-primary transition-[width]',
          unknown &&
            'animate-indeterminate rtl:animate-indeterminate-rtl motion-reduce:translate-x-3/4 motion-reduce:animate-none rtl:motion-reduce:-translate-x-3/4 rtl:motion-reduce:animate-none',
        )}
        style={{ width: unknown ? '40%' : `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  )
}
