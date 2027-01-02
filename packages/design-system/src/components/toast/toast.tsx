import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { cn } from '../../lib/cn.js'
import { useWords } from '../../lib/language.js'
import { buttonVariants } from '../button/button.js'
import { type ExternalToast, Toaster as Sonner, toast as sonnerToast, type ToasterProps } from 'sonner'

type Show = (message: Parameters<typeof sonnerToast>[0], options?: ExternalToast) => string | number

const persistent = (options?: ExternalToast) => (options?.action ? { duration: Infinity, closeButton: true, ...options } : options)
const keep = (show: Show): Show => (message, options) => show(message, persistent(options))

/** Sonner's toast; one with an `action` stays until people act or close it. */
export const toast: typeof sonnerToast = Object.assign(keep(sonnerToast), {
  ...sonnerToast,
  success: keep(sonnerToast.success),
  error: keep(sonnerToast.error),
  info: keep(sonnerToast.info),
  warning: keep(sonnerToast.warning),
  message: keep(sonnerToast.message),
})

/**
 * Rules:
 * - Confirms an action the user just took; it never asks for a response.
 * - Closes by itself after about 4 seconds. A problem the user must act on is an Alert or a dialog.
 * - A toast with an `action` (Undo) stays until people act or close it.
 * - Bottom right, at most 3 stacked.
 * - While a BottomNav shows, toasts rise above it, so neither is hidden. A product that passes its own `offset` or `mobileOffset` adds `var(--bottom-nav-height, 0px)` to its bottom value.
 * - Render one Toaster near the app root; call `toast.success('Saved')` from anywhere.
 * - In forced colors (Windows contrast themes) icons take the text colour: the tone is told by the icon shape and the words, not by hue.
 * - Accessibility: Sonner renders one `region` named "Notifications" that is a polite live region (`aria-live="polite"`), so each toast is announced without taking focus; Alt+T moves focus into it; a toast with an `action` has real buttons (the action and a close button named "Close toast") and stays until used; the status icons are hidden from assistive tech, and the words carry the meaning, not the colour.
 */
export function Toaster({ toastOptions, ...props }: ToasterProps) {
  const words = useWords('Toaster')
  return (
    <Sonner
      containerAriaLabel={words?.containerAriaLabel}
      position="bottom-right"
      visibleToasts={3}
      offset={{ bottom: 'calc(24px + var(--bottom-nav-height, 0px))' }}
      mobileOffset={{ bottom: 'calc(16px + var(--bottom-nav-height, 0px))' }}
      duration={4000}
      icons={{
        success: <CircleCheck data-slot="toast-icon" className="size-4 text-success" aria-hidden />,
        warning: <TriangleAlert data-slot="toast-icon" className="size-4 text-warning-soft-fg" aria-hidden />,
        error: <CircleAlert data-slot="toast-icon" className="size-4 text-danger" aria-hidden />,
        info: <Info data-slot="toast-icon" className="size-4 text-primary" aria-hidden />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: words?.closeButtonAriaLabel,
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn('flex w-[356px] max-w-full items-start gap-2.5 rounded-md border border-border bg-surface p-3 text-small text-fg shadow-md', toastOptions?.classNames?.toast),
          title: cn('font-semibold', toastOptions?.classNames?.title),
          description: cn('text-fg-muted', toastOptions?.classNames?.description),
          icon: cn('mt-0.5', toastOptions?.classNames?.icon),
          actionButton: cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'shrink-0', toastOptions?.classNames?.actionButton),
          cancelButton: cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'shrink-0', toastOptions?.classNames?.cancelButton),
          closeButton: cn(buttonVariants({ variant: 'ghost', size: 'sm', iconOnly: true }), 'order-last ms-auto shrink-0', toastOptions?.classNames?.closeButton),
        },
      }}
      {...props}
    />
  )
}
