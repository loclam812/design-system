import { cva, type VariantProps } from 'class-variance-authority'
import { Dialog as SheetPrimitive, Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { CloseIconButton, type DialogLabels, dialogDescriptionClasses, dialogFooterClasses, dialogScrimClasses, dialogTitleClasses } from '../dialog/dialog.js'
import { usePortalContainer } from '../../lib/portal-container.js'
import { useReturnFocus } from '../../lib/return-focus.js'

export const Sheet = SheetPrimitive.Root
export const SheetTrigger = SheetPrimitive.Trigger
export const SheetClose = SheetPrimitive.Close

const sheetVariants = cva(
  'fixed inset-y-0 z-50 flex w-full flex-col bg-surface text-fg shadow-lg focus-visible:outline-none motion-reduce:transition-none [@media(max-height:479px)]:overflow-y-auto',
  {
    variants: {
      side: {
        right: 'right-0 border-l border-border data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right',
        left: 'left-0 border-r border-border data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left',
      },
      size: {
        md: 'min-[480px]:w-[400px]',
        lg: 'min-[480px]:w-[640px]',
        xl: 'min-[760px]:w-[min(960px,calc(100%-48px))] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] px-[max(env(safe-area-inset-left),env(safe-area-inset-right))]',
      },
    },
    defaultVariants: { side: 'right', size: 'md' },
  },
)

export interface SheetContentProps extends ComponentProps<typeof SheetPrimitive.Content>, VariantProps<typeof sheetVariants> {}

/**
 * Rules:
 * - For the details or edit form of one item from a list. The list stays visible on wide screens.
 * - Opens from the right, 400px wide (640px for long forms), full width below 480px.
 * - `size="xl"` is for two things side by side (a preview and its details), not for a long form: 960px from 760px of window width, never wider than the window less 48px, the whole window below 760px. Its content keeps clear of the safe areas (a notch) at every width.
 * - In a window lower than 480px (400% zoom, a phone on its side) the header and footer scroll with the body, in every size.
 * - Always has an X (in SheetHeader), named from SheetHeader's `labels` (close). Primary action on the right in the footer.
 * - Closing with unsaved changes asks first, using the "Save changes?" AlertDialog, which the product opens; an `xl` sheet most of all. When the work cannot be saved as it is (a flow not yet sent), it asks "Discard changes?" with Keep editing and Discard.
 * - A sheet or dialog opened without its own Trigger returns focus by itself. When the control that opened it is gone by then (a menu item, a removed row), send focus on with `onCloseAutoFocus` and `preventDefault()` on its content.
 * - One level only. A sheet never opens another sheet.
 * - Accessibility: A modal `dialog` named by SheetTitle; focus is trapped inside and returns on close to what had it when the sheet opened, the trigger or any other control; Esc, a scrim click and the X (named from `labels`) close it.
 */
export function SheetContent({ className, side, size, children, onCloseAutoFocus, ...props }: SheetContentProps) {
  const returnFocus = useReturnFocus(onCloseAutoFocus)
  return (
    <SheetPrimitive.Portal container={usePortalContainer()}>
      <SheetPrimitive.Overlay data-slot="sheet-overlay" className={dialogScrimClasses} />
      <SheetPrimitive.Content data-slot="sheet-content" className={cn(sheetVariants({ side, size }), className)} onCloseAutoFocus={returnFocus.onCloseAutoFocus} {...props}>
        {returnFocus.opener}
        <Slot.Slottable>{children}</Slot.Slottable>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

export function SheetHeader({ className, children, labels, ...props }: ComponentProps<'header'> & { labels?: DialogLabels }) {
  return (
    <header data-slot="sheet-header" className={cn('flex items-start justify-between gap-3 border-b border-border px-5 py-4', className)} {...props}>
      <div className="grid gap-0.5">{children}</div>
      <SheetPrimitive.Close asChild>
        <CloseIconButton labels={labels} className="-me-1.5 -mt-1" />
      </SheetPrimitive.Close>
    </header>
  )
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn(dialogTitleClasses, className)} {...props} />
}

export function SheetDescription({ className, ...props }: ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn(dialogDescriptionClasses, className)} {...props} />
}

export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-body" className={cn('flex-1 overflow-auto px-5 py-4 [@media(max-height:479px)]:flex-[1_0_auto]', className)} {...props} />
}

export function SheetFooter({ className, ...props }: ComponentProps<'footer'>) {
  return <footer data-slot="sheet-footer" className={cn(dialogFooterClasses, 'mt-0 border-t border-border px-5 py-3', className)} {...props} />
}
