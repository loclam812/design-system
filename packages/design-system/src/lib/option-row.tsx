import type { KeyboardEvent } from 'react'
import { cn } from './cn.js'

interface OptionRow {
  label: string
  description?: string
  disabled?: boolean
}

/** For a row whose text may take a second line. */
export const tallRowClasses = 'h-auto min-h-[calc(var(--spacing-control-sm)+2px)] py-1'

export const optionRowClasses = ({ description, disabled }: OptionRow) =>
  cn(
    description && tallRowClasses,
    disabled && 'cursor-not-allowed text-fg-muted forced-colors:text-[GrayText] forced-colors:[&_*]:text-[GrayText]',
  )

export function OptionText({ label, description }: OptionRow) {
  if (!description) return label
  return (
    <span className="grid min-w-0">
      <span>{label}</span>{' '}
      <span className="text-small text-fg-muted">{description}</span>
    </span>
  )
}

// cmdk 1.1.1 writes `aria-disabled` from its own `disabled` prop, and its arrow keys skip every row that has "true".
// So the prop stays unset, this ref sets the attribute, and `reachDisabledOptions` moves the highlight.
export const exposeDisabled = (disabled: boolean | undefined) => (row: HTMLElement | null) => {
  row?.setAttribute('aria-disabled', String(Boolean(disabled)))
}

const vimKeys: Record<string, string> = { n: 'ArrowDown', j: 'ArrowDown', p: 'ArrowUp', k: 'ArrowUp' }

/** `onKeyDown` of a cmdk `Command` with a controlled `value`, for a list that has rows made by `exposeDisabled`. */
export function reachDisabledOptions(event: KeyboardEvent<HTMLElement>, highlight: (value: string) => void) {
  // Alt+arrow is cmdk's jump between groups, and 229 is a key that an input method is still composing.
  if (event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey) return
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>('[cmdk-item]:not([data-disabled="true"])')]
  if (!rows.some((row) => row.getAttribute('aria-disabled') === 'true')) return
  const at = rows.findIndex((row) => row.getAttribute('aria-selected') === 'true')
  const last = rows.length - 1
  const key = (event.ctrlKey && vimKeys[event.key]) || event.key
  let next: number
  if (key === 'Home' || (key === 'ArrowUp' && event.metaKey)) next = 0
  else if (key === 'End' || (key === 'ArrowDown' && event.metaKey)) next = last
  else if (key === 'ArrowDown') next = Math.min(at + 1, last)
  else if (key === 'ArrowUp') next = at < 0 ? last : Math.max(at - 1, 0)
  else return
  event.preventDefault()
  const row = rows[next]!
  highlight(row.getAttribute('data-value')!)
  row.scrollIntoView({ block: 'nearest' })
}
