import { Command, defaultFilter } from 'cmdk'
import { Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { type ComponentProps, createContext, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { Button } from '../button/button.js'
import { Checkbox } from '../checkbox/checkbox.js'
import { Combobox } from '../combobox/combobox.js'
import { DateRangePanel, DateRangePicker, type DateRangePreset, formatRange } from '../date-range-picker/date-range-picker.js'
import { Input } from '../input/input.js'
import { InputGroup, InputGroupClear, InputGroupIcon } from '../input-group/input-group.js'
import { MultiSelect } from '../multi-select/multi-select.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { RadioGroup, RadioGroupItem } from '../radio-group/radio-group.js'
import { listRowClasses } from '../select/select.js'
import { Sheet, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../sheet/sheet.js'

export interface FilterOption {
  value: string
  label: string
}

const searchDelay = 300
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
  /** Turns every filter and the search off. */
  onClearAll: () => void
  /** The number of results, for "Show n results" in the narrow-screen Sheet. */
  results?: number
}

/**
 * Narrows a list: a search, one trigger per filter that shows its value, and Clear all. Below 480px of its own width
 * the filters fold into "Filters (n)", which opens a Sheet.
 *
 * Rules:
 * - Put it alone in ListLayout's `toolbar`, or above a SplitLayout list. For a search with no filters, use an InputGroup.
 * - Filters apply at once; the search waits about 300ms after typing stops. A slow server shows the table loading; the bar never waits or locks.
 * - An active filter's trigger shows its value ("Status: Shipped", "Category: Shoes +1") and a × that removes it; focus returns to the trigger. Clear all removes every filter and the search, then focuses the search.
 * - Three kinds: FilterSelect (one of), FilterMultiSelect (any of) and FilterDateRange. A filter list gets a search from 8 options.
 * - Keep the values in the URL (search params) so a reload or a shared link shows the same list; the bar is controlled.
 * - The count stays in ListLayout's `summary`; pass `results` for the Sheet's "Show n results". No match: a TableEmpty with Clear filters.
 * - A filter whose options come from a server takes `loading`, and `error` with `onRetry`.
 */
export function FilterBar({
  children,
  searchValue = '',
  onSearchChange,
  searchLabel = 'Search',
  searchPlaceholder,
  onClearAll,
  results,
  className,
  ...props
}: FilterBarProps) {
  const [active, setActive] = useState<Record<string, boolean>>({})
  const [text, setText] = useState(searchValue)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const report = useCallback((id: string, on: boolean) => setActive((all) => (Boolean(all[id]) === on ? all : { ...all, [id]: on })), [])
  const bar = useMemo(() => ({ inSheet: false, report }), [report])
  const sheet = useMemo(() => ({ inSheet: true, report }), [report])
  const count = Object.values(active).filter(Boolean).length
  const anyOn = count > 0 || text !== '' || searchValue !== ''

  useEffect(() => {
    if (timer.current === undefined) setText(searchValue)
  }, [searchValue])

  useEffect(() => () => clearTimeout(timer.current), [])

  function search(value: string, delay: number) {
    setText(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = undefined
      onSearchChange?.(value)
    }, delay)
  }

  function clearAll() {
    clearTimeout(timer.current)
    timer.current = undefined
    setText('')
    onClearAll()
    const target = searchRef.current ?? rootRef.current?.querySelector<HTMLElement>('[data-slot=filter-trigger]')
    target?.focus()
  }

  return (
    <div ref={rootRef} data-slot="filter-bar" className={cn('@container flex w-full flex-wrap items-center gap-2', className)} {...props}>
      {onSearchChange && (
        <InputGroup className="max-w-xs flex-1 basis-48 @max-[480px]:max-w-none @max-[480px]:basis-full">
          <InputGroupIcon><Search /></InputGroupIcon>
          <Input
            ref={searchRef}
            type="search"
            aria-label={searchLabel}
            placeholder={searchPlaceholder}
            value={text}
            onChange={(event) => search(event.target.value, searchDelay)}
            className="[&::-webkit-search-cancel-button]:appearance-none"
          />
          <InputGroupClear aria-label="Clear search" value={text} onClear={() => search('', 0)} />
        </InputGroup>
      )}
      <FilterBarContext.Provider value={bar}>
        <div data-slot="filter-bar-filters" className="contents @max-[480px]:hidden">{children}</div>
      </FilterBarContext.Provider>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="hidden @max-[480px]:inline-flex">
            <SlidersHorizontal aria-hidden />
            {count > 0 ? `Filters (${count})` : 'Filters'}
          </Button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
          <SheetBody className="grid content-start gap-6">
            <FilterBarContext.Provider value={sheet}>{children}</FilterBarContext.Provider>
          </SheetBody>
          <SheetFooter className="justify-between">
            <Button variant="ghost" onClick={clearAll}>Clear all</Button>
            <SheetClose asChild>
              <Button>{results === undefined ? 'Show results' : `Show ${results} ${results === 1 ? 'result' : 'results'}`}</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {anyOn && <Button variant="ghost" onClick={clearAll}>Clear all</Button>}
    </div>
  )
}

interface FilterTriggerProps {
  label: string
  summary: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemove: () => void
  children: ReactNode
  contentClassName?: string
}

function FilterTrigger({ label, summary, open, onOpenChange, onRemove, children, contentClassName }: FilterTriggerProps) {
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
            className={cn('flex h-full min-w-0 items-center gap-1.5 rounded-md px-3', !on && 'hover:bg-surface-2', on && 'pr-1.5', focusRing)}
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
            aria-label={`Remove ${label} filter`}
            onClick={() => {
              onRemove()
              triggerRef.current?.focus()
            }}
            className={cn('mr-1 grid size-6 shrink-0 place-items-center rounded-sm hover:bg-primary/10 [&_svg]:size-3.5', focusRing)}
          >
            <X aria-hidden />
          </button>
        )}
      </span>
      <PopoverContent align="start" className={contentClassName}>{children}</PopoverContent>
    </Popover>
  )
}

function OptionsStatus({ loading, error, onRetry }: { loading?: boolean; error?: boolean; onRetry?: () => void }) {
  if (loading) return <p role="status" className="px-2 py-3 text-small text-fg-muted">Loading options</p>
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 px-2 py-2 text-small text-fg-muted">
      Could not load the options.
      {error && onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Retry</Button>}
    </div>
  )
}

const scoreLabel = (_value: string, search: string, keywords: string[] = []) =>
  Math.max(0, ...keywords.map((keyword) => defaultFilter(keyword, search)))

const rowClasses = cn(listRowClasses, 'data-[selected=true]:bg-surface-2')

interface OptionListProps {
  label: string
  options: FilterOption[]
  picked: string[]
  multiple: boolean
  onToggle: (value: string) => void
  onClear: () => void
}

function OptionList({ label, options, picked, multiple, onToggle, onClear }: OptionListProps) {
  const [query, setQuery] = useState('')
  const searchable = options.length >= searchFrom
  return (
    <Command label={`Search ${label}`} filter={scoreLabel}>
      {searchable && (
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder={`Search ${label}`}
          className={cn('mb-1 h-control-sm w-full rounded-sm border border-border-strong bg-surface px-2 text-body placeholder:text-fg-muted', focusRing)}
        />
      )}
      <Command.List aria-multiselectable={multiple || undefined} className="max-h-60 overflow-y-auto">
        <Command.Empty className="px-2 py-3 text-center text-small text-fg-muted">No results for "{query.trim()}"</Command.Empty>
        {options.map((option) => {
          const isPicked = picked.includes(option.value)
          return (
            <Command.Item key={option.value} value={option.value} keywords={[option.label]} data-picked={isPicked || undefined} onSelect={() => onToggle(option.value)} className={rowClasses}>
              {multiple ? (
                <span aria-hidden="true" className={cn('grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong', isPicked && 'border-primary bg-primary text-primary-fg')}>
                  {isPicked && <Check className="size-3" />}
                </span>
              ) : (
                <Check aria-hidden className={cn('size-4 shrink-0 text-primary', !isPicked && 'invisible')} />
              )}
              {option.label}
              {isPicked && <span className="sr-only">, selected</span>}
            </Command.Item>
          )
        })}
      </Command.List>
      {multiple && picked.length > 0 && (
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-border px-2 pt-1.5 text-small text-fg-muted">
          <span>{picked.length} selected</span>
          <button type="button" onClick={onClear} className={cn('rounded-sm px-1 font-medium text-primary hover:underline', focusRing)}>Clear</button>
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
}

export interface FilterSelectProps extends OptionsFilterProps {
  /** The picked value, or `undefined` when the filter is off. */
  value: string | undefined
  onValueChange: (value: string | undefined) => void
  /** The Sheet's choice that turns the filter off. */
  allLabel?: string
}

/** A filter that keeps one of its options. */
export function FilterSelect({ label, options, value, onValueChange, loading, error, onRetry, allLabel = 'All' }: FilterSelectProps) {
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(value !== undefined)
  const summary = options.find((option) => option.value === value)?.label ?? value ?? ''
  const status = (loading || error) && <OptionsStatus loading={loading} error={error} onRetry={onRetry} />

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) =>
          status ||
          (options.length >= searchFrom ? (
            <Combobox aria-labelledby={labelId} options={options} value={value ?? ''} onValueChange={(next) => onValueChange(next || undefined)} placeholder={allLabel} />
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
    <FilterTrigger label={label} summary={summary} open={open} onOpenChange={setOpen} onRemove={() => onValueChange(undefined)} contentClassName="w-64 p-1">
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
export function FilterMultiSelect({ label, options, value, onValueChange, loading, error, onRetry }: FilterMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(value.length > 0)
  const labelOf = (item: string) => options.find((option) => option.value === item)?.label ?? item
  const summary = value.length === 0 ? '' : `${labelOf(value[0]!)}${value.length > 1 ? ` +${value.length - 1}` : ''}`
  const toggle = (item: string) => onValueChange(value.includes(item) ? value.filter((current) => current !== item) : [...value, item])
  const status = (loading || error) && <OptionsStatus loading={loading} error={error} onRetry={onRetry} />

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) =>
          status ||
          (options.length >= searchFrom ? (
            <MultiSelect aria-labelledby={labelId} options={options} value={value} onValueChange={onValueChange} searchLabel={`Search ${label}`} />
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
    <FilterTrigger label={label} summary={summary} open={open} onOpenChange={setOpen} onRemove={() => onValueChange([])} contentClassName="w-64 p-1">
      {status || <OptionList label={label} options={options} picked={value} multiple onToggle={toggle} onClear={() => onValueChange([])} />}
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
}

/** A filter that keeps a date range, with presets beside the calendar. */
export function FilterDateRange({ label, value, onValueChange, presets, locale }: FilterDateRangeProps) {
  const [open, setOpen] = useState(false)
  const inSheet = useFilter(Boolean(value?.from))

  if (inSheet) {
    return (
      <SheetGroup label={label}>
        {(labelId) => <DateRangePicker aria-labelledby={labelId} value={value ?? null} onValueChange={onValueChange} presets={presets} locale={locale} />}
      </SheetGroup>
    )
  }

  return (
    <FilterTrigger label={label} summary={formatRange(value, locale)} open={open} onOpenChange={setOpen} onRemove={() => onValueChange(undefined)} contentClassName="w-fit p-2">
      <DateRangePanel
        current={value}
        presets={presets}
        onPick={(range, done) => {
          onValueChange(range)
          if (done) setOpen(false)
        }}
      />
    </FilterTrigger>
  )
}

