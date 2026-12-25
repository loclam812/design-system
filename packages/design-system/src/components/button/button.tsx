import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { Spinner } from '../spinner/spinner.js'
import { buttonVariants } from './button-variants.js'

export { buttonVariants }

type ButtonBaseProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export type ButtonProps =
  | (ButtonBaseProps & {
      /** Render the single child element (for example a link) with button styles. */
      asChild?: false
      /** Shows a spinner over the label and ignores clicks; focus stays and the width stays the same. */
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
 * - Loading keeps the button width and focus and ignores clicks, pointer presses and Enter, Space or ArrowDown (`aria-disabled`, not `disabled`), so it cannot be activated twice or open a menu it triggers.
 * - Defaults to `type="button"`; pass `type="submit"` for the form's submit button.
 * - A link (asChild) is never disabled or loading; render a Button without asChild for those states.
 * - `variant="link"` is a text action inside a sentence or beside a field label ("Forgot password?"). To go to another page, use Link. It takes the
 *   sentence's size; `size` and `iconOnly` do not change it. Its hit area is 24px high.
 * - The link variant never shows a spinner: `loading` only disables it. Confirm the action with a toast.
 * - In forced colors (Windows contrast themes) primary and danger buttons have a 2px border; secondary, outline and ghost 1px.
 * - In forced colors (Windows contrast themes) a disabled button is grey at full strength, and a `link` button is underlined at rest, so it reads as an action.
 * - Accessibility: A native `button`, so Tab reaches it and Enter or Space activates it; its text is its name, and an icon-only button needs an `aria-label`. While loading it stays focusable with `aria-busy` and `aria-disabled`, keeps its label as the name and hides the spinner from assistive tech.
 */
export function Button({ className, variant, size, iconOnly, asChild = false, loading = false, disabled, type, children, onClick, onPointerDown, onKeyDown, ...props }: ButtonProps) {
  const showSpinner = loading && variant !== 'link'
  const classes = cn(buttonVariants({ variant, size, iconOnly }), showSpinner && 'relative', className)
  if (asChild) {
    return <Slot.Root data-slot="button" data-variant={variant ?? 'primary'} className={classes} onClick={onClick} onPointerDown={onPointerDown} onKeyDown={onKeyDown} {...props}>{children}</Slot.Root>
  }
  return (
    <button
      data-slot="button"
      data-variant={variant ?? 'primary'}
      type={type ?? 'button'}
      className={classes}
      disabled={disabled}
      aria-disabled={loading && !disabled ? true : undefined}
      aria-busy={loading || undefined}
      onClick={(event) => {
        if (loading) event.preventDefault()
        else onClick?.(event)
      }}
      onPointerDown={(event) => {
        if (!loading) onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        if (loading && [' ', 'Enter', 'ArrowDown'].includes(event.key)) event.preventDefault()
        else onKeyDown?.(event)
      }}
      {...props}
    >
      {showSpinner ? (
        <>
          <Spinner className="peer absolute inset-0 m-auto" />
          <span className="inline-flex items-center justify-center gap-2 peer-data-shown:opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}

/**
 * Joins related actions of equal weight (previous, today, next). Never a primary inside a group.
 *
 * Rules:
 * - Accessibility: a `group`; name it with `aria-label`. Each button keeps its own Tab stop and its own name.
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
