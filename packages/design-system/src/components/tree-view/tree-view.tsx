import { Check, ChevronRight, Minus } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { inlineKey, useDirection } from '../../lib/direction.js'
import { focusRingInset } from '../../lib/focus.js'
import { UndescribedDiv } from '../../lib/undescribed-div.js'
import { Button } from '../button/button.js'
import { Spinner } from '../spinner/spinner.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip/tooltip.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels } from '../../lib/language.js'

export interface TreeViewItem {
  id: string
  label: string
  icon?: ReactNode
  children?: TreeViewItem[]
  /** The item has children that are not loaded yet: opening it calls `onLoadChildren`. */
  hasChildren?: boolean
  /** Loading the children failed: an error row with Retry shows under the item. */
  error?: boolean
  disabled?: boolean
}

export interface TreeViewLabels {
  loading?: string
  error?: string
  retry?: string
  expand?: string
  collapse?: string
}

export type TreeViewProps = Omit<ComponentProps<'div'>, 'children' | 'defaultValue' | 'aria-label' | 'aria-labelledby'> & {
  items: TreeViewItem[]
  selectionMode?: 'none' | 'single' | 'multiple'
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (expanded: string[]) => void
  /** Enter or a click on an item. */
  onAction?: (id: string) => void
  /** Called when an item with `hasChildren` and no `children` opens, and on Retry. */
  onLoadChildren?: (id: string) => void
  /** Shown when there are no items, usually an EmptyState. */
  empty?: ReactNode
  labels?: TreeViewLabels
} & ({ 'aria-label': string; 'aria-labelledby'?: never } | { 'aria-labelledby': string; 'aria-label'?: never })

type Row =
  | { kind: 'item'; item: TreeViewItem; level: number; size: number; position: number; parent?: string }
  | { kind: 'loading' | 'error'; id: string; owner: string; level: number }

// Container queries match descendants of the container only, so each row sets its own indent.
const indentClass = '[--tree-indent:--spacing(4)] @max-[480px]:[--tree-indent:--spacing(3)]'
const isParent = (item: TreeViewItem) => (item.children ? item.children.length > 0 : Boolean(item.hasChildren))
const descendants = (item: TreeViewItem): TreeViewItem[] => (item.children ?? []).flatMap((child) => [child, ...descendants(child)])

function flatten(items: TreeViewItem[], open: Set<string>, level = 1, parent?: string): Row[] {
  return items.flatMap((item, index): Row[] => {
    const row: Row = { kind: 'item', item, level, size: items.length, position: index + 1, parent }
    if (!isParent(item) || !open.has(item.id)) return [row]
    if (item.children?.length) return [row, ...flatten(item.children, open, level + 1, item.id)]
    const kind = item.error ? 'error' : 'loading'
    return [row, { kind, id: `${item.id}\u0000${kind}`, owner: item.id, level: level + 1 }]
  })
}

const loadedParents = (items: TreeViewItem[]): string[] =>
  items.flatMap((item) => (item.children?.length ? [item.id, ...loadedParents(item.children)] : []))

function checkState(item: TreeViewItem, picked: Set<string>): boolean | 'mixed' {
  if (!item.children?.length) return picked.has(item.id)
  const states = item.children.map((child) => checkState(child, picked))
  if (states.every((state) => state === true)) return true
  return states.some((state) => state !== false) ? 'mixed' : false
}

/** Adds or removes parents so each one with known children is in the set exactly when all its children are. */
function normalize(items: TreeViewItem[], picked: Set<string>) {
  for (const item of items) {
    if (!item.children?.length) continue
    normalize(item.children, picked)
    if (checkState(item, picked) === true) picked.add(item.id)
    else picked.delete(item.id)
  }
}

/**
 * Things that nest (folders, categories, permissions) to open, act on or pick.
 *
 * Rules:
 * - Use it for a hierarchy of any depth. One level of sections is an Accordion; one level of items is a List.
 * - Pass the whole shape in `items`; an item with `hasChildren` and no `children` loads them on demand: opening it calls `onLoadChildren`, a loading row shows until the children arrive, and `error` shows a row with Retry.
 * - The tree is one Tab stop: ↑ ↓, Home and End move between visible items, skipping disabled ones; → opens a parent or moves to its first child; ← closes a parent or moves to the parent. Enter runs `onAction` (and selects in single mode); Space picks. In right-to-left (inside DirectionProvider) → and ← swap and the chevron mirrors.
 * - `selectionMode="multiple"` checks a parent with all its children; a parent shows checked, partly checked or unchecked from its children. A disabled item keeps its state.
 * - Opening turns the chevron and fades the children in; closing is instant.
 * - Each level indents 16px, 12px below 480px of the tree's own width (an `@container`, so give it a width). Long labels truncate and show the full label in a Tooltip.
 * - All words come in `labels` (loading, error, retry, expand, collapse). No drag and drop.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the row, so nothing clips or covers it.
 * - In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
 * - In forced colors (Windows contrast themes) icons take the text colour of their row, a product's own icon colour included.
 * - Accessibility: `role="tree"` of `treeitem`s with `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` on parents, `aria-selected` (single) or `aria-checked` with `mixed` (multiple), and `aria-disabled`; name the tree with `aria-label` or `aria-labelledby` (required); one Tab stop, keys as above; the chevron, check box and icon are hidden from assistive tech; a loading row is a disabled treeitem, also announced by a polite `role="status"` beside the tree, and an error row is focusable with Retry on Enter; a truncated label also shows in a Tooltip on focus, which is not linked as a description, so the label is read once.
 */
export function TreeView({
  items,
  selectionMode = 'none',
  selected,
  defaultSelected = [],
  onSelectedChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  onAction,
  onLoadChildren,
  empty,
  labels,
  className,
  ref,
  onKeyDown,
  onFocus,
  ...props
}: TreeViewProps) {
  labels = useLabels('TreeView', labels)
  const direction = useDirection()
  const [uncontrolledSelected, setUncontrolledSelected] = useState(defaultSelected)
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded)
  const picked = new Set(selected ?? uncontrolledSelected)
  const open = new Set(expanded ?? uncontrolledExpanded)
  const [focusId, setFocusId] = useState<string>()
  const rootRef = useRef<HTMLDivElement>(null)
  const multiple = selectionMode === 'multiple'

  const rows = flatten(items, open)
  const rowId = (row: Row) => (row.kind === 'item' ? row.item.id : row.id)

  // Rows that appeared since the last change of what is visible fade in; tracking them while rendering keeps the class until the next change.
  const key = rows.map(rowId).join('\u0001')
  const [visible, setVisible] = useState<{ key: string; entering: Set<string> }>({ key, entering: new Set() })
  if (visible.key !== key) {
    const before = new Set(visible.key.split('\u0001'))
    setVisible({ key, entering: new Set(rows.map(rowId).filter((id) => !before.has(id))) })
  }

  const focusable = rows.filter((row) => row.kind === 'error' || (row.kind === 'item' && !row.item.disabled)).map(rowId)
  const tabStop =
    (focusId && focusable.includes(focusId) && focusId) ||
    (selectionMode === 'single' && focusable.find((id) => picked.has(id))) ||
    focusable[0]

  function changeSelected(next: Set<string>) {
    const list = [...next]
    setUncontrolledSelected(list)
    onSelectedChange?.(list)
  }

  function setOpen(item: TreeViewItem, next: boolean) {
    const all = new Set(open)
    if (next) all.add(item.id)
    else all.delete(item.id)
    const list = [...all]
    setUncontrolledExpanded(list)
    onExpandedChange?.(list)
    if (next && !item.children && item.hasChildren && !item.error) onLoadChildren?.(item.id)
  }

  function focusRow(id: string | undefined) {
    if (!id) return
    rootRef.current?.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(id)}"]`)?.focus()
    setFocusId(id)
  }

  function check(item: TreeViewItem) {
    const next = new Set(picked)
    const enabled = [item, ...descendants(item)].filter((each) => !each.disabled)
    // Judged on the enabled items only: a disabled unchecked child would otherwise keep the parent partly checked forever.
    const on = !enabled.every((each) => each.children?.length || picked.has(each.id))
    for (const each of enabled) {
      if (on) next.add(each.id)
      else next.delete(each.id)
    }
    normalize(items, next)
    changeSelected(next)
  }

  const loadedKey = loadedParents(items).join('\u0000')
  const knownParents = useRef(new Set(loadedParents(items)))
  useEffect(() => {
    const now = loadedParents(items)
    const arrived = now.filter((id) => !knownParents.current.has(id))
    knownParents.current = new Set(now)
    if (!multiple || arrived.length === 0) return
    const next = new Set(picked)
    const stack = [...items]
    for (let item = stack.pop(); item; item = stack.pop()) {
      if (arrived.includes(item.id) && picked.has(item.id)) {
        for (const each of descendants(item)) if (!each.disabled) next.add(each.id)
      }
      stack.push(...(item.children ?? []))
    }
    normalize(items, next)
    if (next.size !== picked.size || [...next].some((id) => !picked.has(id))) changeSelected(next)
  }, [loadedKey])

  function retry(owner: string) {
    focusRow(owner)
    onLoadChildren?.(owner)
  }

  function act(item: TreeViewItem) {
    if (item.disabled) return
    if (multiple) return check(item)
    if (selectionMode === 'single') changeSelected(new Set([item.id]))
    onAction?.(item.id)
  }

  function pick(item: TreeViewItem) {
    if (selectionMode === 'single' && !item.disabled) changeSelected(new Set([item.id]))
    else act(item)
  }

  function keyDown(event: KeyboardEvent<HTMLElement>) {
    const key = inlineKey(event.key, direction)
    const id = (event.target as HTMLElement).closest<HTMLElement>('[data-row-id]')?.dataset.rowId
    const row = rows.find((each) => rowId(each) === id)
    if (!row || !id) return
    const index = focusable.indexOf(id)
    const moves: Record<string, string | undefined> = {
      ArrowDown: focusable[Math.min(focusable.length - 1, index + 1)],
      ArrowUp: focusable[Math.max(0, index - 1)],
      Home: focusable[0],
      End: focusable.at(-1),
    }
    if (key in moves) {
      event.preventDefault()
      return focusRow(moves[key])
    }
    if (row.kind !== 'item') {
      if (row.kind === 'error' && event.key === 'Enter') {
        event.preventDefault()
        retry(row.owner)
      } else if (key === 'ArrowLeft') {
        event.preventDefault()
        focusRow(row.owner)
      }
      return
    }
    const { item } = row
    if (key === 'ArrowRight' && isParent(item)) {
      event.preventDefault()
      if (!open.has(item.id)) setOpen(item, true)
      else {
        const next = rows[rows.indexOf(row) + 1]
        if (next && focusable.includes(rowId(next))) focusRow(rowId(next))
      }
    } else if (key === 'ArrowLeft') {
      event.preventDefault()
      if (isParent(item) && open.has(item.id)) setOpen(item, false)
      else focusRow(row.parent)
    } else if (event.key === 'Enter' || (event.key === ' ' && selectionMode !== 'none')) {
      event.preventDefault()
      if (event.key === ' ') pick(item)
      else if (!multiple) act(item)
      else onAction?.(item.id)
    }
  }

  // Stable, so React does not re-attach a consumer's callback ref on every render; its cleanup is passed back.
  const setRoot = useMergedRef(rootRef, ref)

  if (items.length === 0) return <div data-slot="tree-view-empty" className={className}>{empty}</div>

  const loadingRow = rows.some((row) => row.kind === 'loading')

  return (
    <TooltipProvider>
      <div
        ref={setRoot}
        role="tree"
        data-slot="tree-view"
        aria-multiselectable={multiple || undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented) keyDown(event)
        }}
        onFocus={(event) => {
          onFocus?.(event)
          const id = (event.target as HTMLElement).dataset.rowId
          if (id) setFocusId(id)
        }}
        className={cn('@container grid w-full', className)}
        {...props}
      >
        {rows.map((row) => {
          const id = rowId(row)
          const entering = visible.entering.has(id) && 'animate-float-in'
          const indent = { paddingInlineStart: `calc(var(--tree-indent) * ${row.level - 1} + var(--spacing) * 2)` }
          if (row.kind !== 'item') {
            const failed = row.kind === 'error'
            return (
              <div
                key={id}
                role="treeitem"
                data-row-id={id}
                data-slot={failed ? 'tree-error' : 'tree-loading'}
                aria-level={row.level}
                aria-selected={selectionMode === 'single' ? false : undefined}
                aria-disabled={failed ? undefined : true}
                tabIndex={failed ? (tabStop === id ? 0 : -1) : undefined}
                style={indent}
                className={cn('flex min-h-9 items-center gap-2 pe-2 text-small text-fg-muted', indentClass, failed && focusRingInset, entering)}
              >
                <span aria-hidden="true" className="size-4 shrink-0" />
                {failed ? (
                  <>
                    <span>{labels?.error ?? 'Could not load.'}</span>
                    <Button variant="link" size="sm" tabIndex={-1} onClick={() => retry(row.owner)}>{labels?.retry ?? 'Retry'}</Button>
                  </>
                ) : (
                  <>
                    <Spinner delay={0} className="size-4" />
                    <span>{labels?.loading ?? 'Loading…'}</span>
                  </>
                )}
              </div>
            )
          }
          return (
            <TreeRow
              key={id}
              row={row}
              open={open.has(id)}
              state={multiple ? checkState(row.item, picked) : picked.has(id)}
              selectionMode={selectionMode}
              tabIndex={row.item.disabled ? undefined : tabStop === id ? 0 : -1}
              labels={labels}
              className={cn(entering)}
              style={indent}
              onToggle={() => !row.item.disabled && setOpen(row.item, !open.has(id))}
              onClick={() => act(row.item)}
            />
          )
        })}
      </div>
      <span role="status" className="sr-only">{loadingRow ? (labels?.loading ?? 'Loading…') : ''}</span>
    </TooltipProvider>
  )
}

interface TreeRowProps {
  row: Extract<Row, { kind: 'item' }>
  open: boolean
  state: boolean | 'mixed'
  selectionMode: 'none' | 'single' | 'multiple'
  tabIndex: number | undefined
  labels?: TreeViewLabels
  className?: string
  style: ComponentProps<'div'>['style']
  onToggle: () => void
  onClick: () => void
}

function TreeRow({ row, open, state, selectionMode, tabIndex, labels, className, style, onToggle, onClick }: TreeRowProps) {
  const { item } = row
  const labelRef = useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = useState(false)
  const parent = isParent(item)
  const multiple = selectionMode === 'multiple'

  useLayoutEffect(() => {
    const label = labelRef.current
    if (!label) return
    const measure = () => setTruncated(label.scrollWidth > label.clientWidth + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(label)
    return () => observer.disconnect()
  }, [item.label])

  const element = (
    <UndescribedDiv
      role="treeitem"
      data-slot="tree-item"
      data-row-id={item.id}
      aria-level={row.level}
      aria-setsize={row.size}
      aria-posinset={row.position}
      aria-expanded={parent ? open : undefined}
      aria-selected={selectionMode === 'single' ? state === true : undefined}
      aria-checked={multiple ? state : undefined}
      aria-disabled={item.disabled || undefined}
      tabIndex={tabIndex}
      onClick={onClick}
      style={style}
      className={cn(
        'relative flex min-h-9 min-w-0 items-center gap-2 rounded-sm pe-2 text-body text-fg',
        indentClass,
        !item.disabled && ['cursor-pointer transition-colors hover:bg-surface-2 active:bg-surface-3', focusRingInset],
        selectionMode === 'single' && state === true &&
          'bg-primary-soft text-primary-soft-fg before:absolute before:inset-y-1 before:start-0 before:w-0.5 before:rounded-full before:bg-primary hover:bg-primary-soft',
        item.disabled && 'opacity-50',
        className,
      )}
    >
      {parent ? (
        <span
          data-slot="tree-chevron"
          aria-hidden="true"
          title={item.disabled ? undefined : open ? (labels?.collapse ?? 'Collapse') : (labels?.expand ?? 'Expand')}
          onClick={(event) => {
            event.stopPropagation()
            onToggle()
          }}
          className={cn('grid size-4 shrink-0 place-items-center rounded-sm text-fg-muted', !item.disabled && 'hover:text-fg')}
        >
          <ChevronRight className={cn('size-4 transition-transform duration-(--duration-150) ease-(--ease-standard)', open ? 'rotate-90' : 'rtl:rotate-180')} />
        </span>
      ) : (
        <span aria-hidden="true" className="size-4 shrink-0" />
      )}
      {multiple && (
        <span
          aria-hidden="true"
          data-slot="tree-check"
          className={cn(
            'grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong',
            state !== false && 'border-primary bg-primary text-primary-fg',
          )}
        >
          {state === true && <Check className="size-3" />}
          {state === 'mixed' && <Minus className="size-3" />}
        </span>
      )}
      {item.icon && <span className="flex shrink-0 [&_svg]:size-4 [&_svg]:text-fg-muted">{item.icon}</span>}
      <span ref={labelRef} data-slot="tree-label" className="min-w-0 truncate">{item.label}</span>
    </UndescribedDiv>
  )

  return (
    <Tooltip open={truncated ? undefined : false}>
      <TooltipTrigger asChild>{element}</TooltipTrigger>
      <TooltipContent>{item.label}</TooltipContent>
    </Tooltip>
  )
}
