import { AlertDialog as AlertDialogPrimitive, Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { Button, type ButtonProps } from '../button/button.js'
import {
  CloseIconButton, DialogFooter, dialogDescriptionClasses, dialogPanelVariants, dialogScrimClasses, dialogTitleClasses,
  type DialogContentProps,
} from '../dialog/dialog.js'
import { usePortalContainer } from '../../lib/portal-container.js'
import { useReturnFocus } from '../../lib/return-focus.js'

export const AlertDialog = AlertDialogPrimitive.Root
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

export interface AlertDialogContentProps
  extends ComponentProps<typeof AlertDialogPrimitive.Content>, Pick<DialogContentProps, 'showClose' | 'labels'> {
  size?: Exclude<DialogContentProps['size'], 'xl' | 'full'>
}

/**
 * Rules:
 * - Needs an answer: the scrim does nothing, Esc cancels. X, Esc and the scrim never send a request.
 * - The X is off by default; its name comes in `labels` (close). Turn it on (`showClose`) when both buttons act (Discard / Save): the X is then the only way out that sends nothing.
 *   Leave it off when the secondary button only closes ("Keep subscription" already closes).
 *   When both buttons act, make both AlertDialogAction (Discard as `variant="outline"`) and mark the safe one with `autoFocus`.
 * - Primary action on the right. Below 480px the buttons stack full width with the primary on top.
 * - Default focus is Cancel (Radix default), or the AlertDialogAction marked `autoFocus`. Never on a destructive button:
 *   an accidental Enter must never destroy data. In a save dialog the focus belongs on Save, not Discard.
 * - Bold only the facts that decide the click, with AlertDialogFacts inside AlertDialogDescription: who, when, and what can't be undone.
 * - One button only acknowledges. If the user need not stop, use a toast instead.
 * - When the action sends a request, keep the dialog open until it ends: control `open`, call `event.preventDefault()` in the action's `onClick` (it closes the dialog otherwise), set `loading` on it and `disabled` on Cancel, and ignore `onOpenChange` while it runs. Close on success; on failure stay open and show the error.
 * - Accessibility: role `alertdialog` named by AlertDialogTitle and described by AlertDialogDescription; focus is trapped inside, lands on Cancel (or the `autoFocus` action) on open and returns on close to what had it when the dialog opened, the trigger or any other control (when that is gone by then, such as a menu item or a removed row, send it on with `onCloseAutoFocus` and `preventDefault()`); Esc cancels and the scrim does nothing; the optional X is named from `labels`.
 */
export function AlertDialogContent({ className, size, showClose = false, labels, children, onOpenAutoFocus, onCloseAutoFocus, ...props }: AlertDialogContentProps) {
  const returnFocus = useReturnFocus(onCloseAutoFocus)
  return (
    <AlertDialogPrimitive.Portal container={usePortalContainer()}>
      <AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" className={dialogScrimClasses} />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(dialogPanelVariants({ size }), className)}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event)
          if (event.defaultPrevented) return
          const target = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>('[data-autofocus]')
          if (!target) return
          event.preventDefault()
          target.focus()
        }}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        {...props}
      >
        {returnFocus.opener}
        {showClose && (
          <AlertDialogPrimitive.Cancel asChild>
            <CloseIconButton labels={labels} className="absolute end-3 top-3" />
          </AlertDialogPrimitive.Cancel>
        )}
        <Slot.Slottable>{children}</Slot.Slottable>
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  )
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-header" className={cn('grid shrink-0 gap-1', className)} {...props} />
}

export const AlertDialogFooter = DialogFooter

export function AlertDialogTitle({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn(dialogTitleClasses, 'pe-8', className)} {...props} />
}

export function AlertDialogDescription({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn(dialogDescriptionClasses, className)} {...props} />
}

/** The line of facts that decide the click (who, when, what). Place it first inside AlertDialogDescription so it is announced. */
export function AlertDialogFacts({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="alert-dialog-facts" className={cn('block font-semibold text-fg', className)} {...props} />
}

export type AlertDialogActionProps = ButtonProps & {
  /** Default focus on open. Use on the safe button when both buttons act. */
  autoFocus?: boolean
}

export function AlertDialogAction({ variant = 'primary', autoFocus, ...props }: AlertDialogActionProps) {
  return (
    <AlertDialogPrimitive.Action asChild>
      <Button variant={variant} data-autofocus={autoFocus ? '' : undefined} {...props} />
    </AlertDialogPrimitive.Action>
  )
}

export function AlertDialogCancel({ variant = 'outline', ...props }: ButtonProps) {
  return (
    <AlertDialogPrimitive.Cancel asChild>
      <Button variant={variant} {...props} />
    </AlertDialogPrimitive.Cancel>
  )
}
