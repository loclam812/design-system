import { Check, ChevronDown } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import { type ComponentProps, useLayoutEffect, useRef, useState } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { ClearButton, clearableFieldClasses, clearOnKey } from '../../lib/clear-button.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { cn } from '../../lib/cn.js'
import { Spinner } from '../spinner/spinner.js'
import { floatingMotion } from '../../lib/motion.js'
import { useLabels } from '../../lib/language.js'
import { selectTriggerClasses } from './select-classes.js'

export { selectTriggerClasses }

export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

export const listRowClasses = 'flex h-[calc(var(--spacing-control-sm)+2px)] cursor-pointer select-none items-center gap-2 rounded-sm px-2 text-body outline-none'
export const listGroupHeadingClasses = 'px-2 pb-0.5 pt-1.5 text-micro uppercase tracking-[.06em] text-fg-muted'

const defaultLabels = { clear: 'Clear' }

/**
 * Rules:
 * - Select for more than 5 options, RadioGroup for fewer.
 * - The open list marks the current value with a check. Unavailable options stay in the list, disabled, with the reason.
 * - For an optional select pass `onClear` to the trigger and empty the value there (`''` shows the placeholder again): with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. A disabled, read-only or loading trigger has no ✕. Pass `onClear` always, not only while there is a value: the ✕ hides itself without one.
 * - The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Doctor".
 * - With `onClear` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
 * - In forced colors (Windows contrast themes) the ✕ takes the text colour.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline while the list is open.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an unavailable option is grey.
 * - In forced colors (Windows contrast themes) the separator between groups is drawn in the text colour.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: A Radix `combobox` trigger opening a `listbox` of `option`s: Enter, Space or ↓ opens it, arrow keys move, Enter picks; disabled options stay listed and cannot be picked. `aria-invalid` and `aria-required` reach the trigger, which a Field label names. The ✕ is a button beside the trigger, named with the field, not in the tab order; Delete or Backspace on the trigger clear the value, and focus stays on the trigger.
 *
 * Inside a Field, wrap the TRIGGER, not the root (the root renders no element, so FieldControl on it
 * wires nothing): `<Select><FieldControl><SelectTrigger>...</SelectTrigger></FieldControl><SelectContent/></Select>`.
 * Inside a Field, `aria-required` reaches the trigger. For native form validation set `required` on `Select` (the Radix root),
 * which marks its hidden native select required.
 */
export function SelectTrigger({
  className,
  children,
  loading,
  onClear,
  labels,
  ref,
  onKeyDown,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger> & {
  loading?: boolean
  /** Makes the select clearable: empty the value here. Pass it always; the ✕ shows only with a value. */
  onClear?: () => void
  labels?: { clear?: string }
}) {
  labels = useLabels('Select', labels)
  const words = mergeLabels(defaultLabels, labels)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mergedRef = useMergedRef(triggerRef, ref)
  const [filled, setFilled] = useState(false)
  const clearable = onClear !== undefined
  // The wrapper stays once it was there: taking it away would mount a new trigger and drop focus.
  const wrapped = useRef(false)
  const refocus = useRef(false)
  if (clearable && !wrapped.current) {
    const mounted = triggerRef.current
    const popup = mounted && document.getElementById(mounted.getAttribute('aria-controls') ?? '')
    refocus.current = mounted !== null && (document.activeElement === mounted || popup?.contains(document.activeElement) === true)
    wrapped.current = true
  }

  // Adding the wrapper mounts a new trigger. Radix then returns focus to the old one, which is gone, so it lands on the body.
  useLayoutEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    setTimeout(() => {
      if (document.activeElement === document.body) triggerRef.current?.focus()
    })
  })

  // Radix keeps the value to itself; the trigger's attributes say whether there is one and whether it may change.
  useLayoutEffect(() => {
    const node = triggerRef.current
    if (!clearable || !node) return
    const read = () => setFilled(!node.matches('[data-placeholder], :disabled, [aria-readonly="true"]'))
    read()
    const observer = new MutationObserver(read)
    observer.observe(node, { attributeFilter: ['data-placeholder', 'disabled', 'aria-readonly'] })
    return () => observer.disconnect()
  }, [clearable])

  const showClear = clearable && filled && !loading
  const trigger = (
    <SelectPrimitive.Trigger
      ref={mergedRef}
      data-slot="select-trigger"
      className={cn(selectTriggerClasses, className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (showClear) clearOnKey(event, onClear)
      }}
      {...props}
      {...blockWhile(loading)}
    >
      {children}
      {loading ? <Spinner className="text-fg-muted" /> : <SelectPrimitive.Icon asChild><ChevronDown className={cn('size-3 shrink-0 text-fg-muted', showClear && 'ms-8')} aria-hidden /></SelectPrimitive.Icon>}
    </SelectPrimitive.Trigger>
  )
  if (!wrapped.current) return trigger
  return (
    <span className={clearableFieldClasses}>
      {trigger}
      {showClear && <ClearButton label={words.clear} field={props} trigger={triggerRef} onClear={onClear} />}
    </span>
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
