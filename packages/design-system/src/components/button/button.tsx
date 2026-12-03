import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { Spinner } from '../spinner/spinner.js'

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent font-medium leading-none',
    'transition-[color,background-color,border-color,--tw-gradient-from,--tw-gradient-to,translate]',
    focusRing,
    'cursor-pointer disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-progress disabled:opacity-50 aria-busy:opacity-85 not-disabled:active:translate-y-px',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-linear-to-b from-primary-hi to-primary-hover text-primary-fg shadow-primary disabled:shadow-none not-disabled:hover:from-primary not-disabled:hover:to-primary-press',
        secondary: 'border-border bg-surface-2 text-fg not-disabled:hover:bg-surface-3',
        outline: 'border-border-strong bg-surface text-fg not-disabled:hover:bg-surface-2 not-disabled:active:bg-surface-3',
        ghost: 'bg-transparent text-fg not-disabled:hover:bg-surface-2 not-disabled:active:bg-surface-3',
        danger: 'bg-danger text-danger-fg not-disabled:hover:bg-danger-hover focus-visible:ring-danger-ring focus-visible:shadow-none',
        link: [
          'relative inline whitespace-normal rounded-sm border-0 text-primary underline-offset-4',
          'not-disabled:hover:text-primary-hover not-disabled:hover:underline disabled:text-fg-muted disabled:opacity-100',
          "before:absolute before:inset-x-0 before:top-1/2 before:h-6 before:-translate-y-1/2 before:content-['']",
          'has-[>svg]:inline-flex has-[>svg]:items-center has-[>svg]:gap-1',
        ],
      },
      size: {
        sm: 'h-control-sm px-2.5 text-small',
        md: 'h-control px-3.5 text-body',
        lg: 'h-control-lg px-4.5 text-body-lg',
      },
      iconOnly: { true: 'px-0', false: '' },
    },
    compoundVariants: [
      { iconOnly: true, size: 'sm', className: 'w-control-sm' },
      { iconOnly: true, size: 'md', className: 'w-control' },
      { iconOnly: true, size: 'lg', className: 'w-control-lg' },
      // A text link takes the size of the sentence it sits in, whatever size or iconOnly says.
      { variant: 'link', className: 'h-auto w-auto p-0 text-[length:inherit] leading-[inherit] not-disabled:active:translate-y-0' },
    ],
    defaultVariants: { variant: 'primary', size: 'md', iconOnly: false },
  },
)

type ButtonBaseProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export type ButtonProps =
  | (ButtonBaseProps & {
      /** Render the single child element (for example a link) with button styles. */
      asChild?: false
      /** Disables the button and shows a spinner; the width stays the same. */
      loading?: boolean
    })
  | (Omit<ButtonBaseProps, 'disabled'> & {
      /** Render the single child element (for example a link) with button styles. */
      asChild: true
      loading?: never
      disabled?: never
    })

/** The props of a native `<button>` Button: derive wrapper props from this, since `Omit` on the ButtonProps union loses `disabled` and `loading`. */
export type ButtonNativeProps = Extract<ButtonProps, { asChild?: false }>

/**
 * Rules:
 * - One primary button per view or area. Everything else is secondary, outline or ghost.
 * - Only the primary button carries the gradient; one per view.
 * - Danger only for actions that destroy data.
 * - Icon-only buttons need an accessible label and a tooltip.
 * - Loading keeps the button width and disables it, so it cannot be clicked twice.
 * - Defaults to `type="button"`; pass `type="submit"` for the form's submit button.
 * - A link (asChild) is never disabled or loading; render a Button without asChild for those states.
 * - `variant="link"` is a text action inside a sentence or beside a field label ("Forgot password?"). To go to another page, use Link. It takes the
 *   sentence's size; `size` and `iconOnly` do not change it. Its hit area is 24px high.
 * - The link variant never shows a spinner: `loading` only disables it. Confirm the action with a toast.
 */
export function Button({ className, variant, size, iconOnly, asChild = false, loading = false, disabled, type, children, ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, iconOnly }), className)
  if (asChild) {
    return <Slot.Root data-slot="button" className={classes} {...props}>{children}</Slot.Root>
  }
  return (
    <button
      data-slot="button"
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && variant !== 'link' && <Spinner />}
      {children}
    </button>
  )
}

/**
 * Joins related actions of equal weight (previous, today, next). Never a primary inside a group.
 */
export function ButtonGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="button-group"
      role="group"
      className={cn(
        'inline-flex *:rounded-none *:first:rounded-s-md *:last:rounded-e-md [&>*+*]:-ms-px *:focus-visible:z-10',
        className,
      )}
      {...props}
    />
  )
}
