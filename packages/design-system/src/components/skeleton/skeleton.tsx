import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * Placeholder block for content that is loading. Size it with `className`.
 *
 * Rules:
 * - Skeleton when the layout is known (lists, cards). Spinner for actions or unknown layout.
 * - Show after about 300ms, so fast loads do not flash.
 * - The animation stops under reduced motion.
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('h-3 animate-pulse rounded-sm bg-surface-3 motion-reduce:animate-none', className)}
      {...props}
    />
  )
}
