import { type ComponentProps, useEffect, useState } from 'react'
import { cn } from '../../lib/cn.js'

export interface SpinnerProps extends ComponentProps<'span'> {
  /** Milliseconds before it shows; it keeps its space meanwhile. 0 shows it at once. */
  delay?: number
}

/**
 * Spinner for actions or content with an unknown layout. Use Skeleton when the layout is known.
 * It stays invisible for its first 300ms (`delay`), so a fast load never flashes it.
 *
 * Rules:
 * - In forced colors (Windows contrast themes) the ring keeps its gap, so the turn can be seen.
 * - Accessibility: Decorative: `aria-hidden`, no role and no live region, so the caller announces the wait (`aria-busy` on the control, or a `role="status"` text).
 */
export function Spinner({ className, delay = 300, ...props }: SpinnerProps) {
  const [shown, setShown] = useState(delay <= 0)
  useEffect(() => {
    if (delay <= 0) return
    const timer = setTimeout(() => setShown(true), delay)
    return () => clearTimeout(timer)
  }, [delay])
  return (
    <span
      data-slot="spinner"
      aria-hidden="true"
      data-shown={shown || undefined}
      className={cn(
        'inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-e-transparent',
        !shown && 'invisible',
        className,
      )}
      {...props}
    />
  )
}
