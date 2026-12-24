import { Check, ChevronDown } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { cn } from '../../lib/cn.js'
import { Spinner } from '../spinner/spinner.js'
import { floatingMotion } from '../../lib/motion.js'
import { openRing } from '../../lib/focus.js'
import { controlFocusClasses, triggerHoverClasses } from '../input/input.js'

export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

export const listRowClasses = 'flex h-[calc(var(--spacing-control-sm)+2px)] cursor-pointer select-none items-center gap-2 rounded-sm px-2 text-body outline-none'
export const listGroupHeadingClasses = 'px-2 pb-0.5 pt-1.5 text-micro uppercase tracking-[.06em] text-fg-muted'

export const selectTriggerClasses = [
  'flex h-control w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-start text-body text-fg',
  'transition-colors',
  triggerHoverClasses,
  controlFocusClasses,
  'data-[placeholder]:text-fg-muted data-[state=open]:border-primary aria-invalid:data-[state=open]:border-danger',
  openRing,
  'aria-invalid:data-[state=open]:ring-danger-ring aria-invalid:data-[state=open]:shadow-none',
  'cursor-pointer aria-busy:cursor-progress disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted',
  '[&>span]:truncate',
]


/**
 * Rules:
 * - Select for more than 5 options, RadioGroup for fewer.
 * - The open list marks the current value with a check. Unavailable options stay in the list, disabled, with the reason.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline while the list is open.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an unavailable option is grey.
 * - In forced colors (Windows contrast themes) the separator between groups is drawn in the text colour.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: A Radix `combobox` trigger opening a `listbox` of `option`s: Enter, Space or ↓ opens it, arrow keys move, Enter picks; disabled options stay listed and cannot be picked. `aria-invalid` and `aria-required` reach the trigger, which a Field label names.
 *
 * Inside a Field, wrap the TRIGGER, not the root (the root renders no element, so FieldControl on it
 * wires nothing): `<Select><FieldControl><SelectTrigger>...</SelectTrigger></FieldControl><SelectContent/></Select>`.
 * Inside a Field, `aria-required` reaches the trigger. For native form validation set `required` on `Select` (the Radix root),
 * which marks its hidden native select required.
 */
export function SelectTrigger({ className, children, loading, ...props }: ComponentProps<typeof SelectPrimitive.Trigger> & { loading?: boolean }) {
  return (
    <SelectPrimitive.Trigger data-slot="select-trigger" className={cn(selectTriggerClasses, className)} {...props} {...blockWhile(loading)}>
      {children}
      {loading ? <Spinner className="text-fg-muted" /> : <SelectPrimitive.Icon asChild><ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden /></SelectPrimitive.Icon>}
    </SelectPrimitive.Trigger>
  )
}

export function SelectContent({ className, children, position = 'popper', sideOffset = 6, ...props }: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          'z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-y-auto rounded-md border border-border bg-surface p-1 text-fg shadow-md',
          floatingMotion,
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="grid gap-px">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        listRowClasses,
        'relative pe-8',
        'data-[highlighted]:bg-surface-2 data-[state=checked]:font-medium data-[state=checked]:text-primary-soft-fg',
        'data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-muted data-[disabled]:hover:bg-transparent',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute end-2 text-primary">
        <Check className="size-4" aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(listGroupHeadingClasses, className)}
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
}
