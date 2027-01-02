import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { Dialog as DialogPrimitive, Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { Button, type ButtonProps } from '../button/button.js'
import { dialogMotion, scrimMotion } from '../../lib/motion.js'
import { usePortalContainer } from '../../lib/portal-container.js'
import { useReturnFocus } from '../../lib/return-focus.js'
import { useLabels } from '../../lib/language.js'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

export const dialogScrimClasses = `fixed inset-0 z-50 bg-scrim ${scrimMotion}`

export const dialogPanelVariants = cva(
  [
    'fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-lg border border-border bg-surface p-5 text-fg shadow-lg focus-visible:outline-none',
    dialogMotion,
  ],
  {
    variants: {
      size: {
        sm: 'max-w-[360px]',
        md: 'max-w-[420px]',
        lg: 'max-w-[560px]',
        xl: 'max-w-[960px]',
        full: [
          'inset-4 h-[calc(100dvh-32px)] translate-x-0 translate-y-0',
          'max-[760px]:inset-0 max-[760px]:h-dvh max-[760px]:max-h-none max-[760px]:w-full max-[760px]:rounded-none max-[760px]:border-0',
          'pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))]',
        ],
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export const dialogFooterClasses =
  'mt-1 flex shrink-0 flex-col-reverse gap-2 max-[479px]:*:w-full min-[480px]:flex-row min-[480px]:justify-end'

export const dialogTitleClasses = 'text-h2 font-semibold'
export const dialogDescriptionClasses = 'text-body text-fg-muted [&_strong]:font-semibold [&_strong]:text-fg'
// The body scrolls, which would clip a field's 7px focus glow; -m-2 p-2 gives the glow room without moving the content.
export const dialogBodyClasses =
  '-m-2 min-h-0 flex-1 overflow-y-auto p-2 [@media(max-height:479px)]:flex-[1_0_auto]'

export interface DialogLabels {
  close?: string
}

export function CloseIconButton({ labels, className, ...props }: ButtonProps & { labels?: DialogLabels }) {
  labels = useLabels('Dialog', labels)
  return (
    <Button variant="ghost" size="sm" iconOnly aria-label={labels?.close ?? 'Close'} className={cn('text-fg-muted', className)} {...props}>
      <X aria-hidden />
    </Button>
  )
}

export function DialogCloseButton({ labels, className }: { labels?: DialogLabels; className?: string }) {
  return (
    <DialogPrimitive.Close asChild>
      <CloseIconButton labels={labels} className={cn('absolute end-3 top-3', className)} />
    </DialogPrimitive.Close>
  )
}

export interface DialogContentProps extends ComponentProps<typeof DialogPrimitive.Content>, VariantProps<typeof dialogPanelVariants> {
  /** Shows the built-in X. On by default. */
  showClose?: boolean
  labels?: DialogLabels
}

/**
 * Rules:
 * - A plain Dialog (forms, details) always has an X. X, Esc and the scrim only close (the scrim not in `full`); they never send a request.
 * - Primary action on the right, everywhere in the library. Below 480px the buttons stack full width with the primary on top.
 * - Default focus never lands on a destructive button.
 * - Bold only the facts that decide the click: who, when, and what can't be undone. The rest stays muted.
 * - Long content scrolls inside DialogBody; the header and footer stay visible.
 * - In a window lower than 480px (400% zoom, a phone on its side) the header and footer scroll with the body, in every size.
 * - `size="xl"` (960px) only for content that needs the width, such as a picture or video beside a list; a form stays `sm` to `lg`.
 * - `size="full"` for a table or a document beside a form, in a task that returns to the same place on the page; a long form is a page.
 * - `full` is the window less 16px on every side and always fills the height, with the footer at the bottom when the body is short; below 760px it is the whole window. Its content and X keep clear of the safe areas (a notch) at every width. Put the growing content in DialogBody; a form around the body and footer takes `className="contents"`.
 * - A press on the scrim does not close a `full` dialog and leaves the focus where it was; X, Esc and the footer close it.
 * - One more layer may open on a `full` dialog: an AlertDialog or a small Dialog, never a Sheet.
 * - Closing a `full` dialog with unsaved work asks first with the "Save changes?" AlertDialog, opened by the product; when the work cannot be saved as it is (a flow not yet sent), it asks "Discard changes?" with Keep editing and Discard.
 * - For a decision that needs an answer (destructive or irreversible), use AlertDialog.
 * - Words come in `labels` (close).
 * - When Save sends a request, keep the dialog open until it ends: control `open`, set `loading` on Save and `disabled` on Cancel and the fields, and ignore `onOpenChange` while it runs. Close on success; on failure stay open and show the error.
 * - Accessibility: `role="dialog"` named by DialogTitle and described by DialogDescription, modal so Tab stays inside; focus moves into it on open and returns on close to what had it when the dialog opened, the trigger or any other control; when that is gone by then (a menu item, a removed row), send focus on with `onCloseAutoFocus` and `preventDefault()`; Escape, the X and the scrim close it (in `size="full"` the scrim does not); the X is an icon button named "Close" (`labels.close`) with its icon hidden.
 */
export function DialogContent({ className, size, showClose = true, labels, children, onCloseAutoFocus, onPointerDownOutside, ...props }: DialogContentProps) {
  const returnFocus = useReturnFocus(onCloseAutoFocus)
  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className={dialogScrimClasses}
        // A press on the scrim of a full dialog must not take the focus out of the field being typed in.
        onMouseDown={size === 'full' ? (event) => event.preventDefault() : undefined}
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogPanelVariants({ size }), className)}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event)
          if (size === 'full') event.preventDefault()
        }}
        {...props}
      >
        {returnFocus.opener}
        <Slot.Slottable>{children}</Slot.Slottable>
        {showClose && (
          <DialogCloseButton
            labels={labels}
            className={size === 'full' ? 'end-[max(0.75rem,env(safe-area-inset-left),env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))]' : undefined}
          />
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn('grid shrink-0 gap-1 pe-8', className)} {...props} />
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn(dialogTitleClasses, className)} {...props} />
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(dialogDescriptionClasses, className)}
      {...props}
    />
  )
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" className={cn(dialogFooterClasses, className)} {...props} />
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-body" className={cn(dialogBodyClasses, className)} {...props} />
}
