import { Slider as SliderPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { controlFocusClasses } from '../input/input.js'

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /** One accessible name per thumb, in order. A single thumb can use `aria-label` or `aria-labelledby` instead. */
  thumbLabels?: string[]
}

/**
 * Rules:
 * - Slider only when an approximate value is fine, and the current value is always shown.
 * - In forced colors (Windows contrast themes) the rail is outlined, the range is solid and a pressed thumb is filled; a disabled slider is grey at full strength.
 * - Accessibility: each thumb is a `slider` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, named by `thumbLabels`, `aria-label`, `aria-labelledby` or the Field label, and is its own Tab stop; the arrow keys change the value by `step`, and Home and End jump to the ends; `id`, `aria-describedby`, `aria-invalid` and `aria-required` sit on the thumb.
 *
 * `id`, `aria-describedby`, `aria-invalid` and `aria-required` go to the focusable thumb (the first thumb for `id`),
 * so the slider works inside a Field.
 */
export function Slider({
  className,
  defaultValue,
  value,
  id,
  thumbLabels,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  ...props
}: SliderProps) {
  const thumbs = (value ?? defaultValue ?? [0]).length
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      className={cn(
        'relative flex h-5 w-full cursor-pointer touch-none select-none items-center data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-1.5 grow overflow-hidden rounded-full bg-surface-3">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          id={i === 0 ? id : undefined}
          aria-label={thumbLabels?.[i] ?? (thumbs === 1 ? ariaLabel : undefined)}
          aria-labelledby={thumbs === 1 ? ariaLabelledby : undefined}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          className={cn('block size-4.5 cursor-grab rounded-full border-2 border-primary bg-surface shadow-sm transition-colors not-data-[disabled]:hover:bg-primary-soft not-data-[disabled]:active:bg-primary active:cursor-grabbing data-[disabled]:cursor-not-allowed', controlFocusClasses)}
        />
      ))}
    </SliderPrimitive.Root>
  )
}
