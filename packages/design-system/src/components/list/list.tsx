import { Check, ChevronRight, MoreHorizontal } from 'lucide-react'
import { Slot } from 'radix-ui'
import {
  Children, type ComponentProps, createContext, isValidElement, type KeyboardEvent, type ReactElement, type ReactNode, useContext,
  useEffect, useRef, useState,
} from 'react'
import { cn } from '../../lib/cn.js'
import { inlineKey, useDirection } from '../../lib/direction.js'
import { focusRingInset } from '../../lib/focus.js'
import { Button } from '../button/button.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels, useWords } from '../../lib/language.js'

export interface ListItemProps {
  id: string
  /** Takes up to two lines, then is cut. */
  title: ReactNode
  /** Under the title; takes up to two lines, then is cut. */
  description?: ReactNode
  /** An Avatar, an icon or a MediaThumbnail. */
  leading?: ReactNode
  /** Meta text or a Badge at the end. */
  trailing?: ReactNode
  /** Makes the item a link. */
  href?: string
  /** Makes the item a link through the child element, for example a router's `<Link to="…" />`. */
  asChild?: boolean
  /** The link element, with `asChild`. */
  children?: ReactNode
  /** DropdownMenuItems for the item's ⋯ menu. */
  actions?: ReactNode
  /** Names the ⋯ button, such as "Actions for Slack". */
  actionsLabel?: string
  disabled?: boolean
  className?: string
}

export interface ListProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** ListItem elements. */
  children: ReactNode
  selectionMode?: 'none' | 'single' | 'multiple'
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  loading?: boolean
  /** The shape of the items' thumbnails, so the loading rows match them. */
  loadingThumbnail?: '16/9' | '1/1'
  /** Shown when there are no items, usually an EmptyState. */
  empty?: ReactNode
  /** Loads the next items; the button shows while it is set. */
  onShowMore?: () => void
  showingMore?: boolean
  labels?: { showMore?: string; loading?: string }
}

interface ListContextValue {
  selectable: boolean
  multiple: boolean
  focusId: string | undefined
  isSelected: (id: string) => boolean
  toggle: (id: string) => void
  leaving: Set<string>
  /** Focuses the item that took over from the removed one. */
  focusNext: () => void
}

const ListContext = createContext<ListContextValue | null>(null)
const exitMs = 150

type ItemElement = ReactElement<ListItemProps>
const itemsOf = (children: ReactNode) =>
  Children.toArray(children).filter((child): child is ItemElement => isValidElement(child) && typeof (child as ItemElement).props.id === 'string')

/**
 * A short stack of items of one kind (people, files, apps, things to review) to open, act on or pick.
 *
 * Rules:
 * - Use it for items with a title and a little detail. Many columns, sorting or bulk actions are a Table; the split view's queue is a SplitList.
 * - One mode per list: display, navigable (items with `href`, or with `asChild` and the router's link as the child), or selectable (`selectionMode`). An item may carry one ⋯ `actions` menu; selectable items carry none.
 * - The list is one Tab stop: ↑ ↓, Home and End move between items; → moves into the ⋯ menu and ← back (swapped in right-to-left inside DirectionProvider). Enter opens; Space picks (Enter too in single mode).
 * - A row that opens something ends in an arrow, unless it has a ⋯ menu there.
 * - Several picks show a checkbox look and the whole row toggles; a single pick shows a fill and a check.
 * - Pass about 20 items, then `onShowMore`; set `showingMore` while it loads. Focus moves to the first new item once it loads, unless it has moved on. A removed item fades out and focus moves to the next item, else the previous, else the empty state. A row that loses its link or ⋯ menu while it has focus keeps the focus.
 * - Loading shows skeleton rows; with no items it shows `empty` (an EmptyState).
 * - It lays out by its own width (an `@container`), so give it a width: inside a shrink-to-fit parent (a centred grid cell) it would collapse.
 * - A List of videos or images: rows are links (every item needs an address, one that opens in a Dialog too) with a MediaThumbnail, 16/9 or 1/1 and never 9/16, as `leading`; set `loadingThumbnail` to that shape. The thumbnail keeps its own mark and size.
 * - In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
 * - In forced colors (Windows contrast themes) icons, the leading one included, take the text colour of their row.
 * - Accessibility: A list with selectable rows, links or actions is one Tab stop; ↑ ↓, Home and End move between rows; a static list has no Tab stop. A selectable list is a `listbox` named by `aria-label` or `aria-labelledby`, of `option`s with `aria-selected` (`aria-multiselectable` for several), and Space picks. The ⋯ menu button is named by `actionsLabel`; ← → move into and out of it. Show more is `loading` while it fetches and, when it brings items, focus moves to the first new one so it survives the button leaving (to the last item when the last page is empty), unless focus has left the list or sits on a row. Loading is `status` text.
 */
export function List({
  children,
  selectionMode = 'none',
  selected,
  defaultSelected = [],
  onSelectedChange,
  loading,
  loadingThumbnail,
  empty,
  onShowMore,
  showingMore,
  labels,
  className,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ref,
  ...props
}: ListProps) {
  labels = useLabels('List', labels)
  const items = itemsOf(children)
  const selectable = selectionMode !== 'none'
  const [uncontrolled, setUncontrolled] = useState(defaultSelected)
  const picked = selected ?? uncontrolled
  const [focusId, setFocusId] = useState<string>()
  const direction = useDirection()
  const rootRef = useRef<HTMLDivElement>(null)
  const setRoot = useMergedRef(rootRef, ref)
  const emptyRef = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const landing = useRef<HTMLElement | null>(null)
  const lastItem = useRef<string | null>(null)
  const shownBeforeMore = useRef<Set<string> | null>(null)
  const wasShowingMore = useRef(false)
  const keptRow = useRef<string | null>(null)

  // Removed items stay as fading ghosts for a moment; tracking them while rendering keeps their DOM, and focus, in place.
  const key = items.map((item) => item.props.id).join('\u0000')
  const [previous, setPrevious] = useState({ key, items })
  const [ghosts, setGhosts] = useState<{ element: ItemElement; index: number }[]>([])
  if (previous.key !== key) {
    const ids = new Set(items.map((item) => item.props.id))
    const removed = previous.items.flatMap((element, index) => (ids.has(element.props.id) ? [] : [{ element, index }]))
    // Focus may sit in the item's ⋯ menu (a portal) or have dropped to the body, so remember the last item focused.
    const active = typeof document === 'undefined' ? null : document.activeElement
    const inList = Boolean(active && rootRef.current?.contains(active))
    const nearby = active === document.body || Boolean(active?.closest('[role=menu]'))
    const focused = inList ? active?.closest<HTMLElement>('[data-item-id]')?.dataset.itemId : nearby ? lastItem.current : null
    const hit = removed.find((ghost) => ghost.element.props.id === focused)
    if (hit) {
      pendingFocus.current = items[hit.index]?.props.id ?? items[hit.index - 1]?.props.id ?? ''
    }
    setPrevious({ key, items })
    setGhosts((current) => [...current.filter((ghost) => !ids.has(ghost.element.props.id)), ...removed])
  }

  // A row that loses its link or ⋯ menu keeps focus: an item that cannot be opened stays in the list.
  const controls = items.map(({ props }) => ({ id: props.id, link: !props.disabled && Boolean(props.href || props.asChild), menu: !props.disabled && Boolean(props.actions) }))
  const controlsKey = controls.map((row) => `${row.id}\u0000${+row.link}${+row.menu}`).join('\u0000')
  const [had, setHad] = useState({ key: controlsKey, controls })
  if (had.key !== controlsKey) {
    const lost = controls.filter((row) => had.controls.some((old) => old.id === row.id && ((old.link && !row.link) || (old.menu && !row.menu))))
    const active = typeof document === 'undefined' ? null : document.activeElement
    const inList = Boolean(active && rootRef.current?.contains(active))
    // The ⋯ menu is a portal, and a pointer opens it without focusing its button, so its opener says which row it is.
    const opener = active?.ownerDocument.getElementById(active.closest('[role=menu]')?.getAttribute('aria-labelledby') ?? '')
    const focused = (inList ? active : rootRef.current?.contains(opener ?? null) ? opener : null)?.closest<HTMLElement>('[data-item-id]')?.dataset.itemId
    const hit = lost.find((row) => row.id === focused)
    if (hit) keptRow.current = hit.id
    setHad({ key: controlsKey, controls })
  }

  useEffect(() => {
    const id = keptRow.current
    if (id === null) return
    keptRow.current = null
    const item = rootRef.current?.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(id)}"]`)
    const row = item?.querySelector<HTMLElement>('[data-slot=list-row]')
    // Focus is still on the row when only the ⋯ button left.
    if (row?.contains(document.activeElement)) return
    const target = row?.hasAttribute('tabindex') ? row : item
    if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target?.focus()
    setFocusId(id)
  })

  useEffect(() => {
    if (ghosts.length === 0) return
    const timer = setTimeout(() => setGhosts([]), exitMs)
    return () => clearTimeout(timer)
  }, [ghosts])

  useEffect(() => {
    const target = pendingFocus.current
    if (target === null) return
    pendingFocus.current = null
    const element =
      target === ''
        ? emptyRef.current
        : rootRef.current?.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(target)}"] [data-slot=list-row], [data-slot=list-row][data-item-id="${CSS.escape(target)}"]`)
    landing.current = element ?? null
    element?.focus()
    if (target) setFocusId(target)
  })

  const focusable = items.filter((item) => !item.props.disabled && (selectable || item.props.href || item.props.asChild || item.props.actions)).map((item) => item.props.id)
  const tabStop = focusId && focusable.includes(focusId) ? focusId : (selectable && focusable.find((id) => picked.includes(id))) || focusable[0]

  // The Show more button may leave with the last page, so focus moves to what it brought in.
  useEffect(() => {
    const seen = shownBeforeMore.current
    const loadEnded = wasShowingMore.current && !showingMore
    wasShowingMore.current = !!showingMore
    if (!seen) return
    const added = items.slice(items.findLastIndex((item) => seen.has(item.props.id)) + 1)
    if (added.length === 0 && (onShowMore || showingMore)) {
      if (loadEnded) shownBeforeMore.current = null
      return
    }
    shownBeforeMore.current = null
    const active = document.activeElement
    const root = rootRef.current
    // A focus trap moves focus to an ancestor when the button leaves; that is not the person moving on.
    if ((active && !active.contains(root) && !root?.contains(active)) || active?.closest('[data-item-id]')) return
    const isFocusable = (item: ItemElement) => focusable.includes(item.props.id)
    const id = (added.find(isFocusable) ?? items.findLast(isFocusable) ?? added[0] ?? items.at(-1))?.props.id
    if (id === undefined) return
    const item = rootRef.current?.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(id)}"]`)
    // A static row has no tabindex: its <li> takes focus, which keeps it out of the arrow keys' rows.
    const target = item?.querySelector<HTMLElement>('[data-slot=list-row][tabindex]') ?? item
    if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target?.focus()
  })

  function showMore() {
    shownBeforeMore.current = new Set(items.map((item) => item.props.id))
    onShowMore?.()
  }

  function change(next: string[]) {
    setUncontrolled(next)
    onSelectedChange?.(next)
  }

  function toggle(id: string) {
    if (selectionMode === 'single') change([id])
    else change(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])
  }

  function rows() {
    return [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-slot=list-row][tabindex]') ?? [])].filter((row) => !row.closest('[aria-hidden=true]') && row.getAttribute('aria-disabled') !== 'true')
  }

  function focusRow(row: HTMLElement | undefined) {
    if (!row) return
    row.focus()
    setFocusId(row.closest<HTMLElement>('[data-item-id]')?.dataset.itemId)
  }

  function keyDown(event: KeyboardEvent<HTMLElement>) {
    const key = inlineKey(event.key, direction)
    const target = event.target as HTMLElement
    const item = target.closest<HTMLElement>('[data-item-id]')
    const row = item?.matches('[data-slot=list-row]') ? item : item?.querySelector<HTMLElement>('[data-slot=list-row]')
    if (!item || !row?.hasAttribute('tabindex')) return
    const all = rows()
    const index = all.indexOf(row)
    const moves: Record<string, HTMLElement | undefined> = {
      ArrowDown: all[Math.min(all.length - 1, index + 1)],
      ArrowUp: all[Math.max(0, index - 1)],
      Home: all[0],
      End: all.at(-1),
    }
    if (key in moves) {
      event.preventDefault()
      focusRow(moves[key])
    } else if (key === 'ArrowRight' && target === row) {
      const actions = item.querySelector<HTMLElement>('[data-slot=list-actions]')
      if (actions) {
        event.preventDefault()
        actions.focus()
      }
    } else if (key === 'ArrowLeft' && target.matches('[data-slot=list-actions]')) {
      event.preventDefault()
      row.focus()
    } else if (selectable && target === row && (event.key === ' ' || (event.key === 'Enter' && selectionMode === 'single'))) {
      event.preventDefault()
      if (row.getAttribute('aria-disabled') !== 'true') toggle(item.dataset.itemId!)
    }
  }

  if (loading) {
    return (
      <div data-slot="list" className={cn('grid gap-3 py-2', className)} {...props}>
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading'}</span>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-3 px-3">
            <Skeleton className={loadingThumbnail ? cn('h-auto w-16 shrink-0', loadingThumbnail === '1/1' ? 'aspect-square' : 'aspect-video') : 'size-7 shrink-0 rounded-full'} />
            <div className="grid flex-1 gap-1.5"><Skeleton className="w-1/3" /><Skeleton className="w-1/2" /></div>
          </div>
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div ref={emptyRef} data-slot="list-empty" tabIndex={-1} className={cn('outline-none', className)}>
        {empty}
      </div>
    )
  }

  const shown: ItemElement[] = [...items]
  for (const ghost of [...ghosts].sort((a, b) => a.index - b.index)) shown.splice(Math.min(ghost.index, shown.length), 0, ghost.element)

  const context: ListContextValue = {
    selectable,
    multiple: selectionMode === 'multiple',
    focusId: tabStop,
    isSelected: (id) => picked.includes(id),
    toggle,
    leaving: new Set(ghosts.map((ghost) => ghost.element.props.id)),
    focusNext: () => landing.current?.focus(),
  }

  const Group = selectable ? 'div' : 'ul'
  return (
    <ListContext value={context}>
      <div
        ref={setRoot}
        data-slot="list"
        onFocus={(event) => {
          const target = event.target as HTMLElement
          const id = target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId
          lastItem.current = id ?? lastItem.current
          if (id && target.matches('[data-slot=list-row][tabindex]')) setFocusId(id)
        }}
        className={cn('@container grid w-full gap-2', className)}
        {...props}
      >
        <Group
          role={selectable ? 'listbox' : undefined}
          aria-label={label}
          aria-labelledby={labelledBy}
          aria-multiselectable={selectionMode === 'multiple' || undefined}
          onKeyDown={keyDown}
          className="m-0 list-none divide-y divide-border p-0"
        >
          {shown}
        </Group>
        {onShowMore && (
          <Button variant="outline" size="sm" className="justify-self-start" loading={showingMore} onClick={showMore}>
            {labels?.showMore ?? 'Show more'}
          </Button>
        )}
      </div>
    </ListContext>
  )
}

/** One item; put it in a List. */
export function ListItem({ id, title, description, leading, trailing, href, asChild, children, actions, actionsLabel, disabled, className }: ListItemProps) {
  const given = useWords('ListItem')
  actionsLabel ??= given?.actionsLabel ?? 'Actions'
  const list = useContext(ListContext)
  if (!list) throw new Error('ListItem must be rendered inside <List>')
  const leaving = list.leaving.has(id)
  const selected = list.selectable && list.isSelected(id)
  const opens = !disabled && !list.selectable && (Boolean(href) || Boolean(asChild))
  const interactive = !disabled && (list.selectable || opens || Boolean(actions))
  const tabIndex = interactive && !leaving ? (list.focusId === id ? 0 : -1) : undefined

  const content = (
    <>
      {list.multiple && (
        <span
          data-slot={selected ? 'list-check' : undefined}
          aria-hidden="true"
          className={cn('grid size-4 shrink-0 place-items-center rounded-[min(4px,var(--radius-sm))] border border-border-strong', selected && 'border-primary bg-primary text-primary-fg')}
        >
          {selected && <Check className="size-3" />}
        </span>
      )}
      {leading && (
        <span data-slot="list-leading" className="flex shrink-0 [&_svg:not([data-slot=media-thumbnail]_svg)]:size-4 [&_svg:not([data-slot=media-thumbnail]_svg)]:text-fg-muted">
          {leading}
        </span>
      )}
      <span className="flex min-w-0 flex-1 items-center gap-3 @max-[480px]:flex-col @max-[480px]:items-start @max-[480px]:gap-1.5">
        <span className="grid min-w-0 flex-1 gap-0.5 @max-[480px]:w-full @max-[480px]:flex-none">
          <span className="line-clamp-2 wrap-break-word text-body font-medium text-fg">{title}</span>
          {description && <span className="line-clamp-2 wrap-break-word text-small text-fg-muted">{description}</span>}
        </span>
        {trailing && <span data-slot="list-trailing" className="shrink-0 text-small text-fg-muted">{trailing}</span>}
      </span>
      {opens && !actions && <ChevronRight data-slot="list-arrow" aria-hidden="true" className="size-4 shrink-0 text-fg-muted rtl:rotate-180" />}
      {list.selectable && !list.multiple && selected && <Check data-slot="list-check" aria-hidden="true" className="size-4 shrink-0 text-primary" />}
    </>
  )

  const rowClasses = cn(
    'flex min-h-12 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-fg no-underline',
    interactive && ['cursor-pointer transition-colors hover:bg-surface-2 active:bg-surface-3', focusRingInset],
    selected && !list.multiple && 'bg-primary-soft hover:bg-primary-soft',
    disabled && 'opacity-50',
  )
  const motion = leaving && 'animate-float-out'

  if (list.selectable) {
    return (
      <div
        role="option"
        data-slot="list-row"
        data-item-id={id}
        data-current={(selected && !list.multiple) || undefined}
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        aria-hidden={leaving || undefined}
        tabIndex={tabIndex}
        onClick={() => !disabled && list.toggle(id)}
        className={cn(rowClasses, motion, className)}
      >
        {content}
      </div>
    )
  }

  return (
    <li data-item-id={id} aria-hidden={leaving || undefined} className={cn('flex items-center', focusRingInset, motion, className)}>
      {opens && asChild ? (
        <Slot.Root data-slot="list-row" tabIndex={tabIndex} className={rowClasses}>
          <Slot.Slottable>{children}</Slot.Slottable>
          {content}
        </Slot.Root>
      ) : opens ? (
        <a data-slot="list-row" href={href} tabIndex={tabIndex} className={rowClasses}>{content}</a>
      ) : (
        <div data-slot="list-row" tabIndex={tabIndex} aria-disabled={disabled || undefined} className={rowClasses}>{content}</div>
      )}
      {actions && !disabled && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" iconOnly data-slot="list-actions" tabIndex={-1} aria-label={actionsLabel} className="me-2 shrink-0 text-fg-muted">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onCloseAutoFocus={(event) => {
              // The open menu holds focus while its item is removed, then hands it to a trigger that is going or gone.
              if (!leaving) return
              event.preventDefault()
              list.focusNext()
            }}
          >
            {actions}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}
