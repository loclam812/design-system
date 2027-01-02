import { Check, X } from 'lucide-react'
import {
  Children, type ComponentProps, createContext, isValidElement, type KeyboardEvent, type ReactElement, type ReactNode, useContext,
  useEffect, useLayoutEffect, useRef, useState,
} from 'react'
import { flushSync } from 'react-dom'
import { cn } from '../../lib/cn.js'
import { inlineKey, useDirection } from '../../lib/direction.js'
import { focusRing } from '../../lib/focus.js'
import { UndescribedDiv } from '../../lib/undescribed-div.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip/tooltip.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels } from '../../lib/language.js'

export interface TagGroupLabels {
  /** Names the × of a tag. Defaults to "Remove <label>". */
  remove?: (label: string) => string
  /** The button that shows hidden rows. Defaults to "Show all (n)". */
  showAll?: (count: number) => string
  showLess?: string
  empty?: string
  loading?: string
}

export interface TagGroupProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** Tag elements. */
  children: ReactNode
  /** Lets people pick tags; the group becomes a listbox. */
  selectionMode?: 'none' | 'single' | 'multiple'
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** Makes tags removable (× and Delete); remove the tag from `children` here. */
  onRemove?: (id: string) => void
  /** Collapses to this many rows, with "Show all (n)". */
  maxRows?: number
  loading?: boolean
  disabled?: boolean
  labels?: TagGroupLabels
}

export interface TagProps {
  id: string
  /** The label; plain text. */
  children: string
  disabled?: boolean
  className?: string
}

interface TagContextValue {
  interactive: boolean
  removable: boolean
  selectable: boolean
  disabled: boolean
  ready: boolean
  focusId: string | undefined
  setFocusId: (id: string) => void
  isSelected: (id: string) => boolean
  toggle: (id: string) => void
  startRemove: (id: string, element: HTMLElement | null) => void
  leaving: Set<string>
  overflow: Set<string>
  removeLabel: (label: string) => string
}

const TagContext = createContext<TagContextValue | null>(null)

const tagIds = (children: ReactNode) =>
  Children.toArray(children).flatMap((child) => (isValidElement(child) && typeof (child as ReactElement<TagProps>).props.id === 'string' ? [(child as ReactElement<TagProps>).props] : []))

const sameSet = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((item) => b.has(item))

/**
 * Short, user-defined labels on a record (categories, segments, skills), which people may remove or pick.
 *
 * Rules:
 * - Use tags for free labels; a status is a Badge, whose colour carries meaning. Tags are neutral and take no colours.
 * - `onRemove` makes tags removable; `selectionMode` lets people pick among many short labels (up to about 20). 2-7 fixed options in a toolbar are a ToggleGroup; filtering a list page by fields is a FilterBar.
 * - The group is one Tab stop: the arrow keys (← → swapped in right-to-left inside DirectionProvider), Home and End move between tags, Delete or Backspace removes the focused tag, and focus moves to the next tag, else the previous, else the empty text.
 * - Each removable tag has a × button named "Remove <label>", outside the Tab order with a 24px hit area, for touch, screen readers, switch and voice control. With `selectionMode` too, the × is for pointers only: give those people another way to remove.
 * - A removed tag fades out before `onRemove` runs; a tag added later fades in.
 * - Tags wrap; `maxRows` collapses them with "Show all (n)". Labels over 200px truncate and show the full text in a Tooltip.
 * - All words come in `labels` (remove, showAll, showLess, empty, loading).
 * - In forced colors (Windows contrast themes) a disabled tag is grey at full strength.
 * - Accessibility: Read-only tags are a `list` of `listitem`s with no focus; with `selectionMode` the group is a horizontal `listbox` (`aria-multiselectable` for several) of `option`s named by their text, with `aria-selected`; with only `onRemove` it stays a `list` of focusable `listitem`s; removable tags carry `aria-keyshortcuts="Delete"` and `aria-disabled` when disabled; when focusable it is one Tab stop, where ← → (swapped in right-to-left) Home End move, Space or Enter selects (with `selectionMode`), and Delete or Backspace removes and moves focus to the next tag, else the previous, else the empty text; with only `onRemove` the × is a `button` named by `labels.remove` with `tabindex="-1"`, and with `selectionMode` it is hidden from assistive tech, as an option may not contain a button; tags beyond `maxRows` are `aria-hidden`; loading is a `role="status"` text; the Tooltip of a truncated label is not linked as a description, so the label is read once.
 */
export function TagGroup({
  children,
  selectionMode = 'none',
  selected,
  defaultSelected = [],
  onSelectedChange,
  onRemove,
  maxRows,
  loading,
  disabled = false,
  labels,
  className,
  ref,
  onKeyDown,
  ...props
}: TagGroupProps) {
  labels = useLabels('TagGroup', labels)
  const tags = tagIds(children)
  const selectable = selectionMode !== 'none'
  const removable = Boolean(onRemove)
  const interactive = selectable || removable
  const [uncontrolled, setUncontrolled] = useState(defaultSelected)
  const picked = selected ?? uncontrolled
  const direction = useDirection()
  const [focusId, setFocusId] = useState<string>()
  const [leaving, setLeaving] = useState<Set<string>>(() => new Set())
  const [overflow, setOverflow] = useState<Set<string>>(() => new Set())
  const [maxHeight, setMaxHeight] = useState<number>()
  const [expanded, setExpanded] = useState(false)
  const [ready, setReady] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  // Stable, so React does not re-attach a consumer's callback ref on every render; its cleanup is passed back.
  const setRoot = useMergedRef(rootRef, ref)
  const emptyRef = useRef<HTMLParagraphElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const finished = useRef(new Set<string>())
  // A removal ends after its exit motion, when the handler from the render that started it may hold an old list.
  const onRemoveRef = useRef(onRemove)
  onRemoveRef.current = onRemove

  // Tags present at the first real render (after loading) are content, not additions, so they do not fade in.
  useEffect(() => {
    if (!loading) setReady(true)
  }, [loading])

  const enabled = tags.filter((tag) => !tag.disabled && !disabled && !overflow.has(tag.id) && !leaving.has(tag.id)).map((tag) => tag.id)
  const tabStop = focusId && enabled.includes(focusId) ? focusId : (selectable && enabled.find((id) => picked.includes(id))) || enabled[0]

  useEffect(() => {
    const target = pendingFocus.current
    if (target === null) return
    const element = target === '' ? emptyRef.current : rootRef.current?.querySelector<HTMLElement>(`[data-tag-id="${CSS.escape(target)}"]`)
    if (!element) return
    pendingFocus.current = null
    if (target === '' && !document.activeElement?.contains(element)) return
    element.focus()
    if (target) setFocusId(target)
  })

  const measure = () => {
    const root = rootRef.current
    if (!root) return
    const elements = [...root.querySelectorAll<HTMLElement>('[data-slot=tag]')]
    const tops = [...new Set(elements.map((element) => element.offsetTop))].sort((a, b) => a - b)
    const limit = maxRows && !expanded && tops.length > maxRows ? tops[maxRows]! : undefined
    const next = new Set(limit === undefined ? [] : elements.filter((element) => element.offsetTop >= limit).map((element) => element.dataset.tagId!))
    setOverflow((current) => (sameSet(current, next) ? current : next))
    setMaxHeight(limit === undefined ? undefined : limit - 6)
  }

  // Selecting or relabelling a tag can wrap it into the clipped row without resizing the root, so measure after every render.
  useLayoutEffect(measure)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [maxRows, expanded])

  function change(next: string[]) {
    setUncontrolled(next)
    onSelectedChange?.(next)
  }

  function toggle(id: string) {
    if (selectionMode === 'single') change(picked.includes(id) ? [] : [id])
    else change(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id])
  }

  function finishRemove(id: string) {
    if (finished.current.has(id)) return
    finished.current.add(id)
    setLeaving((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
    // Renders before a second exit that ends in the same task, so it too gets the new handler.
    flushSync(() => onRemoveRef.current?.(id))
  }

  function startRemove(id: string, element: HTMLElement | null) {
    if (!onRemove || leaving.has(id)) return
    finished.current.delete(id)
    const position = enabled.indexOf(id)
    const rest = enabled.filter((item) => item !== id)
    if (rootRef.current?.contains(document.activeElement)) pendingFocus.current = rest[position] ?? rest[position - 1] ?? ''
    setLeaving((current) => new Set(current).add(id))
    element?.addEventListener('animationend', (event) => event.target === element && finishRemove(id), { once: true })
    // The exit animation ends it; this covers a page without the theme's animations.
    setTimeout(() => finishRemove(id), 200)
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    const key = inlineKey(event.key, direction)
    const current = (event.target as HTMLElement).closest<HTMLElement>('[data-slot=tag]')?.dataset.tagId
    if (!current || !interactive) return
    const index = enabled.indexOf(current)
    const moves: Record<string, string | undefined> = {
      ArrowRight: enabled[Math.min(enabled.length - 1, index + 1)],
      ArrowDown: enabled[Math.min(enabled.length - 1, index + 1)],
      ArrowLeft: enabled[Math.max(0, index - 1)],
      ArrowUp: enabled[Math.max(0, index - 1)],
      Home: enabled[0],
      End: enabled.at(-1),
    }
    if (key in moves) {
      event.preventDefault()
      const target = moves[key]
      if (target) {
        setFocusId(target)
        rootRef.current?.querySelector<HTMLElement>(`[data-tag-id="${CSS.escape(target)}"]`)?.focus()
      }
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && removable) {
      event.preventDefault()
      startRemove(current, (event.target as HTMLElement).closest<HTMLElement>('[data-slot=tag]'))
    } else if ((event.key === ' ' || event.key === 'Enter') && selectable) {
      event.preventDefault()
      toggle(current)
    }
  }

  const context: TagContextValue = {
    interactive,
    removable,
    selectable,
    disabled,
    ready,
    focusId: tabStop,
    setFocusId,
    isSelected: (id) => picked.includes(id),
    toggle,
    startRemove,
    leaving,
    overflow,
    removeLabel: labels?.remove ?? ((label) => `Remove ${label}`),
  }

  if (loading) {
    return (
      <div data-slot="tag-group" className={cn('flex flex-wrap gap-1.5', className)} ref={ref} onKeyDown={onKeyDown} {...props}>
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading tags'}</span>
        {[16, 24, 12].map((width) => <Skeleton key={width} className="h-6 rounded-sm" style={{ width: `${width * 4}px` }} />)}
      </div>
    )
  }

  return (
    <TagContext value={context}>
      <TooltipProvider>
        <div
          className={cn('grid justify-items-start gap-1.5', className)}
          {...(tags.length === 0 && { ...props, ref, onKeyDown, role: props['aria-label'] || props['aria-labelledby'] ? 'group' : undefined })}
        >
          {tags.length === 0 ? (
            <p ref={emptyRef} tabIndex={-1} className="text-small text-fg-muted outline-none">{labels?.empty ?? 'No tags'}</p>
          ) : (
            <div
              ref={setRoot}
              data-slot="tag-group"
              role={selectable ? 'listbox' : 'list'}
              aria-multiselectable={selectionMode === 'multiple' || undefined}
              aria-orientation={selectable ? 'horizontal' : undefined}
              onKeyDown={(event) => {
                onKeyDown?.(event)
                if (!event.defaultPrevented) keyDown(event)
              }}
              className="relative flex flex-wrap gap-1.5 overflow-hidden"
              style={maxHeight === undefined ? undefined : { maxHeight }}
              {...props}
            >
              {children}
            </div>
          )}
          {maxRows !== undefined && (overflow.size > 0 || expanded) && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className={cn('cursor-pointer rounded-sm text-small font-medium text-primary hover:underline', focusRing)}
            >
              {expanded ? (labels?.showLess ?? 'Show less') : (labels?.showAll ?? ((count: number) => `Show all (${count})`))(tags.length)}
            </button>
          )}
        </div>
      </TooltipProvider>
    </TagContext>
  )
}

/** One tag; put it in a TagGroup. */
export function Tag({ id, children, disabled, className }: TagProps) {
  const group = useContext(TagContext)
  if (!group) throw new Error('Tag must be rendered inside <TagGroup>')
  const [entering] = useState(group.ready)
  const labelRef = useRef<HTMLSpanElement>(null)
  const [truncated, setTruncated] = useState(false)
  const off = Boolean(disabled) || group.disabled
  const hidden = group.overflow.has(id)
  const selected = group.selectable && group.isSelected(id)
  const removable = group.removable && !off
  const Remove = group.selectable ? 'span' : 'button'

  useLayoutEffect(() => {
    const label = labelRef.current
    if (!label) return
    const measure = () => setTruncated(label.scrollWidth > label.clientWidth + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(label)
    return () => observer.disconnect()
  }, [children])

  const tag = (
    <UndescribedDiv
      data-slot="tag"
      data-tag-id={id}
      role={group.selectable ? 'option' : 'listitem'}
      aria-label={group.interactive ? children : undefined}
      aria-selected={group.selectable ? selected : undefined}
      aria-disabled={off || undefined}
      aria-hidden={hidden || undefined}
      aria-keyshortcuts={removable ? 'Delete' : undefined}
      tabIndex={group.interactive && !off && !hidden ? (group.focusId === id ? 0 : -1) : undefined}
      onFocus={() => group.interactive && !off && group.setFocusId(id)}
      onClick={() => group.selectable && !off && group.toggle(id)}
      className={cn(
        'inline-flex h-6 max-w-full items-center gap-1 rounded-sm border border-border bg-surface-2 px-2 text-small text-fg',
        group.interactive && !off && ['transition-colors hover:bg-surface-3 active:bg-border', focusRing],
        group.selectable && !off && 'cursor-pointer',
        selected && 'border-primary-soft bg-primary-soft text-primary-soft-fg hover:bg-primary-soft',
        off && 'opacity-50',
        hidden && 'invisible',
        entering && 'animate-float-in',
        group.leaving.has(id) && 'animate-float-out',
        className,
      )}
    >
      {selected && <Check aria-hidden="true" className="size-3 shrink-0" />}
      <span ref={labelRef} className="max-w-50 truncate">{children}</span>
      {removable && (
        // An option may not hold a button, so a selectable tag keeps a pointer-only mark.
        <Remove
          {...(group.selectable ? { 'aria-hidden': true } : { type: 'button', tabIndex: -1, 'aria-label': group.removeLabel(children) })}
          title={group.removeLabel(children)}
          onPointerDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation()
            group.startRemove(id, event.currentTarget.closest<HTMLElement>('[data-slot=tag]'))
          }}
          className={cn('relative -me-1 grid size-4 cursor-pointer place-items-center rounded-sm text-fg-muted before:absolute before:-inset-1 hover:bg-border hover:text-fg', focusRing)}
        >
          <X aria-hidden="true" className="size-3" />
        </Remove>
      )}
    </UndescribedDiv>
  )

  return (
    <Tooltip open={truncated ? undefined : false}>
      <TooltipTrigger asChild>{tag}</TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  )
}
