import { ArrowDown, ArrowUp } from 'lucide-react'
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels } from '../../lib/language.js'

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-2 @max-[480px]:grid-cols-1',
  3: 'grid-cols-3 @max-[760px]:grid-cols-2 @max-[480px]:grid-cols-1',
  4: 'grid-cols-4 @max-[760px]:grid-cols-2 @max-[480px]:grid-cols-1',
} as const

const stackedColumnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-2 @max-[290px]:grid-cols-1',
  3: 'grid-cols-3 @max-[480px]:grid-cols-2 @max-[290px]:grid-cols-1',
  4: 'grid-cols-4 @max-[686px]:grid-cols-2 @max-[290px]:grid-cols-1',
} as const

type Layout = 'inline' | 'stacked'

const LayoutContext = createContext<Layout>('inline')

export interface DescriptionListProps extends ComponentProps<'dl'> {
  columns?: keyof typeof columnClasses
  layout?: Layout
}

/**
 * The list measures its own wrapper (an `@container`), so it collapses by its own width, inside a narrow card too:
 * inline lists: 3 and 4 columns become 2 below 760px, and any count becomes 1 below 480px. Stacked key figures sit in a Card on the page, so their points match the page's: 4 become 2 below 686px (a 768px page), 3 become 2 below 480px, and any count becomes 1 below 290px (a 360px page). `className` styles the wrapper.
 *
 * Rules:
 * - Label and value pairs for a detail page, such as a customer's email, plan and phone, or an order's date, total and status.
 * - Pick 1 to 4 columns by how many pairs fit; the list collapses itself on narrow widths (inline: below 760px and 480px; stacked: below 686px, 480px and 290px).
 * - A phone number or code goes in a `<bdi>`, so right-to-left keeps its order.
 * - Keep labels short nouns; the value is the data, not a sentence. Long values such as emails wrap.
 * - `layout="inline"` (default) puts the label left and the value right. `layout="stacked"` puts a small label above a large value, for key figures such as totals or readings; add `unit`, which follows the value in small text, joined to it so the two stay on one line wherever the figure fits.
 * - Key figures on a dashboard are stacked items in one Card, 2 to 6 of them; `columns={4}` when wide.
 * - `change` holds the amount and the period only ("3 from last week", never "3 more"); `trend` draws the arrow and is read as "up" or "down". `tone` says whether the change is good or bad: it picks the colour, never the direction, and is read as "better" or "worse". Leave `tone` out when the change is neither.
 * - Words come in `labels` on DescriptionItem (up, down, better, worse), each holding its own punctuation and spacing.
 * - `action` is one link to the list behind the figure, such as `<Link href="/queue">Open the queue</Link>`.
 * - `chart` holds a Sparkline under the value: the figure's shape over time, never a second number.
 * - In forced colors (Windows contrast themes) `tone` has no colour, so "better" or "worse" is shown after the change, which makes the line longer.
 * - Accessibility: A native `dl` with a `dt` and a `dd` per item, grouped in `div`s, so a screen reader reads each term with its definition; the trend arrow is hidden and replaced by the words "up" or "down", and `tone` adds "better" or "worse" (all from `labels`), so colour never carries the change alone; it takes no focus of its own, and an `action` link is the caller's.
 */
export function DescriptionList({ columns = 1, layout = 'inline', className, ...props }: DescriptionListProps) {
  return (
    <div data-slot="description-list-container" className={cn('@container', className)}>
      <LayoutContext value={layout}>
        <dl
          data-slot="description-list"
          data-layout={layout}
          className={cn('grid', layout === 'stacked' ? 'gap-4' : 'gap-x-8 gap-y-2', (layout === 'stacked' ? stackedColumnClasses : columnClasses)[columns])}
          {...props}
        />
      </LayoutContext>
    </div>
  )
}

const toneClasses = { good: 'text-success-soft-fg', bad: 'text-danger-soft-fg', neutral: 'text-fg-muted' } as const

export interface DescriptionItemLabels {
  /** Read before the change when `trend` is "up"; holds its trailing space. */
  up?: string
  /** Read before the change when `trend` is "down"; holds its trailing space. */
  down?: string
  /** Read after the change when `tone` is "good"; holds its leading comma. */
  better?: string
  /** Read after the change when `tone` is "bad"; holds its leading comma. */
  worse?: string
}

export interface DescriptionItemProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode
  unit?: ReactNode
  /** The amount and period of the change, for example "3 from last week"; `trend` gives the direction. */
  change?: ReactNode
  /** The direction of `change`: draws the arrow and is read as "up" or "down". */
  trend?: 'up' | 'down'
  /** Whether `change` is good or bad news; it alone picks the colour. */
  tone?: keyof typeof toneClasses
  /** A Sparkline under the value and its change: the shape of the figure over time. */
  chart?: ReactNode
  /** One link to the list behind the figure. */
  action?: ReactNode
  labels?: DescriptionItemLabels
  children?: ReactNode
}

export function DescriptionItem({ label, unit, change, trend, tone = 'neutral', chart, action, labels, children, className, ...props }: DescriptionItemProps) {
  labels = useLabels('DescriptionItem', labels)
  const Arrow = trend === 'up' ? ArrowUp : ArrowDown
  const stacked = useContext(LayoutContext) === 'stacked'
  return (
    <div data-slot="description-item" className={cn('flex min-w-0 gap-x-4', stacked ? 'flex-col' : 'justify-between text-body', className)} {...props}>
      <dt className={cn('shrink-0 text-fg-muted', stacked && 'text-caption')}>{label}</dt>
      <dd className={cn('min-w-0 wrap-anywhere', stacked ? 'font-display text-h2 tabular-nums' : 'text-end font-medium')}>
        {children}
        {unit && <span className="whitespace-nowrap text-small font-normal text-fg-muted">{'\u00a0'}{unit}</span>}
        {change != null && change !== '' && (
          <span data-slot="description-change" className={cn('flex items-center gap-1 text-small font-normal', !stacked && 'justify-end', toneClasses[tone])}>
            {trend && <><Arrow aria-hidden="true" className="size-3.5 shrink-0" /><span className="sr-only">{trend === 'up' ? (labels?.up ?? 'up ') : (labels?.down ?? 'down ')}</span></>}
            <span>
              {change}
              {tone !== 'neutral' && <span data-slot="description-tone" className="sr-only">{tone === 'good' ? (labels?.better ?? ', better') : (labels?.worse ?? ', worse')}</span>}
            </span>
          </span>
        )}
        {chart && <span data-slot="description-chart" className="mt-2 block">{chart}</span>}
        {action && <span data-slot="description-action" className="mt-1 block text-small font-normal">{action}</span>}
      </dd>
    </div>
  )
}
