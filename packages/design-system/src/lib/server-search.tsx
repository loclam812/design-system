import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/button/button.js'
import { Spinner } from '../components/spinner/spinner.js'
import { cn } from './cn.js'

const wait = 300

export interface ServerSearchOptions {
  /** Giving it means the product searches: it gets the trimmed text and passes the rows back. */
  onQueryChange?: (query: string) => void
  /** The query the current rows answer; rows that answer another text are stale. */
  resultsFor?: string
  error?: boolean
}

export interface ServerSearchLabels {
  /** Shown while nothing is typed and there are no rows. */
  typeToSearch?: string
  searching?: string
  searchFailed?: string
  retry?: string
  /** Announced when rows for a query arrive. */
  results?: (count: number) => string
}

export const serverSearchLabels = {
  typeToSearch: 'Type to search',
  searching: 'Searching…',
  searchFailed: 'Could not search.',
  retry: 'Retry',
  results: (count: number) => (count === 1 ? '1 result' : `${count} results`),
}

/**
 * The search text of a list, and for a server list when to ask and what the rows are worth. The caller empties the text with
 * `clear` when its popup opens and calls `close` when it closes; `blocked` means the status row takes the place of the rows.
 * Given `options`, a server list shows `rows`: the last ones that answered the text, so a late answer to an older query changes nothing.
 */
export function useServerSearch<T>({ onQueryChange, resultsFor, error }: ServerSearchOptions, options?: T[]) {
  const [search, setSearch] = useState('')
  const [asked, setAsked] = useState('')
  const [slow, setSlow] = useState(false)
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef(onQueryChange)
  useEffect(() => {
    latest.current = onQueryChange
  })
  useEffect(() => () => clearTimeout(pause.current), [])

  const remote = Boolean(onQueryChange)
  const query = search.trim()
  const given = resultsFor ?? ''
  const last = useRef<{ query: string; rows: T[] }>(undefined)
  if (remote && options && given === query) last.current = { query, rows: options }
  const held = last.current?.query === query ? last.current.rows : undefined
  const answered = held ? query : given
  const stale = remote && answered !== query
  const failed = remote && Boolean(error) && asked === query
  const waiting = stale && !error && asked === query

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setSlow(true), wait)
    return () => {
      clearTimeout(timer)
      setSlow(false)
    }
  }, [waiting, query])

  function ask(next: string) {
    setAsked(next)
    latest.current?.(next)
  }

  function type(next: string) {
    setSearch(next)
    if (!remote) return
    clearTimeout(pause.current)
    const text = next.trim()
    if (text) {
      pause.current = setTimeout(() => {
        if (text !== asked) ask(text)
      }, wait)
    } else if (query || asked) ask('')
  }

  function close() {
    clearTimeout(pause.current)
    if (!remote) return
    if (query || asked) ask('')
    setSearch('')
  }

  const searching = waiting && slow
  return {
    search,
    type,
    clear: () => setSearch(''),
    close,
    rows: held ?? options ?? [],
    remote,
    query,
    answered,
    stale,
    failed,
    searching,
    // `error` with stale rows is the last search's failure, which stays on screen until the product starts again.
    blocked: searching || failed || (stale && Boolean(error)),
  }
}

interface SearchStatusProps {
  server: ReturnType<typeof useServerSearch<unknown>>
  words: Required<ServerSearchLabels>
  emptyText: string
  /** The options in the list, a "Use" or "Add" row not counted. */
  count: number
  onRetry?: () => void
}

/** The words above a cmdk list, in one `role="status"` that stays mounted so that they are announced. */
export function SearchStatus({ server, words, emptyText, count, onRetry }: SearchStatusProps) {
  const { remote, query, answered, stale, failed, searching, blocked } = server
  const muted = cn('px-2 py-3 text-center text-small text-fg-muted', stale && 'forced-colors:text-[GrayText]')

  let content = null
  if (failed) {
    content = (
      <div className="flex items-center gap-2.5 px-2 py-2 text-small text-fg-muted">
        <span className={cn('min-w-0 flex-1', stale && 'forced-colors:text-[GrayText]')}>{words.searchFailed}</span>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            // cmdk takes Enter for the highlighted row and cancels the button's click.
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.stopPropagation()
            }}
            onClick={(event) => {
              // Retry unmounts; the search takes focus so typing goes on.
              event.currentTarget.closest('[cmdk-root]')?.querySelector<HTMLElement>('[cmdk-input]')?.focus()
              onRetry()
            }}
          >
            {words.retry}
          </Button>
        )}
      </div>
    )
  } else if (searching) {
    content = (
      <div className="flex items-center justify-center gap-2 px-2 py-3 text-small text-fg-muted">
        <Spinner delay={0} />
        {words.searching}
      </div>
    )
  } else if (blocked) content = <div className={muted}>{words.searchFailed}</div>
  // Keyed by the query, so that the same words for a new answer are a new node and are announced again.
  else if (count === 0) content = <div key={answered} className={muted}>{remote && !answered ? words.typeToSearch : emptyText}</div>
  else if (remote && query && !stale) content = <span key={answered} className="sr-only">{words.results(count)}</span>

  return <div role="status">{content}</div>
}
