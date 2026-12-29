import { X } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, type RefObject, useId } from 'react'
import { focusRing } from './focus.js'
import { cn } from './cn.js'

// The wrapper follows the two sizes a product gives a trigger: a width of its own, which takes `w-full` off it, and `flex-1`.
export const clearableFieldClasses = 'flex w-full min-w-0 items-center not-has-[>.w-full]:w-auto has-[>.flex-1]:flex-1'

/**
 * The ✕ of a field whose trigger is a button, placed right after that trigger inside `clearableFieldClasses`. It is not a
 * tab stop: `clearOnKey` gives the keyboard Delete and Backspace. The negative margin puts it before the chevron of a
 * `px-3` trigger, so the chevron needs `ms-8` to keep the value from running under it; the end margin makes the ✕ add no
 * width. It is named `label` and then the name of the field, taken from the trigger's `aria-labelledby` or `aria-label`.
 */
export function ClearButton({
  label,
  field,
  trigger,
  onClear,
}: {
  label: string
  field: Pick<ComponentProps<'button'>, 'aria-label' | 'aria-labelledby'>
  trigger: RefObject<HTMLElement | null>
  onClear: () => void
}) {
  const id = useId()
  const labelledBy = field['aria-labelledby']
  const name = field['aria-label']
  return (
    <button
      type="button"
      id={id}
      data-slot="clear-field"
      tabIndex={-1}
      aria-label={!labelledBy && name ? `${label} ${name}` : label}
      aria-labelledby={labelledBy ? `${id} ${labelledBy}` : undefined}
      onClick={() => {
        onClear()
        trigger.current?.focus()
      }}
      className={cn('relative -ms-14 me-8 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-fg-muted hover:bg-surface-2 hover:text-fg [&_svg]:size-3.5', focusRing)}
    >
      <X aria-hidden />
    </button>
  )
}

export function clearOnKey(event: KeyboardEvent, onClear: () => void) {
  if (event.defaultPrevented || (event.key !== 'Delete' && event.key !== 'Backspace')) return
  event.preventDefault()
  onClear()
}
