import { Search } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels } from '../../lib/language.js'
import { Input } from '../input/input.js'
import { InputGroup, InputGroupClear, InputGroupIcon } from '../input-group/input-group.js'
import { Spinner } from '../spinner/spinner.js'

const wait = 300

export interface SearchFieldProps extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  /** The search that applies, for example from the URL. Typing shows at once; this changes through `onSearch`. */
  value?: string
  defaultValue?: string
  /** Runs 300ms after typing stops, at once on Enter, and with "" on clear. */
  onSearch: (value: string) => void
  /** A search is running: a spinner takes the icon's place; typing still works. */
  searching?: boolean
  labels?: { /** The clear button. Defaults to "Clear search". */ clear?: string }
}

/**
 * Narrows the list on the page by text.
 *
 * Rules:
 * - Use it to narrow what the page shows. To go somewhere from suggestions, use the CommandPalette; to pick a value, a Combobox. On a list page with filters, FilterBar holds it.
 * - The search runs 300ms after typing stops and at once on Enter; a slow server sets `searching`, and the field never locks.
 * - The clear button and Escape empty a filled field and keep focus there; Escape on an empty field passes on, so a dialog around it closes.
 * - Name it with `aria-label` or a Field label ("Search orders"); a placeholder is only an example.
 * - In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
 * - Accessibility: A native `type="search"` input (`role="searchbox"`), named by `aria-label` or a Field label; the clear button is named by `labels.clear` ("Clear search") and exists only while the field is filled; Enter searches at once, Escape empties a filled field and keeps focus in it, and on an empty field passes on to the dialog around it; IME composition is ignored; the search icon is hidden from assistive tech. `searching` swaps in a decorative Spinner and the result count is not announced, so the page announces both.
 */
export function SearchField({ value, defaultValue = '', onSearch, searching, labels, className, onKeyDown, ref, ...props }: SearchFieldProps) {
  labels = useLabels('SearchField', labels)
  const [text, setText] = useState(value ?? defaultValue)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const sent = useRef(value ?? defaultValue)
  const inputRef = useRef<HTMLInputElement | null>(null)

  function search(next: string, delay: number) {
    clearTimeout(timer.current)
    const run = () => {
      timer.current = undefined
      sent.current = next
      onSearch(next)
    }
    if (delay === 0) run()
    else timer.current = setTimeout(run, delay)
  }

  useEffect(() => {
    if (value === undefined || value === sent.current) return
    clearTimeout(timer.current)
    timer.current = undefined
    sent.current = value
    setText(value)
  }, [value])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Dialogs and sheets listen for Escape on the document in the capture phase, before this input; a filled field
  // claims Escape first, on the window, so it clears instead of closing them.
  useEffect(() => {
    if (text === '') return
    const claim = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing || event.target !== inputRef.current) return
      event.preventDefault()
      event.stopImmediatePropagation()
      setText('')
      search('', 0)
    }
    window.addEventListener('keydown', claim, { capture: true })
    return () => window.removeEventListener('keydown', claim, { capture: true })
  })

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (!event.defaultPrevented && !event.nativeEvent.isComposing && event.key === 'Enter') search(text, 0)
  }

  return (
    <div data-slot="search-field" className={cn('w-full', className)}>
      <InputGroup>
        <InputGroupIcon>{searching ? <Spinner /> : <Search />}</InputGroupIcon>
        <Input
          ref={(node) => {
            inputRef.current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          type="search"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            search(event.target.value, wait)
          }}
          onKeyDown={keyDown}
          className={cn('[&::-webkit-search-cancel-button]:appearance-none')}
          {...props}
        />
        <InputGroupClear
          aria-label={labels?.clear ?? 'Clear search'}
          value={text}
          onClear={() => {
            setText('')
            search('', 0)
          }}
        />
      </InputGroup>
    </div>
  )
}
