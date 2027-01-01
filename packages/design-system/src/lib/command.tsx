import { type ComponentProps, createContext, type KeyboardEvent, type ReactNode, useCallback, useContext, useId, useLayoutEffect, useRef, useState } from 'react'
import { useMergedRef } from './merged-ref.js'

interface CommandState {
  label: string
  search: string
  listId: string
  /** The value of the highlighted row. */
  active: string | null | undefined
  activeId: string | undefined
  /** How well a row fits the search; `undefined` when the list does not filter. */
  rankOf: ((value: string, keywords: string[]) => number) | undefined
  count: number
  highlight: (value: string) => void
  register: (id: string, rank: number | undefined) => () => void
}

const CommandContext = createContext<CommandState | null>(null)
const GroupContext = createContext<((change: number) => void) | null>(null)

function useCommand() {
  const command = useContext(CommandContext)
  if (!command) throw new Error('A command part needs a Command around it.')
  return command
}

const controlKeys: Record<string, string> = { n: 'ArrowDown', j: 'ArrowDown', p: 'ArrowUp', k: 'ArrowUp' }

/** The child of `container` that holds `row`. */
function childWith(container: Element, row: Element) {
  let child = row
  while (child.parentElement && child.parentElement !== container) child = child.parentElement
  return child
}

export interface CommandProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  /** Names the search field. */
  label: string
  search?: string
  /** Filters the rows by the search and puts the best first in each group. Leave it out when the caller does both. */
  filter?: (value: string, search: string, keywords: string[]) => number
  /** The highlighted row, `null` for none. Without it the list keeps its own, which starts at the first row after each search. */
  value?: string | null
  /** Called when a person moves the highlight, also when it stays where it is. */
  onValueChange?: (value: string) => void
}

/**
 * A search field and a list of rows, where the focus stays in the field and the arrow keys move a highlight. The field
 * names the highlighted row through `aria-activedescendant`.
 */
function Root({ label, search = '', filter, value, onValueChange, onKeyDown, ref, children, ...props }: CommandProps) {
  const root = useRef<HTMLDivElement>(null)
  // The rows that show, in the order the product gives them: each search registers them all again, from first to last.
  const ranks = useRef(new Map<string, number | undefined>())
  const listId = useId()
  const [own, setOwn] = useState<string>()
  const [activeId, setActiveId] = useState<string>()
  const [rows, setRows] = useState({ count: 0 })
  const searched = useRef(search)
  const sorted = useRef(false)
  const unrevealed = useRef(true)
  const active = value === undefined ? own : value

  const register = useCallback((id: string, rank: number | undefined) => {
    ranks.current.set(id, rank)
    setRows(({ count }) => ({ count: count + 1 }))
    return () => {
      ranks.current.delete(id)
      setRows(({ count }) => ({ count: count - 1 }))
    }
  }, [])

  // React hides the rows of a part that waits for data and leaves them in the page; those are not registered.
  const shownRows = () => [...(root.current?.querySelectorAll<HTMLElement>('[data-command=item]') ?? [])].filter((row) => ranks.current.has(row.id))
  const enabledRows = () => shownRows().filter((row) => row.dataset.disabled !== 'true')

  useLayoutEffect(() => {
    const sorting = Boolean(filter && search)
    if (sorting || sorted.current) arrange()
    sorted.current = sorting
    const enabled = enabledRows()
    let row = enabled.find((item) => item.dataset.value === active)
    if (value === undefined && (!row || searched.current !== search)) {
      row = enabled[0]
      setOwn(row?.dataset.value)
      unrevealed.current = true
    }
    searched.current = search
    setActiveId(row?.id)
    // A group that had no match is still hidden here, and shows in the next pass.
    if (row && unrevealed.current && !row.closest('[hidden]')) {
      unrevealed.current = false
      reveal(row)
    }
  })

  /** Puts the rows of each parent in the order of their rank, then in the given one; what is not a row keeps its place. */
  function arrange() {
    const given = new Map([...ranks.current.keys()].map((id, at) => [id, at]))
    const parents = new Map<Element, Map<Element, { rank: number; at: number }>>()
    for (const row of shownRows()) {
      const parent = row.closest('[role=group], [role=listbox]')
      const rank = ranks.current.get(row.id)
      if (!parent || (filter && search && rank === undefined)) continue
      const children = parents.get(parent) ?? new Map<Element, { rank: number; at: number }>()
      const child = childWith(parent, row)
      const before = children.get(child)
      children.set(child, { rank: Math.max(rank ?? 0, before?.rank ?? 0), at: before?.at ?? given.get(row.id)! })
      parents.set(parent, children)
    }
    // React adds and removes nodes by their neighbours, so the nodes may change places inside their parent.
    for (const children of parents.values()) {
      const places = [...children.keys()]
      const order = [...children].sort(([, a], [, b]) => b.rank - a.rank || a.at - b.at).map(([child]) => child)
      if (order.every((child, at) => child === places[at])) continue
      const marks = places.map((child) => {
        const mark = document.createComment('')
        child.before(mark)
        return mark
      })
      marks.forEach((mark, at) => mark.replaceWith(order[at]!))
    }
  }

  function reveal(row: HTMLElement) {
    const group = row.closest('[data-command=group]')
    if (group?.querySelector('[data-command=item]') === row) group.firstElementChild?.scrollIntoView({ block: 'nearest' })
    row.scrollIntoView({ block: 'nearest' })
  }

  function highlight(next: string) {
    setOwn(next)
    onValueChange?.(next)
  }

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    // 229 is a key that an input method is still composing.
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return
    const enabled = enabledRows()
    const last = enabled.length - 1
    const at = enabled.findIndex((row) => row.id === activeId)
    const key = (event.ctrlKey && controlKeys[event.key]) || event.key
    if (key === 'Enter') {
      event.preventDefault()
      // Held down since the press that opened the list, or that put the focus back here.
      if (!event.repeat) enabled[at]?.click()
      return
    }
    let next: number
    if (key === 'Home' || (key === 'ArrowUp' && event.metaKey)) next = 0
    else if (key === 'End' || (key === 'ArrowDown' && event.metaKey)) next = last
    else if (key === 'ArrowDown') next = Math.min(at + 1, last)
    else if (key === 'ArrowUp') next = at < 0 ? last : Math.max(at - 1, 0)
    else return
    event.preventDefault()
    if (event.altKey && key.startsWith('Arrow')) {
      const groupOf = (row: HTMLElement | undefined) => row?.closest('[data-command=group]')
      const groups = [...new Set(enabled.map(groupOf))]
      const other = groups[groups.indexOf(groupOf(enabled[at])) + (key === 'ArrowDown' ? 1 : -1)]
      if (other) next = enabled.findIndex((row) => groupOf(row) === other)
    }
    const row = enabled[next]
    if (!row) return
    highlight(row.dataset.value!)
    reveal(row)
  }

  const rankOf = filter && search ? (id: string, keywords: string[]) => filter(id, search, keywords) : undefined
  return (
    <CommandContext value={{ label, search, listId, active, activeId, rankOf, count: rows.count, highlight, register }}>
      <div tabIndex={-1} {...props} ref={useMergedRef(root, ref)} data-command="root" onKeyDown={keys}>{children}</div>
    </CommandContext>
  )
}

export interface CommandInputProps extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
  onValueChange: (search: string) => void
}

function Input({ onValueChange, ...props }: CommandInputProps) {
  const { label, search, listId, activeId } = useCommand()
  return (
    <input
      {...props}
      data-command="input"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded
      aria-controls={listId}
      aria-activedescendant={activeId}
      aria-label={label}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      value={search}
      onChange={(event) => onValueChange(event.target.value)}
    />
  )
}

function List({ label, children, ...props }: ComponentProps<'div'> & { label: string }) {
  const { listId, activeId } = useCommand()
  return <div tabIndex={-1} {...props} data-command="list" id={listId} role="listbox" aria-label={label} aria-activedescendant={activeId}>{children}</div>
}

export interface CommandGroupOwnProps extends ComponentProps<'div'> {
  heading?: ReactNode
  headingClassName?: string
  /** Stays when no row of it matches. */
  keep?: boolean
}

function Group({ heading, headingClassName, keep, children, ...props }: CommandGroupOwnProps) {
  const { rankOf } = useCommand()
  const headingId = useId()
  const [count, setCount] = useState(0)
  const change = useCallback((by: number) => setCount((before) => before + by), [])
  return (
    <div data-slot="command-group" {...props} data-command="group" role="presentation" hidden={Boolean(rankOf) && !keep && count === 0}>
      {heading && <div aria-hidden id={headingId} data-slot="command-heading" className={headingClassName}>{heading}</div>}
      <div role="group" aria-labelledby={heading ? headingId : undefined}>
        <GroupContext value={change}>{children}</GroupContext>
      </div>
    </div>
  )
}

export interface CommandRowProps extends Omit<ComponentProps<'div'>, 'onSelect'> {
  value: string
  /** What the filter matches beside the value. */
  keywords?: string[]
  /** The arrow keys and the pointer pass over it. */
  disabled?: boolean
  /** The highlight reaches it, so that its reason is read, but it cannot be picked. */
  unavailable?: boolean
  /** Shown whatever the search is, and not sorted. */
  keep?: boolean
  onSelect?: () => void
}

const noKeywords: string[] = []

function Item({ value, keywords = noKeywords, disabled = false, unavailable = false, keep, onSelect, onMouseDown, ...props }: CommandRowProps) {
  const { active, search, rankOf, highlight, register } = useCommand()
  const count = useContext(GroupContext)
  const id = useId()
  const rank = keep ? undefined : rankOf?.(value, keywords)
  const shown = rank === undefined || rank > 0
  useLayoutEffect(() => {
    if (!shown) return
    const leave = register(id, rank)
    count?.(1)
    return () => {
      leave()
      count?.(-1)
    }
  }, [shown, rank, id, value, search, register, count])
  if (!shown) return null
  const highlighted = active === value
  return (
    <div
      {...props}
      data-command="item"
      id={id}
      role="option"
      data-value={value}
      data-selected={highlighted}
      data-disabled={disabled}
      aria-selected={highlighted}
      aria-disabled={disabled || unavailable}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        // A press does not take the focus from the search, and brings it back from a button of the list.
        event.preventDefault()
        const list = event.currentTarget.closest('[data-command=root]')
        const target = list && commandTarget(list)
        if (list?.contains(document.activeElement) && document.activeElement !== target) target?.focus()
      }}
      onPointerMove={disabled ? undefined : () => highlight(value)}
      onClick={disabled ? undefined : () => {
        // A tap has no pointer that moved here first.
        highlight(value)
        if (!unavailable) onSelect?.()
      }}
    />
  )
}

/** Shown while no row is. */
function Empty(props: ComponentProps<'div'>) {
  return useCommand().count === 0 ? <div {...props} role="presentation" /> : null
}

/** Puts the focus back in the search field, for a button in the list that goes away when it is pressed. */
export const focusSearch = (from: Element) => from.closest('[data-command=root]')?.querySelector<HTMLElement>('[data-command=input]')?.focus()

/** What takes the keys of a list: its search field, or the list itself without one. */
export const commandTarget = (within: Element) =>
  within.querySelector<HTMLElement>('[data-command=input]') ?? within.querySelector<HTMLElement>('[data-command=list]')

export const Command = Object.assign(Root, { Input, List, Group, Item, Empty })
