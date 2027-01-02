import { Check, TriangleAlert } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels, useLocale } from '../../lib/language.js'
import { Skeleton } from '../skeleton/skeleton.js'

export interface MeterLabels {
  /** The reason shown for an unknown value when `reason` is left out. */
  unknown?: string
}

export type MeterProps = Omit<ComponentProps<'div'>, 'children' | 'aria-label' | 'aria-labelledby'> &
  ({ label: NonNullable<ReactNode>; 'aria-labelledby'?: never } | { label?: never; 'aria-labelledby': string }) & {
    /** From 0 to `max`; it may pass `max`. `null` or omitted: unknown. */
    value?: number | null
    /** The known whole; 0 means there is nothing to measure against. */
    max?: number
    /** The amount behind the percentage, such as "33 of 64". */
    detail?: string
    /** Good or bad news, in words. */
    verdict?: { tone: 'good' | 'bad'; text: string }
    /** Why the value cannot be compared: it is unknown, or, with a value, not reliable. No bar is drawn. */
    reason?: string
    loading?: boolean
    /** Formats the percentage. */
    locale?: string
    labels?: MeterLabels
  }

const defaultLabels = { unknown: 'No data' }

function percentText(value: number, max: number, locale?: string) {
  const rounded = Math.round((Math.max(0, value) / max) * 100)
  const [sign, shown] =
    value > 0 && rounded === 0 ? ['<', 1] : value < max && rounded === 100 ? ['>', 99] : value > max && rounded === 100 ? ['>', 100] : ['', rounded]
  return sign + new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(shown / 100)
}

const tones = { good: { Icon: Check, className: 'text-success-soft-fg' }, bad: { Icon: TriangleAlert, className: 'text-danger-soft-fg' } }

/**
 * A share of a known whole (slots booked, storage used, orders on time), as a number first and a bar second.
 *
 * Rules:
 * - A measurement that stays and may go down. Work that is running and ends is a Progress.
 * - The value is the percentage of `max`, on a scale from 0; `detail` is the amount behind it ("33 of 64"). A figure with no known maximum, or one that must be large, is a DescriptionItem; there is one size.
 * - Good or bad news is `verdict`: an icon and words. The fill keeps the brand colour, and the component holds no thresholds.
 * - Unknown (`value={null}`) or nothing to measure against (`max={0}`): a dash, a dashed line and the `reason` ("Not enough data", "No slots today"). Never pass 0 for unknown.
 * - A value that is not reliable: pass it with a `reason` ("Only 2 orders"). The number stays, muted, with no bar and no verdict.
 * - Stack any number of meters under one Card title or heading, all on 0 to 100%. Use a BarChart only to ask which is largest.
 * - Below 200px the value moves under the label; only a word wider than the column breaks. Set `lang` so it breaks with a hyphen.
 * - Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 112px wide.
 * - The text says "<1%", ">99%" or ">100%" where rounding would say none or all; a fill, or a gap, that exists is at least 6px wide. Past `max` the bar stops at full and the text does not.
 * - The rail is faint, as in Progress and Slider; the text carries the value.
 * - One meter may leave `label` out where a title or column heading names it: point `aria-labelledby` at it. In a stack every meter has a label.
 * - While loading set `loading`, with one `role="status"` text per Card. One request fills a stack: on failure show one message with one Retry; where only some failed, those are unknown with the reason "Could not load".
 * - The fixed word is English; replace it with `labels`, and format the percentage with `locale`.
 * - In forced colors (Windows contrast themes) the rail is outlined with a `CanvasText` fill, unknown is a dashed line and a verdict keeps its icon and words.
 * - Accessibility: With a bar the whole piece is one `role="meter"` named by its label (or `aria-labelledby`), whose spoken value is the percentage, amount and verdict; `aria-valuenow` is held between 0 and `max`, so put no link or button inside. Without a bar, and while loading, it is plain text and the dash is hidden. No focus, and changes are not announced.
 */
export function Meter({
  label,
  value,
  max = 100,
  detail,
  verdict,
  reason,
  loading,
  locale,
  labels,
  'aria-labelledby': labelledBy,
  className,
  ...props
}: MeterProps) {
  labels = useLabels('Meter', labels)
  locale = useLocale(locale)
  const id = useId()
  const known = !loading && value != null && Number.isFinite(value) && max > 0
  const text = known ? percentText(value, max, locale) : undefined
  const measured = known && !reason
  const why = loading ? undefined : measured ? undefined : (reason ?? labels?.unknown ?? defaultLabels.unknown)
  const amount = why === undefined && !loading ? detail : undefined
  const news = measured && verdict ? { ...tones[verdict.tone], text: verdict.text } : undefined

  // Below 200px, and always when the title names it, the value takes its own line with the amount and the rest goes under the bar.
  const below = label ? '@max-[200px]:order-2 @max-[200px]:basis-full' : 'order-2 basis-full'

  return (
    <div
      data-slot="meter"
      className={cn('@container w-full min-w-0 [contain-intrinsic-inline-size:7rem]', className)}
      {...props}
      {...(measured && {
        role: 'meter',
        'aria-labelledby': label ? id : labelledBy,
        'aria-valuemin': 0,
        'aria-valuemax': max,
        'aria-valuenow': Math.min(max, Math.max(0, value)),
        'aria-valuetext': [text, amount, news?.text].filter(Boolean).join(', '),
      })}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        {label && (
          <span id={id} className="min-w-0 flex-1 text-small wrap-break-word hyphens-auto text-fg @max-[200px]:basis-full">
            {label}
          </span>
        )}
        {loading ? (
          <span className="flex h-[21px] items-center self-center">
            <Skeleton className="w-8" />
          </span>
        ) : (
          <bdi aria-hidden={known ? undefined : true} className={cn('shrink-0 text-body font-semibold whitespace-nowrap tabular-nums', measured ? 'text-fg' : 'text-fg-muted')}>
            {known ? text : '–'}
          </bdi>
        )}
        <div className={label ? 'order-2 flex min-w-0 basis-full flex-wrap items-baseline gap-x-1 @max-[200px]:contents' : 'contents'}>
          {amount && (
            // The dot hangs outside the bdi, so it stays on the verdict's side in right-to-left and never starts a wrapped line.
            <span className={cn('min-w-0 text-caption wrap-break-word text-fg-muted', news && label && "@min-[200px]:after:ms-1 @min-[200px]:after:content-['·']")}>
              <bdi>{amount}</bdi>
            </span>
          )}
          {why && <span className={cn('min-w-0 text-caption wrap-break-word text-fg-muted', below)}>{why}</span>}
          {news && (
            <span
              data-slot="meter-verdict"
              className={cn('flex min-w-0 items-center gap-1 text-caption', news.className, below)}
            >
              <news.Icon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 self-baseline wrap-break-word">{news.text}</span>
            </span>
          )}
        </div>
        {loading ? (
          <Skeleton className="order-1 h-1.5 basis-full rounded-full" />
        ) : measured ? (
          <div data-slot="meter-rail" className="order-1 h-1.5 basis-full overflow-hidden rounded-full bg-surface-3">
            <div
              data-slot="meter-fill"
              className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
              style={{ width: value <= 0 ? 0 : value >= max ? '100%' : `clamp(6px, ${(value / max) * 100}%, calc(100% - 6px))` }}
            />
          </div>
        ) : (
          <div data-slot="meter-line" className="order-1 flex h-1.5 basis-full items-center">
            <span className="w-full border-t border-dashed border-border-strong" />
          </div>
        )}
      </div>
    </div>
  )
}
