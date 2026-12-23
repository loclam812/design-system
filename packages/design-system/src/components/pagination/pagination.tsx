import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ComponentProps, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn.js'
import { Button } from '../button/button.js'

export type PaginationSlot = number | '…'

export function paginationSlots(page: number, total: number): PaginationSlot[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, '…', total]
  if (page >= total - 3) return [1, '…', ...Array.from({ length: 5 }, (_, i) => total - 4 + i)]
  return [1, '…', page - 1, page, page + 1, '…', total]
}

export interface PaginationLabels {
  navigation?: string
  previousPage?: string
  nextPage?: string
  page?: (page: number) => string
  count?: (page: number, pageCount: number) => string
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'onChange'> {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Show "Page 2 of 12" after the controls. */
  showCount?: boolean
  labels?: PaginationLabels
}

/**
 * Rules:
 * - Always 7 slots, so Next never moves under the cursor while you click through.
 * - The last page shows the total; "10 11 12" would only take space.
 * - "…" always hides 2 or more pages; a single hidden page is shown as its number.
 * - Expects 1 <= page <= pageCount.
 * - In right-to-left (inside DirectionProvider) the previous and next chevrons mirror.
 * - Words come in `labels` (navigation, previousPage, nextPage, page, count).
 * - Focus stays on the clicked control after re-render; if that control becomes disabled or goes away, focus moves to the current page. A page that arrives after focus moved to another control leaves it there.
 * - In forced colors (Windows contrast themes) the current page is filled.
 * - Accessibility: a `nav` named "Pagination" (`labels.navigation`) of buttons named "Previous page", "Next page" and "Page n", each a Tab stop; the current page is `aria-current="page"`; an unavailable Previous or Next is `disabled`; the "…" gaps are hidden; focus stays on the clicked control after a page change, or moves to the current page when that control becomes disabled; the page count (`showCount`) is a polite live region, so a page change is announced.
 */
export function Pagination({ ref, page, pageCount, onPageChange, showCount = false, labels, className, ...props }: PaginationProps) {
  const navRef = useRef<HTMLElement>(null)
  const pending = useRef<number | null>(null)

  useLayoutEffect(() => {
    const wanted = pending.current
    pending.current = null
    if (wanted !== page) return
    const active = document.activeElement as HTMLButtonElement | null
    const nav = navRef.current
    // The page can arrive late, after people have moved on: only rescue focus that was lost.
    const lost = !active || active === document.body || (nav?.contains(active) && active.disabled)
    if (nav && lost) {
      nav.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
    }
  }, [page])

  const go = (next: number) => {
    if (next === page) return
    pending.current = next
    onPageChange(next)
  }

  const setNav = (node: HTMLElement | null) => {
    navRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  return (
    <nav
      ref={setNav}
      data-slot="pagination"
      aria-label={labels?.navigation ?? 'Pagination'}
      className={cn('flex flex-wrap items-center gap-1', className)}
      {...props}
    >
      <Button variant="ghost" size="sm" iconOnly aria-label={labels?.previousPage ?? 'Previous page'} disabled={page <= 1} onClick={() => go(page - 1)}>
        <ChevronLeft className="rtl:rotate-180" />
      </Button>
      {paginationSlots(page, pageCount).map((slot, i) =>
        slot === '…' ? (
          <span key={`gap-${i}`} aria-hidden="true" className="min-w-control-sm text-center text-fg-muted">…</span>
        ) : (
          <Button
            key={slot}
            variant="ghost"
            size="sm"
            aria-label={labels?.page?.(slot) ?? `Page ${slot}`}
            aria-current={slot === page ? 'page' : undefined}
            className={cn('min-w-control-sm px-2 tabular-nums', slot === page && 'bg-primary-soft text-primary-soft-fg not-disabled:hover:bg-primary-soft')}
            onClick={() => go(slot)}
          >
            {slot}
          </Button>
        ),
      )}
      <Button variant="ghost" size="sm" iconOnly aria-label={labels?.nextPage ?? 'Next page'} disabled={page >= pageCount} onClick={() => go(page + 1)}>
        <ChevronRight className="rtl:rotate-180" />
      </Button>
      {showCount && <span aria-live="polite" className="ms-2 text-small tabular-nums text-fg-muted">{labels?.count?.(page, pageCount) ?? `Page ${page} of ${pageCount}`}</span>}
    </nav>
  )
}
