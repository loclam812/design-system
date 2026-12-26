import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { LabelledControl } from '../../lib/labelled-control.js'

/**
 * Rules:
 * - One choice from 2 to 5 options. More than 5: use Select.
 * - A disabled option says why, for example "fully booked".
 * - The group needs a name: inside Field it is labelled by the field label, otherwise pass `aria-label` or `aria-labelledby`.
 * - Accessibility: `role="radiogroup"` named by `aria-label`, `aria-labelledby` or the Field label; each item is a `radio` named by its `label` (a real `<label>`, so a click on it selects) and described by `description`; the arrow keys move focus and select, skipping disabled items.
 */
export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-2', className)} {...props} />
}

export interface RadioGroupItemProps extends ComponentProps<typeof RadioGroupPrimitive.Item> {
  label?: ReactNode
  description?: ReactNode
}

/**
 * Rules:
 * - Pass `label` so the whole label is clickable, not only the dot. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not select the item. With `label`, `className` styles the whole row; without it, the dot. Without `label`, name the item with `aria-label`.
 * - In forced colors (Windows contrast themes) the chosen item shows a filled dot, grey when disabled; a disabled circle is not dimmed.
 * - In forced colors (Windows contrast themes) an invalid circle has a 2px border; a valid one has 1px.
 */
export function RadioGroupItem({ label, description, className, ...props }: RadioGroupItemProps) {
  const item = (describedBy?: string) => (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        'inline-grid size-4 shrink-0 place-items-center rounded-full border border-border-strong bg-surface transition-colors',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'enabled:hover:data-[state=unchecked]:bg-surface-2 enabled:hover:data-[state=checked]:bg-primary-hover enabled:active:data-[state=unchecked]:bg-surface-3 enabled:active:data-[state=checked]:bg-primary-press',
        focusRing,
        'data-state:aria-invalid:border-danger in-aria-invalid:border-danger data-state:aria-checked:in-aria-invalid:border-danger in-aria-invalid:focus-visible:ring-danger-ring in-aria-invalid:focus-visible:shadow-none',
        'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        !label && className,
      )}
      {...props}
      aria-describedby={label ? describedBy : props['aria-describedby']}
    >
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" className="size-full rounded-full shadow-[inset_0_0_0_3px_var(--color-surface)]" />
    </RadioGroupPrimitive.Item>
  )
  if (!label) return item()
  return <LabelledControl label={label} description={description} className={className} describedBy={props['aria-describedby']}>{item}</LabelledControl>
}
