import { Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { type ComponentProps, createContext, type ReactNode, type RefObject, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { cn } from '../../lib/cn.js'
import { Command, commandTarget } from '../../lib/command.js'
import { matching } from '../../lib/match.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
import { Button } from '../button/button.js'
import type { CalendarOptions } from '../calendar/calendar.js'
import { Checkbox } from '../checkbox/checkbox.js'
import { Combobox } from '../combobox/combobox.js'
import { DateRangePanel, DateRangePicker, type DateRangePreset, formatRange } from '../date-range-picker/date-range-picker.js'
import { touchTextClasses } from '../input/control-classes.js'
import { MultiSelect } from '../multi-select/multi-select.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { RadioGroup, RadioGroupItem } from '../radio-group/radio-group.js'
import { SearchField } from '../search-field/search-field.js'
import { listRowClasses } from '../select/select.js'
import { Sheet, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../sheet/sheet.js'

export interface FilterOption {
  value: string
  label: string
}

export interface FilterBarLabels {
  /** The fold-away button and the Sheet title; `count` is the number of filters on; the Sheet title always passes 0. */
  filters?: (count: number) => string
  clearAll?: string
  /** The name of the Sheet's X. */
  close?: string
  /** The Sheet's confirm button; `results` is the `results` prop, when set. */
  showResults?: (results?: number) => string
}

export interface FilterLabels {
  remove?: (label: string) => string
  search?: (label: string) => string
  loading?: string
  error?: string
  retry?: string
  noResults?: (query: string) => string
  selected?: (count: number) => string
  selectedOption?: string
  clear?: string
  /** The × of a picked option's chip in the sheet: "Remove Bavaria". */
  removeOption?: (label: string) => string
  /** A range with a start and no end, in the trigger and the sheet: "choose an end date". */
  chooseEndDate?: string
  /** Chips folded after the first ones in the sheet: "+2 more". */
  more?: (count: number) => string
  /** Heading of the picks that are not among `options`, in the sheet's long list. */
  selectedGroup?: string
  /** What an empty FilterMultiSelect with 8 options or more, or an empty FilterDateRange, shows in the sheet: "Choose", "Pick a date range". */
  placeholder?: string
}

const defaultBarLabels = {
  filters: (count: number) => (count > 0 ? `Filters (${count})` : 'Filters'),
  clearAll: 'Clear all',
  close: 'Close',
  showResults: (results?: number) => {
    if (results === undefined) return 'Show results'
    return `Show ${results} ${results === 1 ? 'result' : 'results'}`
  },
}

const defaultFilterLabels = {
  remove: (label: string) => `Remove ${label} filter`,
  search: (label: string) => `Search ${label}`,
  loading: 'Loading options',
  error: 'Could not load the options.',
  retry: 'Retry',
  noResults: (query: string) => `No results for "${query}"`,
  selected: (count: number) => `${count} selected`,
  selectedOption: ', selected',
  clear: 'Clear',
  removeOption: (label: string) => `Remove ${label}`,
  more: (count: number) => `+${count} more`,
  chooseEndDate: 'choose an end date',
  selectedGroup: 'Selected',
}

const filterWords = (labels?: FilterLabels) => mergeLabels(defaultFilterLabels, labels)

const searchFrom = 8

interface FilterBarState {
  inSheet: boolean
  report: (id: string, active: boolean) => void
}

const FilterBarContext = createContext<FilterBarState>({ inSheet: false, report: () => {} })

function useFilter(active: boolean) {
  const { inSheet, report } = useContext(FilterBarContext)
  const id = useId()
  useEffect(() => {
    if (inSheet) return
    report(id, active)
    return () => report(id, false)
  }, [inSheet, report, id, active])
  return inSheet
}

export interface FilterBarProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The filters: FilterSelect, FilterMultiSelect and FilterDateRange. */
  children: ReactNode
  searchValue?: string
  /** Called about 300ms after typing stops; leave it out for a bar without search. */
  onSearchChange?: (value: string) => void
  /** Accessible name of the search field, such as "Search orders". */
  searchLabel?: string
  searchPlaceholder?: string
  /** The search field, to focus it from outside the bar: Clear filters in an empty state goes away when pressed. */
  searchRef?: RefObject<HTMLInputElement | null>
  /** Turns every filter and the search off. */
  onClearAll: () => void
  /** The number of results, for "Show n results" in the narrow-screen Sheet. */
  results?: number
  labels?: FilterBarLabels
}

/**
 * Narrows a list: a search, one trigger per filter that shows its value, and Clear all. Below 480px of its own width
 * the filters fold into "Filters (n)", which opens a Sheet.
 *
 * Rules:
 * - Put it alone in ListLayout's `toolbar`, or above a SplitLayout list. For a search with no filters, use a SearchField.
 * - Filters apply at once; the search waits about 300ms after typing stops. A slow server shows the table loading; the bar never waits or locks.
 * - An active filter's trigger shows its value ("Status: Shipped", "Category: Shoes +1") and a × that removes it; focus returns to the trigger. Clear all removes every filter and the search, then focuses the search.
 * - Three kinds: FilterSelect (one of), FilterMultiSelect (any of) and FilterDateRange. A filter list gets a search from 8 options.
 * - Keep the values in the URL (search params) so a reload or a shared link shows the same list; the bar is controlled.
 * - The count stays in ListLayout's `summary`; pass `results` for the Sheet's "Show n results". No match: a TableEmpty with Clear filters, which also focuses the search through `searchRef`: the button goes away with the empty state.
 * - A filter whose options come from a server takes `loading`, and `error` with `onRetry`.
 * - In the Sheet, a FilterSelect with 8 options or more is a Combobox with a ✕ that takes it back to `allLabel`, named "Clear" and the filter's label.
 * - In forced colors (Windows contrast themes) that ✕ takes the text colour.
 * - Words come in `labels` (filters, clearAll, close, showResults); each filter takes its own `labels` (remove, search, loading, error, retry, noResults, selected, selectedOption, selectedGroup, clear, chooseEndDate, placeholder). FilterDateRange takes two locales: `locale` for the range in words, `calendarProps.locale` for the calendar.
 * - In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
 * - In forced colors (Windows contrast themes) icons take the text colour around them.
 * - Accessibility: the search is a `searchbox` named by `searchLabel`; each filter is a button that opens a popover (a `dialog` named by the filter's label) and carries its value in its name ("Status: Shipped"), followed by a button named "Remove <label> filter" that returns focus to that trigger; opening one focuses its search, or its list of options (named by the filter) when it has none, so ↑ ↓ and Enter pick; in a filter without a search, Tab moves only between the list and Clear and never leaves the popover; Escape closes a popover; picked options are `aria-checked` and add "selected" for screen readers; loading and error rows are `role="status"`; Clear all moves focus to the search, or to the first filter or "Filters (n)" when there is none; below 480px the filters fold into a "Filters (n)" button that opens a Sheet dialog.
 */
export function FilterBar({
  children,
  searchValue = '',
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  searchRef,
  onClearAll,
  results,
  labels,
  className,
  ...props
}: FilterBarProps) {
  labels = useLabels('FilterBar', labels)
  const given = useWords('FilterBar')
  searchLabel ??= given?.searchLabel ?? 'Search'
  const words = mergeLabels(defaultBarLabels, labels)
  const [active, setActive] = useState<Record<string, boolean>>({})
  const [clearKey, setClearKey] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const ownSearchRef = useRef<HTMLInputElement>(null)
  const inputRef = searchRef ?? ownSearchRef
  const foldRef = useRef<HTMLButtonElement>(null)
  const report = useCallback((id: string, on: boolean) => setActive((all) => (Boolean(all[id]) === on ? all : { ...all, [id]: on })), [])
  const bar = useMemo(() => ({ inSheet: false, report }), [report])
  const sheet = useMemo(() => ({ inSheet: true, report }), [report])
  const count = Object.values(active).filter(Boolean).length
  const anyOn = count > 0 || searchValue !== ''

  // Clear all remounts the search (dropping a search that was still waiting), then focuses it.
  useEffect(() => {
    if (clearKey === 0) return
    const targets = [inputRef.current, rootRef.current?.querySelector<HTMLElement>('[data-slot=filter-trigger]'), foldRef.current]
    for (const target of targets) {
      target?.focus()
      if (target && document.activeElement === target) return
    }
  }, [clearKey])

  function clearAll() {
    onClearAll()
    setClearKey((key) => key + 1)
  }

  return (
    <div ref={rootRef} data-slot="filter-bar" className={cn('@container flex w-full flex-wrap items-center gap-2', className)} {...props}>
      {onSearchChange && (
        <SearchField
          key={clearKey}
          ref={inputRef}
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={searchValue}
          onSearch={onSearchChange}
          className="max-w-xs flex-1 basis-48 @max-[480px]:max-w-none @max-[480px]:basis-full"
        />
      )}
      <FilterBarContext.Provider value={bar}>
        <div data-slot="filter-bar-filters" className="contents @max-[480px]:hidden">{children}</div>
      </FilterBarContext.Provider>
      <Sheet>
        <SheetTrigger asChild>
          <Button ref={foldRef} variant="outline" className="hidden @max-[480px]:inline-flex">
            <SlidersHorizontal aria-hidden />
            {words.filters(count)}
          </Button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader labels={{ close: words.close }}><SheetTitle>{words.filters(0)}</SheetTitle></SheetHeader>
          <SheetBody className="grid content-start gap-6">
            <FilterBarContext.Provider value={sheet}>{children}</FilterBarContext.Provider>
          </SheetBody>
          <SheetFooter className="justify-between">
            <Button variant="ghost" onClick={clearAll}>{words.clearAll}</Button>
            <SheetClose asChild>
              <Button>{words.showResults(results)}</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {anyOn && <Button variant="ghost" onClick={clearAll}>{words.clearAll}</Button>}
    </div>
  )
}

interface FilterTriggerProps {
  label: string
  summary: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemove: () => void
  removeLabel: string
  children: ReactNode
  contentClassName?: string
}

function FilterTrigger({ label, summary, open, onOpenChange, onRemove, removeLabel, children, contentClassName }: FilterTriggerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const on = summary !== ''
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <span
        className={cn(
          'inline-flex h-control max-w-full items-center rounded-md border text-body',
          on ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border-strong bg-surface text-fg',
        )}
      >
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            data-slot="filter-trigger"
            className={cn('flex h-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-3', !on && 'hover:bg-surface-2', on && 'pe-1.5', focusRing)}
          >
            <span className="truncate">
              {label}
              {on && <>: <span className="font-medium">{summary}</span></>}
            </span>
            {!on && <ChevronDown className="size-3 shrink-0 text-fg-muted" aria-hidden />}
          </button>
        </PopoverTrigger>
        {on && (
          <button
            type="button"
            aria-label={removeLabel}
            onClick={() => {
              onRemove()
              triggerRef.current?.focus()
            }}
            className={cn('me-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm hover:bg-primary/10 [&_svg]:size-3.5', focusRing)}
          >
            <X aria-hidden />
          </button>
        )}
      </span>
      <PopoverContent
        aria-label={label}
        align="start"
        className={contentClassName}
        onOpenAutoFocus={(event) => {
          const target = commandTarget(event.currentTarget as HTMLElement)
          if (!target) return
          event.preventDefault()
          target.focus()
        }}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

function OptionsStatus({ loading, error, onRetry, words }: { loading?: boolean; error?: boolean; onRetry?: () => void; words: typeof defaultFilterLabels }) {
  if (loading) return <p role="status" className="px-2 py-3 text-small text-fg-muted">{words.loading}</p>
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 px-2 py-2 text-small text-fg-muted">
      {words.error}
      {error && onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={(event) => {
            // Retry unmounts; the popover holds focus until the options arrive.
            event.currentTarget.closest<HTMLElement>('[data-slot=popover-content]')?.focus()
            onRetry()
          }}
        >
          {words.retry}
        </Button>
      )}
    </div>
  )
}

const rowClasses = cn(listRowClasses, 'data-[selected=true]:bg-surface-2')

interface OptionListProps {
  label: string
  options: FilterOption[]
  picked: string[]
  multiple: boolean
  onToggle: (value: string) => void
  onClear: () => void
  words: typeof defaultFilterLabels
}

function OptionList({ label, options, picked, multiple, onToggle, onClear, words }: OptionListProps) {
  const [query, setQuery] = useState('')
  const searchable = options.length >= searchFrom
  const rootRef = useRef<HTMLDivElement>(null)
  // Options that arrive after the popover opened: focus still waits on the popover itself.
  useEffect(() => {
    const popover = rootRef.current?.parentElement
    if (popover && document.activeElement === popover) commandTarget(popover)?.focus()
  }, [])
  return (
    <Command
      ref={rootRef}
      label={words.search(label)}
      search={query}
      onKeyDown={(event) => {
        // A short list has nothing tabbable, so Tab would leave and close the popover.
        if (searchable || event.key !== 'Tab') return
        event.preventDefault()
        const clear = event.currentTarget.querySelector('button')
        const next = event.target === clear ? commandTarget(event.currentTarget) : clear
        next?.focus()
      }}
    >
      {searchable && (
        <Command.Input
          onValueChange={setQuery}
          placeholder={words.search(label)}
          className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', touchTextClasses, focusRing)}
        />
      )}
      <Command.List label={label} className={cn('max-h-60 overflow-y-auto rounded-sm', focusRing)}>
        <Command.Empty className="px-2 py-3 text-center text-small text-fg-muted">{words.noResults(query.trim())}</Command.Empty>
        {matching(options, query, (option) => [option.label]).map((option) => {
          const isPicked = picked.includes(option.value)
          return (
            <Command.Item data-slot="filter-option" key={option.value} value={option.value} data-picked={isPicked || undefined} aria-checked={isPicked} onSelect={() => onToggle(option.value)} className={rowClasses}>
              {multiple ? (
                <span aria-hidden="true" className={cn('grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong', isPicked && 'border-primary bg-primary text-primary-fg')}>
                  {isPicked && <Check className="size-3" />}
                </span>
              ) : (
                <Check aria-hidden className={cn('size-4 shrink-0 text-primary', !isPicked && 'invisible')} />
              )}
              {option.label}
              {isPicked && <span className="sr-only">{words.selectedOption}</span>}
            </Command.Item>
          )
        })}
      </Command.List>
      {multiple && picked.length > 0 && (
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-border px-2 pt-1.5 text-small text-fg-muted">
          <span>{words.selected(picked.length)}</span>
          <button
            type="button"
            onKeyDown={(event) => {
              if (event.key !== 'Tab') event.stopPropagation()
            }}
            onClick={() => {
              // Clear unmounts; focus goes where opening puts it: the search, or a short filter's listbox.
              if (rootRef.current) commandTarget(rootRef.current)?.focus()
              onClear()
            }}
            className={cn('cursor-pointer rounded-sm px-1 font-medium text-primary hover:underline', focusRing)}
          >
            {words.clear}
          </button>
        </div>
      )}
    </Command>
  )
}

function SheetGroup({ label, children }: { label: string; children: (labelId: string) => ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="grid gap-2">
      <p id={id} className="text-small font-medium">{label}</p>
      {children(id)}
    </div>
  )
}

interface OptionsFilterProps {
  label: string
  options: FilterOption[]
  /** The options are still loading from a server. */
  loading?: boolean
  /** The options failed to load; pass `onRetry` to offer Retry. */
  error?: boolean
  onRetry?: () => void
  labels?: FilterLabels
}

export interface FilterSelectProps extends OptionsFilterProps {
  /** The picked value, or `undefined` when the filter is off. */
  value: string | undefined
  onValueChange: (value: string | undefined) => void
  /** The Sheet's choice that turns the filter off. */
  allLabel?: string
}

/** A filter that keeps one of its options. */
export function FilterSelect({ label, options, value, onValueChange, loading, error, onRetry, labels, allLabel }: FilterSelectProps) {
  labels = useLabels('Filter', labels)
  const given = useWords('Filter')
  allLabel ??= given?.allLabel ?? 'All'
  const words = filterWords(labels)
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(value !== undefined)
  const summary = options.find((option) => option.value === value)?.label ?? value ?? ''
  const status = (loading || error) && <OptionsStatus loading={loading} error={error} onRetry={onRetry} words={words} />

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) =>
          status ||
          (options.length >= searchFrom ? (
            <Combobox aria-labelledby={labelId} clearable labels={{ clear: words.clear, noResults: words.noResults }} searchLabel={words.search(label)} searchPlaceholder={words.search(label)} options={options} value={value ?? ''} onValueChange={(next) => onValueChange(next || undefined)} placeholder={allLabel} />
          ) : (
            <RadioGroup aria-labelledby={labelId} value={value ?? ''} onValueChange={(next) => onValueChange(next || undefined)}>
              <RadioGroupItem value="" label={allLabel} />
              {options.map((option) => <RadioGroupItem key={option.value} value={option.value} label={option.label} />)}
            </RadioGroup>
          ))
        }
      </SheetGroup>
    )
  }

  return (
    <FilterTrigger label={label} summary={summary} open={open} onOpenChange={setOpen} onRemove={() => onValueChange(undefined)} removeLabel={words.remove(label)} contentClassName="w-64 p-1">
      {status || (
        <OptionList
          label={label}
          options={options}
          picked={value === undefined ? [] : [value]}
          multiple={false}
          onToggle={(next) => {
            onValueChange(next === value ? undefined : next)
            setOpen(false)
          }}
          onClear={() => onValueChange(undefined)}
          words={words}
        />
      )}
    </FilterTrigger>
  )
}

export interface FilterMultiSelectProps extends OptionsFilterProps {
  /** The picked values; an empty list turns the filter off. */
  value: string[]
  onValueChange: (value: string[]) => void
}

/** A filter that keeps any of its options; its list stays open while people pick. */
export function FilterMultiSelect({ label, options, value, onValueChange, loading, error, onRetry, labels }: FilterMultiSelectProps) {
  labels = useLabels('Filter', labels)
  const words = filterWords(labels)
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(value.length > 0)
  const labelOf = (item: string) => options.find((option) => option.value === item)?.label ?? item
  const summary = value.length === 0 ? '' : `${labelOf(value[0]!)}${value.length > 1 ? ` +${value.length - 1}` : ''}`
  const toggle = (item: string) => onValueChange(value.includes(item) ? value.filter((current) => current !== item) : [...value, item])
  const status = (loading || error) && <OptionsStatus loading={loading} error={error} onRetry={onRetry} words={words} />

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) =>
          status ||
          (options.length >= searchFrom ? (
            <MultiSelect aria-labelledby={labelId} options={options} value={value} onValueChange={onValueChange} placeholder={labels?.placeholder} searchLabel={words.search(label)} labels={{ noResults: words.noResults, selected: words.selected, selectedOption: words.selectedOption, clear: words.clear, remove: words.removeOption, more: words.more, selectedGroup: words.selectedGroup }} />
          ) : (
            <div className="grid gap-2">
              {options.map((option) => (
                <Checkbox key={option.value} label={option.label} checked={value.includes(option.value)} onCheckedChange={() => toggle(option.value)} />
              ))}
            </div>
          ))
        }
      </SheetGroup>
    )
  }

  return (
    <FilterTrigger label={label} summary={summary} open={open} onOpenChange={setOpen} onRemove={() => onValueChange([])} removeLabel={words.remove(label)} contentClassName="w-64 p-1">
      {status || <OptionList label={label} options={options} picked={value} multiple onToggle={toggle} onClear={() => onValueChange([])} words={words} />}
    </FilterTrigger>
  )
}

export interface FilterDateRangeProps {
  label: string
  /** The range, or `undefined` when the filter is off. */
  value: DateRange | undefined
  onValueChange: (value: DateRange | undefined) => void
  presets?: DateRangePreset[]
  /** BCP 47 tag for the range in words. */
  locale?: string
  /** Forwarded to the Calendar, such as `locale` (from `react-day-picker/locale`), `disabled`, `startMonth` or `endMonth`. */
  calendarProps?: CalendarOptions
  labels?: Pick<FilterLabels, 'remove' | 'chooseEndDate' | 'placeholder'>
}

/** A filter that keeps a date range, with presets beside the calendar. */
export function FilterDateRange({ label, value, onValueChange, presets, locale, calendarProps, labels }: FilterDateRangeProps) {
  labels = useLabels('Filter', labels)
  locale = useLocale(locale)
  const words = filterWords(labels)
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(Boolean(value?.from))

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) => <DateRangePicker aria-labelledby={labelId} value={value ?? null} onValueChange={onValueChange} presets={presets} locale={locale} calendarProps={calendarProps} placeholder={labels?.placeholder} labels={{ chooseEndDate: words.chooseEndDate }} />}
      </SheetGroup>
    )
  }

  return (
    <FilterTrigger label={label} summary={formatRange(value, locale, words.chooseEndDate)} open={open} onOpenChange={setOpen} onRemove={() => onValueChange(undefined)} removeLabel={words.remove(label)} contentClassName="w-fit p-2">
      <DateRangePanel
        current={value}
        presets={presets}
        calendarProps={calendarProps}
        onPick={(range, done) => {
          onValueChange(range)
          if (done) setOpen(false)
        }}
      />
    </FilterTrigger>
  )
}

