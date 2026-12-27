import { Command, defaultFilter } from 'cmdk'
import { Check, ChevronDown } from 'lucide-react'
import { type ComponentProps, useRef, useState } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { cn } from '../../lib/cn.js'
import { touchTextClasses } from '../input/control-classes.js'
import { Spinner } from '../spinner/spinner.js'
import { focusRing } from '../../lib/focus.js'
import { syncActiveOption } from '../../lib/sync-active-option.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { listRowClasses, selectTriggerClasses } from '../select/select.js'

export interface ComboboxOption {
  value: string
  label: string
  group?: string
}

export interface ComboboxProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'name'> {
  options: ComboboxOption[]
  value?: string
  defaultValue?: string
  /** Renders a hidden input so the value is submitted with a native form. */
  name?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  /** Accessible name of the search input; defaults to `searchPlaceholder`. */
  searchLabel?: string
  emptyText?: string
  /** Options are loading: the trigger keeps focus but does not open. */
  loading?: boolean
}

const scoreKeywords = (_value: string, search: string, keywords: string[] = []) =>
  Math.max(0, ...keywords.map((keyword) => defaultFilter(keyword, search)))

const itemClasses = [listRowClasses, 'data-[selected=true]:bg-surface-2']

/**
 * Rules:
 * - Use when the list is long (more than about 10) or needs search. It holds one value; for several, use MultiSelect.
 * - Controlled: once `value` has held a string, `undefined` means no pick and shows the placeholder.
 * - Group headers for categories; ↑ ↓ and Enter work without a mouse.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; Enter or Space opens a popover (a `dialog` named like the search input) with a search input named by `searchLabel` and a `listbox` of `option`s; focus goes to the search on open and back to the trigger on close; ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter picks it and Escape closes; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open; icons are hidden from assistive tech. The empty text is announced politely: it appears inside a `role="status"` that is already mounted.
 */
export function Combobox({
  options,
  value,
  defaultValue,
  name,
  disabled,
  loading,
  onValueChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search',
  searchLabel,
  emptyText = 'No results',
  className,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const wasControlled = useRef(false)
  if (value !== undefined) wasControlled.current = true
  const current = value ?? (wasControlled.current ? undefined : uncontrolled)
  const selected = options.find((option) => option.value === current)
  const groups = [...new Set(options.map((option) => option.group))]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {name && <input type="hidden" name={name} value={current ?? ''} disabled={disabled} />}
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          data-slot="combobox-trigger"
          data-placeholder={selected ? undefined : ''}
          disabled={disabled}
          className={cn(selectTriggerClasses, className)}
          {...props}
          {...blockWhile(loading)}
        >
          <span>{selected?.label ?? placeholder}</span>
          {loading ? <Spinner className="text-fg-muted" /> : <ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden />}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={searchLabel ?? searchPlaceholder} className="w-(--radix-popover-trigger-width) min-w-56">
        <Command ref={syncActiveOption} label={searchLabel ?? searchPlaceholder} defaultValue={current} filter={scoreKeywords}>
          <Command.Input
            placeholder={searchPlaceholder}
            className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', touchTextClasses, focusRing)}
          />
          <Command.List className="max-h-60 overflow-y-auto">
            {groups.map((group) => (
              <Command.Group
                key={group ?? ''}
                heading={group}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-0.5 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[.06em] [&_[cmdk-group-heading]]:text-fg-muted"
              >
                {options
                  .filter((option) => option.group === group)
                  .map((option) => (
                    <Command.Item
                      data-slot="combobox-option"
                      key={option.value}
                      value={option.value}
                      keywords={[option.label, option.group].filter((k): k is string => Boolean(k))}
                      onSelect={() => {
                        setUncontrolled(option.value)
                        onValueChange?.(option.value)
                        setOpen(false)
                      }}
                      className={cn(itemClasses, option.value === current && 'font-medium text-primary-soft-fg')}
                    >
                      {option.label}
                      {option.value === current && <Check className="ms-auto size-4 text-primary" aria-hidden />}
                    </Command.Item>
                  ))}
              </Command.Group>
            ))}
          </Command.List>
          <div role="status">
            <Command.Empty className="px-2 py-3 text-center text-small text-fg-muted">{emptyText}</Command.Empty>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
