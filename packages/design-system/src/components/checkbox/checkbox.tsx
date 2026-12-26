import { Check, Minus } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { LabelledControl } from '../../lib/labelled-control.js'

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  label?: ReactNode
  description?: ReactNode
}

/**
 * Rules:
 * - For independent options; each one can be on or off. A list of up to about 7; from 8, or when search helps, use MultiSelect.
 * - Indeterminate only on a parent "select all" when some children are checked.
 * - Pass `label` so the whole label is clickable, not only the box. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not toggle the box. With `label`, `className` styles the whole row (for example `col-span-full`); without it, the box. Without `label`, name the box with `aria-label` or wrap it in your own `<label>`.
 * - In forced colors (Windows contrast themes) a disabled box is grey at full strength.
 * - In forced colors (Windows contrast themes) an invalid box has a 2px border; a valid one has 1px.
 * - Accessibility: role `checkbox`; Tab reaches it and Space toggles it; the indeterminate state is exposed as `aria-checked="mixed"`; `aria-invalid` marks an error. `label` names it and `description` is linked with `aria-describedby`.
 */
export function Checkbox({ label, description, className, ...props }: CheckboxProps) {
  const box = (describedBy?: string) => (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'inline-grid size-4 shrink-0 place-content-center rounded-[min(4px,var(--radius-sm))] border border-border-strong bg-surface text-primary-fg transition-colors',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
        'enabled:hover:data-[state=unchecked]:bg-surface-2 enabled:hover:data-[state=checked]:bg-primary-hover enabled:hover:data-[state=indeterminate]:bg-primary-hover enabled:active:data-[state=unchecked]:bg-surface-3 enabled:active:data-[state=checked]:bg-primary-press enabled:active:data-[state=indeterminate]:bg-primary-press',
        focusRing,
        'data-state:aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-ring aria-invalid:focus-visible:shadow-none',
        'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        'motion-safe:data-[state=checked]:animate-pop',
        !label && className,
      )}
      {...props}
      aria-describedby={label ? describedBy : props['aria-describedby']}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-content-center">
        <Check className="hidden size-3 motion-safe:animate-draw stroke-[3] [stroke-dasharray:24] [[data-state=checked]>&]:block" aria-hidden />
        <Minus className="hidden size-3 stroke-[3] [[data-state=indeterminate]>&]:block" aria-hidden />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
  if (!label) return box()
  return <LabelledControl label={label} description={description} className={className} describedBy={props['aria-describedby']}>{box}</LabelledControl>
}
