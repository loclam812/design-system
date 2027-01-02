import { ArrowRightLeft, CircleDot, Cog, StickyNote } from 'lucide-react'
import { type ComponentProps, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { dayLabel, timeOfDay } from '../../lib/time-labels.js'
import { Button } from '../button/button.js'
import { EmptyState } from '../empty-state/empty-state.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels, useLocale } from '../../lib/language.js'

export interface TimelineEvent {
  id: string
  at: Date
  /** Picks the marker: a change, a status set, a note, or something the system did. */
  kind: 'change' | 'status' | 'note' | 'system'
  /** One sentence; a person who did it goes first in `<strong>`. */
  title: ReactNode
  /** For a change: the value before and after. */
  change?: { from: ReactNode; to: ReactNode }
  /** For a status: the Badge it set. */
  badge?: ReactNode
  /** For a note: its text, clamped to three lines. */
  note?: ReactNode
}

export interface TimelineLabels {
  loading?: string
  error?: string
  retry?: string
  emptyTitle?: string
  emptyDescription?: string
  showOlder?: string
  olderError?: string
  showMore?: string
  showLess?: string
}

export interface TimelineProps extends Omit<ComponentProps<'div'>, 'children'> {
  events: TimelineEvent[]
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  /** Loads the next page of older events; the button shows while it is set. */
  onShowOlder?: () => void
  showingOlder?: boolean
  olderError?: boolean
  /** BCP 47 tag for day headings and times. Defaults to the runtime locale. */
  locale?: string
  /** The moment "Today" is measured from. Defaults to the current time. */
  now?: Date
  labels?: TimelineLabels
}

const markers = { change: ArrowRightLeft, status: CircleDot, note: StickyNote, system: Cog }

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`

function Note({ children, labels }: { children: ReactNode; labels?: TimelineLabels }) {
  const ref = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [open, setOpen] = useState(false)
  const noteId = useId()
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || open) return
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [children, open])
  return (
    <div data-slot="timeline-note-block" className="mt-1.5 grid justify-items-start gap-1 rounded-md bg-surface-2 px-3 py-2">
      <div ref={ref} id={noteId} data-slot="timeline-note" className={cn('text-small text-fg-muted', !open && 'line-clamp-3')}>{children}</div>
      {(overflows || open) && (
        <button type="button" aria-expanded={open} aria-controls={noteId} onClick={() => setOpen(!open)} className={cn('cursor-pointer rounded-sm text-small font-medium text-primary hover:underline', focusRing)}>
          {open ? (labels?.showLess ?? 'Show less') : (labels?.showMore ?? 'Show more')}
        </button>
      )}
    </div>
  )
}

/**
 * What happened to one record, who did it and when: newest first, grouped by day.
 * It lays out by its own width (an `@container`).
 *
 * Rules:
 * - Use it for the history of one record (an order, a customer, a ticket). For an audit log people sort and filter, use a Table. Conversations with replies are not a timeline.
 * - Newest first, always; the timeline sorts what it is given. Day headings say Today, Yesterday, then the date; each event shows its time of day.
 * - Each event is one sentence in `title`, with the person who did it first in `<strong>`; a system event names no person. Add `change` (from → to), `badge` (the status it set) or `note`, never more than one.
 * - Notes show three lines, then Show more.
 * - Pass about 20 events, then `onShowOlder` appends the next page; set `showingOlder` while it loads and `olderError` when it fails. Focus moves to the first older event once it loads, unless focus has left the timeline.
 * - Loading, error and empty are built in (`loading`, `error` with `onRetry`, no events); do not wrap it in another EmptyState.
 * - Words come in `labels` (loading, error, retry, emptyTitle, emptyDescription, showOlder, olderError, showMore, showLess).
 * - In forced colors (Windows contrast themes) the connectors are drawn in the text colour and a note block has an edge.
 * - In forced colors (Windows contrast themes) event icons take the text colour around them.
 * - Accessibility: An `ol` named by `aria-label` or `aria-labelledby`, of day groups, each with a nested `ol` of events; an event is an `article` with a `time` element (`dateTime`), and its marker is hidden from assistive tech; a long note's Show more is a button with `aria-expanded` and `aria-controls`; Show older is `loading` while it fetches and, when it brings events, focus moves to the first new one so it survives the button leaving, unless focus has left the timeline; loading, error and a failed older page are `role="status"`, and the error has a Retry button.
 */
export function Timeline({ events, loading, error, onRetry, onShowOlder, showingOlder, olderError, locale, now = new Date(), labels, className, 'aria-label': label, 'aria-labelledby': labelledBy, ref, ...props }: TimelineProps) {
  labels = useLabels('Timeline', labels)
  locale = useLocale(locale)
  const time = timeOfDay(locale)
  const rootRef = useRef<HTMLDivElement>(null)
  const setRoot = useMergedRef(rootRef, ref)
  const loadedBefore = useRef<Set<string> | null>(null)
  const wasLoadingOlder = useRef(false)
  const sorted = [...events].sort((a, b) => b.at.getTime() - a.at.getTime())

  // The Show older button may leave once the last page loads, so focus moves to the first event it brought in.
  useEffect(() => {
    const seen = loadedBefore.current
    const firstOlder = seen ? sorted.findLastIndex((event) => seen.has(event.id)) + 1 : 0
    const index = seen ? sorted.findIndex((event, position) => position >= firstOlder && !seen.has(event.id)) : -1
    const loadEnded = wasLoadingOlder.current && !showingOlder
    wasLoadingOlder.current = !!showingOlder
    if (index === -1) {
      if (loadEnded) loadedBefore.current = null
      return
    }
    loadedBefore.current = null
    const active = document.activeElement
    const root = rootRef.current
    // A focus trap moves focus to an ancestor when the button leaves; that is not the person moving on.
    if (active && !active.contains(root) && !root?.contains(active)) return
    const target = rootRef.current?.querySelectorAll<HTMLElement>('[data-slot=timeline-event]')[index]
    target?.setAttribute('tabindex', '-1')
    target?.focus()
  })

  function showOlder() {
    loadedBefore.current = new Set(events.map((event) => event.id))
    onShowOlder?.()
  }

  if (loading) {
    return (
      <div data-slot="timeline" className={cn('grid gap-4', className)} {...props}>
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading activity'}</span>
        {[0, 1, 2].map((row) => <div key={row} className="grid gap-1.5"><Skeleton className="w-2/3" /><Skeleton className="w-1/3" /></div>)}
      </div>
    )
  }

  if (error) {
    return (
      <div data-slot="timeline" role="status" className={cn('flex flex-wrap items-center gap-3 text-small text-fg-muted', className)} {...props}>
        {labels?.error ?? 'Could not load the activity.'}
        {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{labels?.retry ?? 'Retry'}</Button>}
      </div>
    )
  }

  if (events.length === 0) {
    return <EmptyState data-slot="timeline" className={className} {...props} title={labels?.emptyTitle ?? 'No activity yet'} description={labels?.emptyDescription ?? 'Changes, notes and status updates appear here.'} />
  }

  const groups = sorted.reduce<{ key: string; label: string; items: TimelineEvent[] }[]>((all, event) => {
    const key = dayKey(event.at)
    const last = all.at(-1)
    if (last?.key === key) last.items.push(event)
    else all.push({ key, label: dayLabel(event.at, now, locale), items: [event] })
    return all
  }, [])

  return (
    <div ref={setRoot} data-slot="timeline" className={cn('@container grid w-full gap-4', className)} {...props}>
      <ol aria-label={label} aria-labelledby={labelledBy} className="grid list-none gap-4 p-0">
        {groups.map((group) => (
          <li key={group.key} className="grid gap-2">
            <p data-slot="timeline-day" className="text-caption font-medium text-fg-muted">{group.label}</p>
            <ol className="grid list-none p-0">
              {group.items.map((event, index) => {
                const Marker = markers[event.kind]
                const last = index === group.items.length - 1
                return (
                  <li key={event.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3">
                    <span aria-hidden="true" className="relative flex justify-center">
                      <span className={cn('relative z-1 mt-0.5 grid size-5 place-items-center rounded-full border border-border bg-surface text-fg-muted [&_svg]:size-3', event.kind === 'system' && 'border-dashed')}>
                        <Marker />
                      </span>
                      {!last && <span data-slot="timeline-connector" className="absolute inset-y-0 top-6 w-px bg-border" />}
                    </span>
                    <article data-slot="timeline-event" className={cn('flex min-w-0 justify-between gap-x-4 gap-y-0.5 text-body @max-[480px]:flex-col', focusRing, !last && 'pb-4')}>
                      <div className="min-w-0">
                        <p className="[&_strong]:font-semibold">{event.title}</p>
                        {event.change && (
                          <p data-slot="timeline-change" className="mt-0.5 text-small text-fg-muted">
                            <span>{event.change.from}</span> → <span className="text-fg">{event.change.to}</span>
                          </p>
                        )}
                        {event.badge && <div className="mt-1">{event.badge}</div>}
                        {event.note && <Note labels={labels}>{event.note}</Note>}
                      </div>
                      <time dateTime={event.at.toISOString()} className="shrink-0 text-small tabular-nums text-fg-muted">{time.format(event.at)}</time>
                    </article>
                  </li>
                )
              })}
            </ol>
          </li>
        ))}
      </ol>
      {onShowOlder && (
        <div className="flex flex-wrap items-center gap-3 justify-self-start text-small text-fg-muted">
          {olderError && <span role="status">{labels?.olderError ?? 'Could not load older activity.'}</span>}
          <Button variant="outline" size="sm" loading={showingOlder} onClick={showOlder}>
            {olderError ? (labels?.retry ?? 'Retry') : (labels?.showOlder ?? 'Show older')}
          </Button>
        </div>
      )}
    </div>
  )
}
