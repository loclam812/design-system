import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * Spinner for actions or content with an unknown layout. Use Skeleton when the layout is known.
 * Show it after about 300ms, so fast loads do not flash.
 */
export function Spinner({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="spinner"
      aria-hidden="true"
      className={cn(
        'inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}
