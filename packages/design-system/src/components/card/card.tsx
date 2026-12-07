import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * Rules:
 * - One card groups one object.
 * - A card that contains buttons is not clickable as a whole.
 * - Accessibility: a plain container with no role or landmark of its own; CardTitle is a heading (`h3` by default, `headingLevel` 2 to 4) that names the card in the page outline; the card is not focusable or clickable as a whole, so each action inside is its own Tab stop.
 */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('grid w-full grid-cols-1 gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('grid gap-0.5', className)} {...props} />
}

export interface CardTitleProps extends ComponentProps<'h3'> {
  /** The heading level under the page's own headings; 3 by default. */
  headingLevel?: 2 | 3 | 4
}

export function CardTitle({ headingLevel = 3, className, ...props }: CardTitleProps) {
  const Heading = `h${headingLevel}` as const
  return <Heading data-slot="card-title" className={cn('text-body-lg font-semibold leading-snug', className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cn('text-small text-fg-muted', className)} {...props} />
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={className} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex flex-wrap gap-2 border-t border-border pt-3', className)} {...props} />
}
