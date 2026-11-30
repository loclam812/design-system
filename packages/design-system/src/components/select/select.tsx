import { Check, ChevronDown } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { controlFocusClasses } from '../input/input.js'

export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

export const listRowClasses = 'flex h-[calc(var(--spacing-control-sm)+2px)] cursor-pointer select-none items-center gap-2 rounded-sm px-2 text-body outline-none'
export const listGroupHeadingClasses = 'px-2 pb-0.5 pt-1.5 text-[11px] uppercase tracking-[.06em] text-fg-muted'

export const selectTriggerClasses = [
  'flex h-control w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-left text-body text-fg',
  'transition-colors',
  controlFocusClasses,
  'data-[placeholder]:text-fg-muted data-[state=open]:border-primary aria-invalid:data-[state=open]:border-danger',
  'cursor-pointer disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted',
  '[&>span]:truncate',
]

// Only Select keeps a halo on its open trigger: its list shows no focus ring of its own. Combobox and the pickers move
// focus into the popup, which draws the ring, so a halo there would show two focus rings.
const selectOpenRingClasses =
  'data-[state=open]:ring-2 data-[state=open]:ring-ring data-[state=open]:shadow-[0_0_0_7px_var(--glow)] aria-invalid:data-[state=open]:ring-danger-ring aria-invalid:data-[state=open]:shadow-none'

/**
 * Rules:
 * - Select for more than 5 options, RadioGroup for fewer.
 * - The open list marks the current value with a check. Unavailable options stay in the list, disabled, with the reason.
 *
 * Inside a Field, wrap the TRIGGER, not the root (the root renders no element, so FieldControl on it
 * wires nothing): `<Select><FieldControl><SelectTrigger>...</SelectTrigger></FieldControl><SelectContent/></Select>`.
 * Inside a Field, `aria-required` reaches the trigger. For native form validation set `required` on `Select` (the Radix root),
 * which marks its hidden native select required.
 */
export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger data-slot="select-trigger" className={cn(selectTriggerClasses, selectOpenRingClasses, className)} {...props}>
      {children}
      <SelectPrimitive.Icon asChild><ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden /></SelectPrimitive.Icon>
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
        'relative pr-8',
        'data-[highlighted]:bg-surface-2 data-[state=checked]:font-medium data-[state=checked]:text-primary-soft-fg',
        'data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-muted data-[disabled]:hover:bg-transparent',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 text-primary">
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
