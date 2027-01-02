import { cva, type VariantProps } from 'class-variance-authority'
import { Avatar as AvatarPrimitive } from 'radix-ui'
import { Children, type ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels } from '../../lib/language.js'

export const avatarVariants = cva(
  'relative inline-flex shrink-0 overflow-hidden rounded-full border-2 border-surface font-semibold',
  {
    variants: {
      size: {
        sm: 'size-7 text-micro',
        md: 'size-9 text-small',
        lg: 'size-12 text-body-lg',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

const toneClasses = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
}

type Tone = keyof typeof toneClasses

export interface AvatarProps extends ComponentProps<typeof AvatarPrimitive.Root>, VariantProps<typeof avatarVariants> {
  tone?: Tone
}

/**
 * Rules:
 * - Avatars show 2 initials.
 * - A group shows at most 3, then a count.
 * - Accessibility: Static, no role of its own; a fallback name longer than its initials shows hidden initials and reads the full name to screen readers; an AvatarImage names the avatar through its own `alt`. In an AvatarGroup the "+N" badge is hidden text and reads "N more" (from `labels`).
 */
export function Avatar({ className, size, tone = 'primary', ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-tone={tone}
      className={cn(avatarVariants({ size }), toneClasses[tone], className)}
      {...props}
    />
  )
}

export function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn('size-full object-cover', className)} {...props} />
}

function initials(text: string) {
  const graphemes = (word: string) => Array.from(new Intl.Segmenter().segment(word.normalize('NFC')), ({ segment }) => segment)
  const words = text.trim().split(/\s+/)
  return words.length > 1 ? graphemes(words[0]!)[0]! + graphemes(words[words.length - 1]!)[0]! : graphemes(text.trim()).slice(0, 2).join('')
}

export function AvatarFallback({ className, children, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn('grid size-full place-items-center rounded-full uppercase', className)}
      {...props}
    >
      {typeof children === 'string' && initials(children) !== children ? (
        <>
          <span aria-hidden="true">{initials(children)}</span>
          <span className="sr-only">{children}</span>
        </>
      ) : (
        children
      )}
    </AvatarPrimitive.Fallback>
  )
}

export interface AvatarGroupLabels {
  more?: (count: number) => string
}

/**
 * Rules:
 * - Words come in `labels` (more: the name of the "+N" overflow badge).
 */
export function AvatarGroup({
  className,
  max = 3,
  size,
  children,
  labels,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof avatarVariants> & { max?: number; labels?: AvatarGroupLabels }) {
  labels = useLabels('AvatarGroup', labels)
  const items = Children.toArray(children)
  const shown = Math.max(0, max)
  const extra = items.length - shown
  return (
    <div data-slot="avatar-group" className={cn('flex *:not-first:-ms-1.5', className)} {...props}>
      {items.slice(0, shown)}
      {extra > 0 && (
        <span className={cn(avatarVariants({ size }), 'inline-grid place-items-center bg-surface-3 text-fg')}>
          <span dir="ltr" aria-hidden="true">+{extra}</span>
          <span className="sr-only">{labels?.more?.(extra) ?? `${extra} more`}</span>
        </span>
      )}
    </div>
  )
}
