import { Command, defaultFilter } from 'cmdk'
import { Check, ChevronDown, Plus, X } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { blockWhile } from '../../lib/block-while.js'
import { focusRing } from '../../lib/focus.js'
import { syncActiveOption } from '../../lib/sync-active-option.js'
import { touchTextClasses } from '../input/control-classes.js'
import { Spinner } from '../spinner/spinner.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { listRowClasses, selectTriggerClasses } from '../select/select.js'

export interface MultiSelectOption {
  value: string
  label: string
  group?: string
}

export interface MultiSelectLabels {
  remove?: (label: string) => string
  noResults?: (query: string) => string
  /** Announced after a picked option's name; holds the separator, as in ", selected". */
  selectedOption?: string
  selected?: (count: number) => string
  more?: (count: number) => string
  upTo?: (max: number) => string
  add?: (typed: string) => string
  clear?: string
}

export interface MultiSelectProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'name'> {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Renders one hidden input per pick under this name, so the picks submit with a native form. */
  name?: string
  placeholder?: string
  /** Accessible name of the search field. */
  searchLabel?: string
  /** The most picks allowed; the other options are disabled once it is reached. */
  max?: number
  /** Lets people add a value that is not in `options` (tags). */
  creatable?: boolean
  /** Options are loading: the trigger keeps focus but neither opens nor changes. */
  loading?: boolean
  labels?: MultiSelectLabels
}

const chipsShown = 3

const scoreLabel = (_value: string, search: string, keywords: string[] = []) =>
  Math.max(0, ...keywords.map((keyword) => defaultFilter(keyword, search)))

const rowClasses = cn(listRowClasses, 'data-[selected=true]:bg-surface-2 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50')

/**
 * Picks several values from a list, with search; the picks show as chips in the field.
 *
 * Rules:
 * - Up to about 7 options: a Checkbox list (or a ToggleGroup for short labels in a row). From 8, or when search helps: MultiSelect. One value: Select or Combobox.
 * - Picks show as chips in the field: three, then "+N more". Each chip's × removes it without opening the list; Backspace on the field removes the last one.
 * - The list stays open while people pick; the search clears after each pick and picked options stay in place, checked. The footer shows the count and Clear.
 * - `max` disables the other options once it is reached and says so in the footer.
 * - Free text only with `creatable` (tags): an "Add "…"" row appears when nothing matches exactly. Without it, values come only from `options`.
 * - Words come in `labels` (remove, noResults, selectedOption, selected, more, upTo, add, clear).
 * - Wrap it in FieldControl like any field; errors show under it (form validation rule).
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) each chip has an edge.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an option that cannot be picked is grey.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and option icons take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; the chip × is a pointer shortcut hidden from assistive tech, so keyboard users remove with Backspace on the closed trigger or by unpicking in the list; Enter or Space opens a popover (a `dialog` named like the search input) with a search input and a `listbox` whose options carry `aria-checked` and the hidden text "selected" (`labels.selectedOption`); ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter toggles it and the list stays open, Escape closes; focus goes to the search on open, back to the trigger on close and to the search after Clear; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open. "No results" is announced politely: it appears inside a `role="status"` that is already mounted; the selected count is not announced.
 */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  name,
  placeholder = 'Choose',
  searchLabel = 'Search',
  max,
  creatable = false,
  loading,
  labels,
  disabled,
  className,
  onKeyDown,
  ...props
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const searchRef = useRef<HTMLInputElement>(null)
  const picked = value ?? uncontrolled
  const labelOf = (item: string) => options.find((option) => option.value === item)?.label ?? item
  const full = max !== undefined && picked.length >= max
  const groups = [...new Set(options.map((option) => option.group))]
  const typed = search.trim()
  const sameAsTyped = (text: string) => text.toLowerCase() === typed.toLowerCase()
  const canAdd = creatable && typed !== '' && !picked.some(sameAsTyped) && !options.some((option) => sameAsTyped(option.label) || sameAsTyped(option.value))

  function change(next: string[]) {
    setUncontrolled(next)
    onValueChange?.(next)
  }

  function toggle(item: string) {
    change(picked.includes(item) ? picked.filter((current) => current !== item) : [...picked, item])
    setSearch('')
  }

  function removeLast(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || loading || event.key !== 'Backspace' || open || picked.length === 0) return
    event.preventDefault()
    change(picked.slice(0, -1))
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch('')
      }}
    >
      {name && picked.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          data-slot="multi-select-trigger"
          data-placeholder={picked.length === 0 ? '' : undefined}
          disabled={disabled}
          onKeyDown={removeLast}
          className={cn(selectTriggerClasses, 'h-auto min-h-control py-1', className)}
          {...props}
          {...blockWhile(loading)}
        >
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {picked.length === 0 && <span>{placeholder}</span>}
            {picked.slice(0, chipsShown).map((item) => (
              <span key={item} data-slot="multi-select-chip" className="inline-flex max-w-full items-center gap-1 rounded-sm bg-surface-2 px-1.5 py-0.5 text-small text-fg">
                <span className="truncate">{labelOf(item)}</span>
                {!disabled && !loading && (
                  <span
                    aria-hidden="true"
                    title={labels?.remove?.(labelOf(item)) ?? `Remove ${labelOf(item)}`}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      change(picked.filter((current) => current !== item))
                    }}
                    className="-me-0.5 grid size-4 cursor-pointer place-items-center rounded-sm text-fg-muted hover:bg-surface-3 hover:text-fg"
                  >
                    <X className="size-3" />
                  </span>
                )}
              </span>
            ))}
            {picked.length > chipsShown && <span className="text-small text-fg-muted">{labels?.more?.(picked.length - chipsShown) ?? `+${picked.length - chipsShown} more`}</span>}
          </span>
          {loading ? <Spinner className="text-fg-muted" /> : <ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden />}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={searchLabel} className="w-(--radix-popover-trigger-width) min-w-56 p-1">
        <Command ref={syncActiveOption} label={searchLabel} filter={scoreLabel}>
          <Command.Input
            ref={searchRef}
            value={search}
            onValueChange={setSearch}
            placeholder={searchLabel}
            className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', touchTextClasses, focusRing)}
          />
          <Command.List className="max-h-60 overflow-y-auto">
            {canAdd && (
              <Command.Item data-slot="multi-select-option" value={`create:${typed}`} forceMount onSelect={() => toggle(typed)} disabled={full} className={rowClasses}>
                <Plus className="size-4 text-fg-muted" aria-hidden />
                {labels?.add?.(typed) ?? `Add "${typed}"`}
              </Command.Item>
            )}
            {groups.map((group) => (
              <Command.Group key={group ?? ''} heading={group} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-0.5 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[.06em] [&_[cmdk-group-heading]]:text-fg-muted">
                {options
                  .filter((option) => option.group === group)
                  .map((option) => {
                    const isPicked = picked.includes(option.value)
                    return (
                      <Command.Item
                        data-slot="multi-select-option"
                        key={option.value}
                        value={option.value}
                        keywords={[option.label]}
                        disabled={full && !isPicked}
                        data-picked={isPicked || undefined}
                        aria-checked={isPicked}
                        onSelect={() => toggle(option.value)}
                        className={rowClasses}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong',
                            isPicked && 'border-primary bg-primary text-primary-fg',
                          )}
                        >
                          {isPicked && <Check className="size-3" />}
                        </span>
                        {option.label}
                        {isPicked && <span className="sr-only">{labels?.selectedOption ?? ', selected'}</span>}
                      </Command.Item>
                    )
                  })}
              </Command.Group>
            ))}
          </Command.List>
          <div role="status">
            <Command.Empty className="px-2 py-3 text-center text-small text-fg-muted">{labels?.noResults?.(typed) ?? `No results for "${typed}"`}</Command.Empty>
          </div>
          {(picked.length > 0 || max !== undefined) && (
            <div className="mt-1 flex items-center justify-between gap-2 border-t border-border px-2 pt-1.5 text-small text-fg-muted">
              <span>{full ? (labels?.upTo?.(max) ?? `Up to ${max}`) : (labels?.selected?.(picked.length) ?? `${picked.length} selected`)}</span>
              {picked.length > 0 && (
                <button type="button" onKeyDown={(event) => event.stopPropagation()} onClick={() => {
                    searchRef.current?.focus()
                    change([])
                  }} className={cn('cursor-pointer rounded-sm px-1 font-medium text-primary hover:underline', focusRing)}>
                  {labels?.clear ?? 'Clear'}
                </button>
              )}
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
