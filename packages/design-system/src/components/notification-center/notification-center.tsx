import { Bell } from 'lucide-react'
import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'
import { dayLabel, timeOfDay } from '../../lib/time-labels.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { EmptyState } from '../empty-state/empty-state.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { Skeleton } from '../skeleton/skeleton.js'

export interface NotificationItem {
  id: string
  at: Date
  /** One sentence; a person who did it goes first in `<strong>`. */
  title: ReactNode
  /** The record it is about. */
  href: string
  unread?: boolean
}

export interface NotificationCenterLabels {
  /** The bell's name with the unread count; receives the panel `label`. */
  bell?: (label: string, unread: number) => string
  unread?: string
  markAllRead?: string
  loading?: string
  error?: string
  retry?: string
  emptyTitle?: string
  emptyDescription?: string
  showOlder?: string
}

export interface NotificationCenterProps {
  notifications: NotificationItem[]
  /** Called when people open an item: mark it read, and navigate (call `event.preventDefault()` for a client-side router). */
  onOpen?: (item: NotificationItem, event: MouseEvent<HTMLAnchorElement>) => void
  onMarkAllRead?: () => void
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  /** Loads the next page of older notifications; the button shows while it is set. */
  onShowOlder?: () => void
  showingOlder?: boolean
  /** The exact number of unread notifications on the server; the bell shows it. Defaults to counting the unread items passed in. */
  unreadCount?: number
  /** BCP 47 tag for day headings and times. Defaults to the runtime locale. */
  locale?: string
  /** The moment "Today" is measured from. Defaults to the current time. */
  now?: Date
  /** Defaults to "Notifications". */
  label?: string
  labels?: NotificationCenterLabels
}

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`

/**
 * A bell in the app bar with the unread count, opening a panel of notifications that link to their records.
 *
 * Rules:
 * - Put it in AppBar `actions`, before the user menu. One per app.
 * - The counter shows up to 9, then "9+"; the bell's name carries the exact number ("Notifications, 12 unread"). Only a page of notifications is loaded, so pass `unreadCount` with the server's exact total; without it the bell counts the unread items passed in.
 * - Opening the panel marks nothing; opening an item marks it read (in `onOpen`); Mark all as read clears the rest.
 * - Each item is one sentence with the person first in `<strong>`, and links to its record. No menu per item.
 * - Newest first under day headings, with times like Timeline. Pass about 20, then `onShowOlder`.
 * - Loading, error and "You're all caught up" are built in. New notifications update the counter; this piece shows no toast.
 * - Words come in `labels` (bell, unread, markAllRead, loading, error, retry, emptyTitle, emptyDescription, showOlder).
 * - In forced colors (Windows contrast themes) the unread dot is drawn in the text colour.
 * - In forced colors (Windows contrast themes) the bell count has an edge in place of its fill.
 * - Accessibility: The bell is a button named "Notifications, N unread" with the exact count (the badge is hidden); the panel is a `dialog` labelled by its heading. Focus moves to the first notification on open and back to the bell on Esc; unread items start with hidden "Unread:" text; loading and error are `status` text.
 */
export function NotificationCenter({
  notifications,
  onOpen,
  onMarkAllRead,
  loading,
  error,
  onRetry,
  onShowOlder,
  showingOlder,
  unreadCount: unreadTotal,
  locale,
  now = new Date(),
  label,
  labels,
}: NotificationCenterProps) {
  labels = useLabels('NotificationCenter', labels)
  locale = useLocale(locale)
  const given = useWords('NotificationCenter')
  label ??= given?.label ?? 'Notifications'
  const [open, setOpen] = useState(false)
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const unreadCount = unreadTotal ?? notifications.filter((item) => item.unread).length
  const time = timeOfDay(locale)
  const sorted = [...notifications].sort((a, b) => b.at.getTime() - a.at.getTime())
  const groups = sorted.reduce<{ key: string; label: string; items: NotificationItem[] }[]>((all, item) => {
    const key = dayKey(item.at)
    const last = all.at(-1)
    if (last?.key === key) last.items.push(item)
    else all.push({ key, label: dayLabel(item.at, now, locale), items: [item] })
    return all
  }, [])

  const loadedBefore = useRef<Set<string> | null>(null)

  // The Show older button may leave once the last page loads, so focus moves to the first item it brought in.
  useEffect(() => {
    const seen = loadedBefore.current
    const index = seen ? sorted.findIndex((item) => !seen.has(item.id)) : -1
    if (index === -1) return
    loadedBefore.current = null
    contentRef.current?.querySelectorAll<HTMLElement>('[data-slot=notification-item]')[index]?.focus()
  })

  const wasShowingOlder = useRef(false)
  useEffect(() => {
    if (wasShowingOlder.current && !showingOlder) loadedBefore.current = null
    wasShowingOlder.current = !!showingOlder
  }, [showingOlder])

  function showOlder() {
    loadedBefore.current = new Set(notifications.map((item) => item.id))
    onShowOlder?.()
  }

  let body: ReactNode
  if (loading) {
    body = (
      <div className="grid gap-3 p-2">
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading notifications'}</span>
        {[0, 1, 2].map((row) => <div key={row} className="grid gap-1.5"><Skeleton className="w-4/5" /><Skeleton className="w-1/4" /></div>)}
      </div>
    )
  } else if (error) {
    body = (
      <div role="status" className="flex flex-wrap items-center gap-3 p-2 text-small text-fg-muted">
        {labels?.error ?? 'Could not load notifications.'}
        {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{labels?.retry ?? 'Retry'}</Button>}
      </div>
    )
  } else if (notifications.length === 0) {
    body = <EmptyState className="border-0" title={labels?.emptyTitle ?? "You're all caught up"} description={labels?.emptyDescription ?? 'New mentions and updates appear here.'} />
  } else {
    body = (
      <>
        <ol aria-labelledby={headingId} className="grid list-none gap-2 p-0">
          {groups.map((group) => (
            <li key={group.key} className="grid gap-0.5">
              <p data-slot="notification-day" className="px-2 pt-1 text-caption font-medium text-fg-muted">{group.label}</p>
              <ul className="grid list-none p-0">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      data-slot="notification-item"
                      onClick={(event) => {
                        onOpen?.(item, event)
                        setOpen(false)
                      }}
                      className={cn('grid grid-cols-[0.5rem_minmax(0,1fr)] gap-x-2 rounded-sm px-2 py-1.5 text-fg no-underline hover:bg-surface-2', focusRingInset)}
                    >
                      <span aria-hidden="true" data-slot="notification-dot" data-unread={item.unread || undefined} className={cn('mt-2 size-2 rounded-full', item.unread && 'bg-primary')} />
                      <span className="grid gap-0.5">
                        <span className={cn('text-body [&_strong]:font-semibold', item.unread && 'font-medium')}>
                          {item.unread && <span className="sr-only">{labels?.unread ?? 'Unread: '}</span>}
                          {item.title}
                        </span>
                        <time dateTime={item.at.toISOString()} className="text-small tabular-nums text-fg-muted">{time.format(item.at)}</time>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        {onShowOlder && <Button variant="outline" size="sm" className="mx-2 my-1 justify-self-start" loading={showingOlder} onClick={showOlder}>{labels?.showOlder ?? 'Show older'}</Button>}
      </>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" iconOnly aria-label={unreadCount > 0 ? (labels?.bell ?? ((name, count) => `${name}, ${count} unread`))(label, unreadCount) : label} className="relative">
          <Bell />
          {unreadCount > 0 && (
            <span aria-hidden="true" data-slot="notification-count" className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-micro font-semibold leading-none text-danger-fg">
              {unreadCount > 9 ? <bdi dir="ltr">9+</bdi> : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        align="end"
        collisionPadding={8}
        aria-labelledby={headingId}
        className="grid w-95 p-0"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          const target = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>('[data-slot=notification-item]') ?? headingRef.current
          target?.focus()
        }}
      >
        <header className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <h2 ref={headingRef} id={headingId} tabIndex={-1} className="text-body font-semibold outline-none">{label}</h2>
          {unreadCount > 0 && onMarkAllRead && (
            <Button
              variant="link"
              className="text-small"
              onClick={() => {
                headingRef.current?.focus()
                onMarkAllRead()
              }}
            >
              {labels?.markAllRead ?? 'Mark all as read'}
            </Button>
          )}
        </header>
        <div className="grid max-h-120 overflow-y-auto p-1">{body}</div>
      </PopoverContent>
    </Popover>
  )
}
