import { cva } from 'class-variance-authority'
import { Check, Circle } from 'lucide-react'
import { DropdownMenu as MenuPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { floatingMotion } from '../../lib/motion.js'
import { listGroupHeadingClasses, listRowClasses } from '../select/select.js'

export const DropdownMenu = MenuPrimitive.Root
export const DropdownMenuTrigger = MenuPrimitive.Trigger
export const DropdownMenuGroup = MenuPrimitive.Group
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup

const itemVariants = cva(
  [listRowClasses, 'data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-muted [&_svg:not([class*=size-])]:size-4 [&_svg]:shrink-0'],
  {
    variants: {
      variant: {
        default: 'data-[highlighted]:bg-surface-2',
        danger: 'text-danger data-[highlighted]:bg-danger-soft data-[highlighted]:text-danger-soft-fg',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

/**
 * Rules:
 * - For actions, and for a setting that takes effect at once (playback speed, caption language): radio or checkbox items that show the present choice. A value that a form saves is a Select.
 * - `container` opens the menu inside that element instead of `document.body`, for an element shown full screen, where anything outside it is not seen.
 * - The destructive item comes last, after a separator, in red (`variant="danger"`). It opens a confirm dialog.
 * - A dialog opened from a menu item has no Trigger of its own, and the item is gone when it closes, so the dialog cannot return focus by itself: keep a ref on the menu button and focus it in `onCloseAutoFocus` on the dialog content (after `preventDefault()`).
 * - Row actions: leave out an action that does not apply to the row, rather than disabling it, since keyboard users skip disabled items without knowing why. When no action applies, leave out the menu button.
 * - In forced colors (Windows contrast themes) the highlighted item, the destructive one too, has a Highlight outline inside.
 * - In forced colors (Windows contrast themes) the separator is drawn in the text colour and the destructive item loses its red, so its words and its place after the separator must tell it.
 * - In forced colors (Windows contrast themes) a disabled item is grey.
 * - In forced colors (Windows contrast themes) icons take the text colour of their item, a product's own icon colour included.
 * - Accessibility: Radix `menu` opened from its trigger button: Enter opens, arrow keys move, Enter selects, Esc closes and returns focus to the trigger; checkbox items are `menuitemcheckbox`. Name an icon-only trigger with `aria-label`.
 */
export function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = 'start',
  container,
  ...props
}: ComponentProps<typeof MenuPrimitive.Content> & { container?: HTMLElement | null }) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        className={cn('z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[220px] overflow-y-auto rounded-md border border-border bg-surface p-1 text-fg shadow-md focus-visible:outline-none', floatingMotion, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  )
}

export function DropdownMenuItem({
  className,
  variant,
  ...props
}: ComponentProps<typeof MenuPrimitive.Item> & { variant?: 'default' | 'danger' }) {
  return <MenuPrimitive.Item data-slot="dropdown-menu-item" className={cn(itemVariants({ variant }), className)} {...props} />
}

export function DropdownMenuCheckboxItem({ className, children, ...props }: ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(itemVariants(), 'relative ps-8', className)} {...props}>
      <MenuPrimitive.ItemIndicator className="absolute start-2 text-primary">
        <Check aria-hidden />
      </MenuPrimitive.ItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({ className, children, ...props }: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(itemVariants(), 'relative ps-8', className)} {...props}>
      <MenuPrimitive.ItemIndicator className="absolute start-2 text-primary">
        <Circle className="size-2 fill-current" aria-hidden />
      </MenuPrimitive.ItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label data-slot="dropdown-menu-label" className={cn(listGroupHeadingClasses, className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
}

export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn('ms-auto font-mono text-caption text-fg-muted', className)} {...props} />
}
