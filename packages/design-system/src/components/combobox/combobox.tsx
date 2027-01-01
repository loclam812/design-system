import { Command, defaultFilter } from 'cmdk'
import { Check, ChevronDown, Plus } from 'lucide-react'
import { type ComponentProps, useLayoutEffect, useRef, useState } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { ClearButton, clearableFieldClasses, clearOnKey } from '../../lib/clear-button.js'
import { cn } from '../../lib/cn.js'
import { touchTextClasses } from '../input/control-classes.js'
import { Spinner } from '../spinner/spinner.js'
import { focusRing } from '../../lib/focus.js'
import { syncActiveOption } from '../../lib/sync-active-option.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { exposeDisabled, optionRowClasses, OptionText, reachDisabledOptions, tallRowClasses } from '../../lib/option-row.js'
import { SearchStatus, type ServerSearchLabels, type ServerSearchOptions, serverSearchLabels, useServerSearch } from '../../lib/server-search.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { listRowClasses, selectTriggerClasses } from '../select/select.js'

export interface ComboboxOption {
  value: string
  label: string
  group?: string
  /** A muted second line, such as a place or a count; on a disabled option, the reason. */
  description?: string
  /** Stays listed and reachable by the arrow keys, but cannot be picked; give the reason in `description`. */
  disabled?: boolean
}

export interface ComboboxLabels extends ServerSearchLabels {
  /** The word of the ✕ that empties the field; the field's name follows it. */
  clear?: string
  /** The row that takes the typed text as the value. */
  useValue?: (text: string) => string
  /** The empty list, with the text that was searched; it replaces `emptyText` once something was searched. */
  noResults?: (query: string) => string
}

export interface ComboboxProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'name'>,
    ServerSearchOptions {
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
  /** Shows a ✕ that empties the field, for an optional one; Delete or Backspace on the trigger do the same. */
  clearable?: boolean
  /** Offers the typed text as the value when it is no option's label or value. */
  creatable?: boolean
  /** The text of the field for a `value` that is not among `options`. */
  valueLabel?: string
  /** Asks the product to search again after `error`. */
  onRetry?: () => void
  labels?: ComboboxLabels
}

const defaultLabels = {
  ...serverSearchLabels,
  clear: 'Clear',
  useValue: (text: string) => `Use "${text}"`,
}

// A value no option can have: cmdk trims values, and option values are a product's own strings.
const customRow = '\u0001custom'

const score = (option: ComboboxOption, search: string) =>
  Math.max(defaultFilter(option.label, search), option.group ? defaultFilter(option.group, search) : 0)

// Filtered here rather than by cmdk, whose sort would move the "Use" row above the groups.
const matching = (options: ComboboxOption[], search: string) =>
  search
    ? options
        .map((option) => ({ option, rank: score(option, search) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ option }) => option)
    : options

const itemClasses = [listRowClasses, 'data-[selected=true]:bg-surface-2']

const navigationKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End']

const rowClasses = (option: ComboboxOption, current: string | undefined) =>
  cn(itemClasses, option.value === current && !option.disabled && 'font-medium text-primary-soft-fg', optionRowClasses(option))

/**
 * Rules:
 * - Use when the list is long (more than about 10) or needs search. It holds one value; for several, use MultiSelect.
 * - Controlled: once `value` has held a string, `undefined` means no pick and shows the placeholder.
 * - Group headers for categories; ↑ ↓ and Enter work without a mouse, and ↓ on the closed field opens the list.
 * - After each change of the search the first match that can be picked is highlighted, else the first disabled one, and the list is at its top. The `Use` row is highlighted only when nothing matches.
 * - An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing.
 * - Set `clearable` only on an optional field: with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. The value becomes `''`, as in a field never filled. A disabled, read-only or loading field has no ✕.
 * - The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Supplier".
 * - Set `creatable` when the list may lack the answer: typed text that is no option's label or value, in any case, gets a last row `Use "<text>"`, so Enter still picks the best match first.
 * - For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
 * - Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Use` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them.
 * - Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text. A retry for the empty search shows no "Searching…" while it runs.
 * - In a server list give `valueLabel`, the text of the chosen record, as it is often not among `options`. A row picked here keeps its label while it is the value.
 * - In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
 * - In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
 * - With `clearable` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
 * - Words come in `labels` (clear, useValue, noResults, typeToSearch, searching, searchFailed, retry, results). `labels.noResults` receives the text that was searched and replaces `emptyText` once there is such a text.
 * - In forced colors (Windows contrast themes) the ✕ takes the text colour.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input named by `searchLabel` and a `listbox` of `option`s; focus goes to the search on open and back to the trigger on close; ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter picks it and Escape closes; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open; icons are hidden from assistive tech. The empty text is announced politely: it appears inside a `role="status"` that is already mounted. A disabled option has `aria-disabled`, stays in the arrow-key order and reads its reason with its label. The ✕ is a button named by `labels.clear` and the field, beside the trigger and not in the tab order; Delete or Backspace on the closed trigger clear the value, and focus stays on the trigger. In a server list stale rows are `aria-disabled` and the search names none of them; "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are in the same `role="status"`; Tab from the search reaches Retry, which puts focus back in the search.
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
  clearable,
  creatable,
  valueLabel,
  onQueryChange,
  resultsFor,
  error,
  onRetry,
  labels,
  className,
  ref,
  onKeyDown,
  ...props
}: ComboboxProps) {
  const words = mergeLabels(defaultLabels, labels)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mergedRef = useMergedRef(triggerRef, ref)
  const server = useServerSearch({ onQueryChange, resultsFor, error }, options)
  const { search } = server
  const listRef = useRef<HTMLDivElement>(null)
  const [highlight, setHighlight] = useState('')
  // Whether people put the highlight there with a key or the pointer since the search last changed.
  const [moved, setMoved] = useState(false)
  const [picked, setPicked] = useState<{ value: string; label: string }>()
  const wrapped = useRef(false)
  if (clearable) wrapped.current = true
  const [open, setOpen] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const wasControlled = useRef(false)
  if (value !== undefined) wasControlled.current = true
  const current = value ?? (wasControlled.current ? undefined : uncontrolled)
  const listed = server.remote ? server.rows : options
  const selected = listed.find((option) => option.value === current) ?? options.find((option) => option.value === current)
  const kept = picked?.value === current ? picked?.label : undefined
  const shown = selected?.label ?? (current ? (kept ?? valueLabel ?? (creatable ? current : undefined)) : undefined)
  const matches = server.remote ? listed : matching(options, search)
  const groups = [...new Set(matches.map((option) => option.group))]
  const custom = search.trim()
  const searched = server.stale ? server.answered : custom
  const sameAsTyped = (text: string) => text.toLowerCase() === custom.toLowerCase()
  const offerCustom =
    creatable && custom !== '' && !server.stale && !server.failed && !listed.some((option) => sameAsTyped(option.label) || sameAsTyped(option.value))
  const rows = groups.flatMap((group) => matches.filter((option) => option.group === group))
  // cmdk picks its own row after a search change and passes over disabled ones, so the list says which row it is.
  const chosen = custom ? undefined : rows.find((option) => option.value === current && !option.disabled)
  const first = chosen ?? rows.find((option) => !option.disabled) ?? rows[0]
  const fallback = server.stale || server.blocked ? '' : (first?.value ?? (offerCustom ? customRow : ''))
  // cmdk trims the values it hands back.
  const reachable = (offerCustom && highlight === customRow) || rows.some((option) => option.value.trim() === highlight.trim())
  useLayoutEffect(() => {
    if (open && !(moved && reachable && !server.stale) && highlight !== fallback) setHighlight(fallback)
  })
  const readOnly = props['aria-readonly'] === true || props['aria-readonly'] === 'true'
  const showClear = clearable && Boolean(current) && !disabled && !loading && !readOnly

  function choose(next: string) {
    setUncontrolled(next)
    onValueChange?.(next)
  }

  function pick(next: string, label: string) {
    setPicked({ value: next, label })
    choose(next)
    server.close()
    setOpen(false)
  }

  function changeOpen(next: boolean) {
    if (next) {
      server.clear()
      setMoved(false)
    } else server.close()
    setOpen(next)
  }

  const trigger = (
    <PopoverTrigger asChild>
      <button
        ref={mergedRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        data-slot="combobox-trigger"
        data-placeholder={shown === undefined ? '' : undefined}
        disabled={disabled}
        className={cn(selectTriggerClasses, className)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (showClear && !open) clearOnKey(event, () => choose(''))
          if (event.key === 'ArrowDown' && !open && !loading && !event.defaultPrevented) {
            event.preventDefault()
            changeOpen(true)
          }
        }}
        {...props}
        {...blockWhile(loading)}
      >
        <span>{shown ?? placeholder}</span>
        {loading ? <Spinner className="text-fg-muted" /> : <ChevronDown className={cn('size-3 shrink-0 text-fg-muted', showClear && 'ms-8')} aria-hidden />}
      </button>
    </PopoverTrigger>
  )

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      {name && <input type="hidden" name={name} value={current ?? ''} disabled={disabled} />}
      {wrapped.current ? (
        <span className={clearableFieldClasses}>
          {trigger}
          {showClear && <ClearButton label={words.clear} field={props} trigger={triggerRef} onClear={() => choose('')} />}
        </span>
      ) : (
        trigger
      )}
      <PopoverContent aria-label={searchLabel ?? searchPlaceholder} className="w-(--radix-popover-trigger-width) min-w-56">
        <Command
          ref={syncActiveOption}
          label={searchLabel ?? searchPlaceholder}
          shouldFilter={false}
          value={highlight}
          onValueChange={setHighlight}
          onKeyDown={(event) => {
            // A held Enter, as on Retry, must not go on to pick the row that arrives under it.
            if (event.key === 'Enter' && event.repeat) event.preventDefault()
            if (navigationKeys.includes(event.key) || event.ctrlKey) setMoved(true)
            reachDisabledOptions(event, setHighlight)
          }}
        >
          <Command.Input
            value={search}
            onValueChange={(next) => {
              server.type(next)
              setMoved(false)
              if (listRef.current) listRef.current.scrollTop = 0
            }}
            placeholder={searchPlaceholder}
            className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', touchTextClasses, focusRing)}
          />
          <SearchStatus server={server} words={words} emptyText={(searched && labels?.noResults?.(searched)) || emptyText} count={matches.length} onRetry={onRetry} />
          <Command.List ref={listRef} label={searchLabel ?? searchPlaceholder} className="max-h-60 overflow-y-auto" onPointerMove={() => setMoved(true)}>
            {!server.blocked && groups.map((group) => (
              <Command.Group
                key={group ?? ''}
                heading={group}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-0.5 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[.06em] [&_[cmdk-group-heading]]:text-fg-muted"
              >
                {rows
                  .filter((option) => option.group === group)
                  .map((option) => {
                    const content = (
                      <>
                        <OptionText label={option.label} description={option.description} />
                        {option.value === current && <Check className="ms-auto size-4 text-primary" aria-hidden />}
                      </>
                    )
                    // Not a cmdk item, so that nothing can highlight or pick a stale row.
                    return server.stale ? (
                      <div
                        key={option.value}
                        role="option"
                        aria-disabled="true"
                        aria-selected="false"
                        data-slot="combobox-option"
                        onMouseDown={(event) => event.preventDefault()}
                        className={cn(rowClasses({ ...option, disabled: true }, current), 'cursor-default')}
                      >
                        {content}
                      </div>
                    ) : (
                      <Command.Item
                        ref={exposeDisabled(option.disabled)}
                        data-slot="combobox-option"
                        key={option.value}
                        value={option.value}
                        onSelect={() => {
                          if (!option.disabled) pick(option.value, option.label)
                        }}
                        // A press on a row that does nothing must not take focus from the search.
                        onMouseDown={option.disabled ? (event) => event.preventDefault() : undefined}
                        className={rowClasses(option, current)}
                      >
                        {content}
                      </Command.Item>
                    )
                  })}
              </Command.Group>
            ))}
            {offerCustom && (
              <Command.Item data-slot="combobox-option" value={customRow} onSelect={() => pick(custom, custom)} className={cn(itemClasses, tallRowClasses)}>
                <Plus className="size-4 shrink-0 text-fg-muted" aria-hidden />
                <span className="min-w-0 [overflow-wrap:anywhere]">{words.useValue(custom)}</span>
              </Command.Item>
            )}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
