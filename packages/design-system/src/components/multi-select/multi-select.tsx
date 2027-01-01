import { Command, defaultFilter } from 'cmdk'
import { Check, ChevronDown, Plus, X } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { blockWhile } from '../../lib/block-while.js'
import { focusRing } from '../../lib/focus.js'
import { syncActiveOption } from '../../lib/sync-active-option.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { exposeDisabled, optionRowClasses, OptionText, reachDisabledOptions } from '../../lib/option-row.js'
import { SearchStatus, type ServerSearchLabels, type ServerSearchOptions, serverSearchLabels, useServerSearch } from '../../lib/server-search.js'
import { touchTextClasses } from '../input/control-classes.js'
import { Spinner } from '../spinner/spinner.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { listRowClasses, selectTriggerClasses } from '../select/select.js'

export interface MultiSelectOption {
  value: string
  label: string
  group?: string
  /** A muted second line, such as a place or a count; on a disabled option, the reason. */
  description?: string
  /** Stays listed and reachable by the arrow keys, but cannot be picked there (a pick can still be unchecked); give the reason in `description`. */
  disabled?: boolean
}

export interface MultiSelectLabels extends ServerSearchLabels {
  remove?: (label: string) => string
  noResults?: (query: string) => string
  /** Announced after a picked option's name; holds the separator, as in ", selected". */
  selectedOption?: string
  selected?: (count: number) => string
  more?: (count: number) => string
  upTo?: (max: number) => string
  add?: (typed: string) => string
  clear?: string
  /** Heading of the group of picks that are not among `options`. */
  selectedGroup?: string
  /** Heading of a server list's rows without a group, shown under that group. */
  resultsGroup?: string
}

export interface MultiSelectProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'name'>,
    ServerSearchOptions {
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
  /** The chip and row text of each picked value that is not among `options`. */
  valueLabels?: Record<string, string>
  /** Asks the product to search again after `error`. */
  onRetry?: () => void
  labels?: MultiSelectLabels
}

const chipsShown = 3

const defaultLabels = {
  ...serverSearchLabels,
  remove: (label: string) => `Remove ${label}`,
  noResults: (query: string) => `No results for "${query}"`,
  selectedOption: ', selected',
  selected: (count: number) => `${count} selected`,
  more: (count: number) => `+${count} more`,
  upTo: (max: number) => `Up to ${max}`,
  add: (typed: string) => `Add "${typed}"`,
  clear: 'Clear',
  selectedGroup: 'Selected',
  resultsGroup: 'Results',
}

// Filtered here rather than by cmdk, whose sort would move other groups above "Selected".
const matching = <T extends { label: string }>(options: T[], search: string) =>
  search
    ? options
        .map((option) => ({ option, rank: defaultFilter(option.label, search) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ option }) => option)
    : options

const rowClasses = (option: { description?: string; disabled?: boolean; label: string }) =>
  cn(listRowClasses, 'data-[selected=true]:bg-surface-2 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50', optionRowClasses(option))

const groupClasses =
  '[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-0.5 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[.06em] [&_[cmdk-group-heading]]:text-fg-muted'

const navigationKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End']

/**
 * Picks several values from a list, with search; the picks show as chips in the field.
 *
 * Rules:
 * - Up to about 7 options: a Checkbox list (or a ToggleGroup for short labels in a row). From 8, or when search helps: MultiSelect. One value: Select or Combobox.
 * - Picks show as chips in the field: three, then "+N more". Each chip's × removes it without opening the list; Backspace on the field removes the last one.
 * - The list stays open while people pick; the search clears after each pick and picked options stay in place, checked. The footer shows the count and Clear.
 * - `max` disables the other options once it is reached and says so in the footer.
 * - Free text only with `creatable` (tags): an "Add "…"" row appears when nothing matches exactly. Without it, values come only from `options`.
 * - An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing. One that is already picked stays live, so it can be unchecked, and cannot be picked again. The rows that `max` disables are skipped.
 * - After each change of the search, a pick that empties it included, the list is at its top and the `Add` row is highlighted, else the first result that can be picked, else the first disabled one. A "Selected" row is never highlighted by itself: the arrow keys and the pointer reach it.
 * - Every picked value without a row in `options` (a created tag, a record outside the results) is listed first, checked, under "Selected", so it can be unchecked there. Give its text in `valueLabels`.
 * - For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied (a pick empties it) or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
 * - Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Add` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them. The "Selected" rows are picks, not results: they stay and can be unchecked. While "Searching…" or a failure shows, every pick is listed there.
 * - Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text.
 * - Words come in `labels` (remove, noResults, selectedOption, selected, more, upTo, add, clear, selectedGroup, resultsGroup, typeToSearch, searching, searchFailed, retry, results).
 * - In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
 * - In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
 * - Wrap it in FieldControl like any field; errors show under it (form validation rule).
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) each chip has an edge.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an option that cannot be picked is grey.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the chevron and option icons take the text colour around them, so they are grey where the text is grey.
 * - Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; the chip × is a pointer shortcut hidden from assistive tech, so keyboard users remove with Backspace on the closed trigger or by unpicking in the list; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input and a `listbox` whose options carry `aria-checked` and the hidden text "selected" (`labels.selectedOption`); ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter toggles it and the list stays open, Escape closes; focus goes to the search on open, back to the trigger on close and to the search after Clear; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open. A disabled option has `aria-disabled` unless it is picked (then it can be unchecked), stays in the arrow-key order and reads its reason with its label. Picks without a row are options of a group named by `labels.selectedGroup`. In a server list stale rows are `aria-disabled` and the search does not name them. "No results", "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are announced politely: they appear inside a `role="status"` that is already mounted; Tab from the search reaches Retry, which puts focus back in the search; the selected count is not announced.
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
  valueLabels,
  onQueryChange,
  resultsFor,
  error,
  onRetry,
  labels,
  disabled,
  className,
  onKeyDown,
  ...props
}: MultiSelectProps) {
  const words = mergeLabels(defaultLabels, labels)
  const server = useServerSearch({ onQueryChange, resultsFor, error }, options)
  const { search } = server
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState('')
  // Whether people put the highlight there with a key or the pointer since the search last changed.
  const [moved, setMoved] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const picked = value ?? uncontrolled
  const listed = server.remote ? server.rows : options
  // Picks can be typed tags, so a name such as "constructor" must not read an inherited key.
  const labelOf = (item: string) =>
    (listed.find((option) => option.value === item) ?? options.find((option) => option.value === item))?.label ??
    (valueLabels && Object.hasOwn(valueLabels, item) ? valueLabels[item]! : item)
  const full = max !== undefined && picked.length >= max
  // While the status row stands in for the rows, no pick has one.
  const unlisted = picked
    .filter((item) => server.blocked || !listed.some((option) => option.value === item))
    .map((item) => ({ value: item, label: labelOf(item) }))
  const selectedRows = server.remote ? unlisted : matching(unlisted, search)
  const matches = server.remote ? listed : matching(options, search)
  const groups = [...new Set(matches.map((option) => option.group))]
  const rows = groups.flatMap((group) => matches.filter((option) => option.group === group))
  const typed = search.trim()
  const sameAsTyped = (text: string) => text.toLowerCase() === typed.toLowerCase()
  const canAdd =
    creatable &&
    typed !== '' &&
    !server.stale &&
    !server.failed &&
    !picked.some((item) => sameAsTyped(item) || sameAsTyped(labelOf(item))) &&
    !listed.some((option) => sameAsTyped(option.label) || sameAsTyped(option.value))
  const createRow = `create:${typed}`
  const blockedByMax = (option: MultiSelectOption) => full && !option.disabled && !picked.includes(option.value)

  // cmdk picks its own row after a search change and passes over disabled ones, so the list says which row it is.
  // Never a "Selected" row: Enter would remove a pick that nobody pointed at.
  const resultRows = server.stale || server.blocked ? [] : rows.filter((option) => !blockedByMax(option))
  const addRow = canAdd && !full ? createRow : undefined
  const fallback = server.stale || server.blocked ? '' : (addRow ?? (resultRows.find((option) => !option.disabled) ?? resultRows[0])?.value ?? '')
  // cmdk trims the values it hands back.
  const reachable = [...(addRow ? [addRow] : []), ...selectedRows.map((row) => row.value), ...resultRows.map((row) => row.value)].some(
    (value) => value.trim() === highlight.trim(),
  )
  useLayoutEffect(() => {
    if (open && !(moved && reachable) && highlight !== fallback) setHighlight(fallback)
  })

  function change(next: string[]) {
    setUncontrolled(next)
    onValueChange?.(next)
  }

  function toggle(item: string) {
    change(picked.includes(item) ? picked.filter((current) => current !== item) : [...picked, item])
    setHighlight(item)
    setMoved(!search)
    if (search && listRef.current) listRef.current.scrollTop = 0
    server.type('')
  }

  function changeOpen(next: boolean) {
    if (next) {
      server.clear()
      setHighlight('')
      setMoved(false)
    } else server.close()
    setOpen(next)
  }

  function row(option: MultiSelectOption, stale: boolean) {
    const isPicked = picked.includes(option.value)
    const maxed = blockedByMax(option)
    // A pick that the product has since disabled can still be unchecked.
    const off = option.disabled && !isPicked
    const content = (
      <>
        <span
          aria-hidden="true"
          className={cn(
            'grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong',
            isPicked && 'border-primary bg-primary text-primary-fg',
            // A box that cannot be toggled must not look live.
            (stale || off) && 'opacity-50',
          )}
        >
          {isPicked && <Check className="size-3" />}
        </span>
        <OptionText label={option.label} description={option.description} />
        {isPicked && <span className="sr-only">{words.selectedOption}</span>}
      </>
    )
    // Not a cmdk item, so that nothing can highlight or pick a stale row.
    return stale ? (
      <div
        key={option.value}
        role="option"
        aria-disabled="true"
        aria-selected="false"
        aria-checked={isPicked}
        data-slot="multi-select-option"
        data-picked={isPicked || undefined}
        onMouseDown={(event) => event.preventDefault()}
        className={cn(rowClasses({ ...option, disabled: true }), 'cursor-default')}
      >
        {content}
      </div>
    ) : (
      <Command.Item
        ref={exposeDisabled(off || maxed)}
        data-slot="multi-select-option"
        key={option.value}
        value={option.value}
        disabled={maxed}
        data-picked={isPicked || undefined}
        aria-checked={isPicked}
        onSelect={() => {
          if (!off) toggle(option.value)
        }}
        // A press on a row that does nothing must not take focus from the search.
        onMouseDown={off ? (event) => event.preventDefault() : undefined}
        className={rowClasses({ ...option, disabled: off })}
      >
        {content}
      </Command.Item>
    )
  }

  function closedKeys(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || loading || open) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      changeOpen(true)
    } else if (event.key === 'Backspace' && picked.length > 0) {
      event.preventDefault()
      change(picked.slice(0, -1))
    }
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      {name && picked.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          data-slot="multi-select-trigger"
          data-placeholder={picked.length === 0 ? '' : undefined}
          disabled={disabled}
          onKeyDown={closedKeys}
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
                    title={words.remove(labelOf(item))}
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
            {picked.length > chipsShown && <span className="text-small text-fg-muted">{words.more(picked.length - chipsShown)}</span>}
          </span>
          {loading ? <Spinner className="text-fg-muted" /> : <ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden />}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={searchLabel} className="w-(--radix-popover-trigger-width) min-w-56 p-1">
        <Command
          ref={syncActiveOption}
          label={searchLabel}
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
            ref={searchRef}
            value={search}
            onValueChange={(next) => {
              server.type(next)
              setMoved(false)
              if (listRef.current) listRef.current.scrollTop = 0
            }}
            placeholder={searchLabel}
            className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', touchTextClasses, focusRing)}
          />
          <Command.List ref={listRef} label={searchLabel} className="max-h-60 overflow-y-auto" onPointerMove={() => setMoved(true)}>
            {canAdd && (
              <Command.Item data-slot="multi-select-option" value={createRow} onSelect={() => toggle(typed)} disabled={full} className={rowClasses({ label: typed })}>
                <Plus className="size-4 text-fg-muted" aria-hidden />
                {words.add(typed)}
              </Command.Item>
            )}
            {selectedRows.length > 0 && (
              <Command.Group heading={words.selectedGroup} className={cn(groupClasses, !server.blocked && rows.length > 0 && 'border-b border-border')}>
                {selectedRows.map((option) => row(option, false))}
              </Command.Group>
            )}
            {!server.blocked && groups.map((group) => (
              <Command.Group
                key={group ?? ''}
                heading={group ?? (server.remote && selectedRows.length > 0 ? words.resultsGroup : undefined)}
                className={groupClasses}
              >
                {rows.filter((option) => option.group === group).map((option) => row(option, server.stale))}
              </Command.Group>
            ))}
          </Command.List>
          <SearchStatus
            server={server}
            words={words}
            // A stale empty list still speaks of the query it answered.
            emptyText={words.noResults(server.stale ? server.answered : typed)}
            count={server.remote ? listed.length : rows.length + selectedRows.length}
            onRetry={onRetry}
          />
          {(picked.length > 0 || max !== undefined) && (
            <div className="mt-1 flex items-center justify-between gap-2 border-t border-border px-2 pt-1.5 text-small text-fg-muted">
              <span>{full ? words.upTo(max) : words.selected(picked.length)}</span>
              {picked.length > 0 && (
                <button type="button" onKeyDown={(event) => event.stopPropagation()} onClick={() => {
                    searchRef.current?.focus()
                    change([])
                  }} className={cn('cursor-pointer rounded-sm px-1 font-medium text-primary hover:underline', focusRing)}>
                  {words.clear}
                </button>
              )}
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
