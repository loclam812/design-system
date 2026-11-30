import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'

const columnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-2 @max-[480px]:grid-cols-1',
  3: 'grid-cols-3 @max-[760px]:grid-cols-2 @max-[480px]:grid-cols-1',
  4: 'grid-cols-4 @max-[760px]:grid-cols-2 @max-[480px]:grid-cols-1',
} as const

const stackedColumnClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-2 @max-[160px]:grid-cols-1',
  3: 'grid-cols-3 @max-[360px]:grid-cols-2 @max-[160px]:grid-cols-1',
  4: 'grid-cols-4 @max-[360px]:grid-cols-2 @max-[160px]:grid-cols-1',
} as const

type Layout = 'inline' | 'stacked'

const LayoutContext = createContext<Layout>('inline')

export interface DescriptionListProps extends ComponentProps<'dl'> {
  columns?: keyof typeof columnClasses
  layout?: Layout
}

/**
 * The list measures its own wrapper (an `@container`), so it collapses by its own width, inside a narrow card too:
 * inline lists: 3 and 4 columns become 2 below 760px, and any count becomes 1 below 480px. Stacked key figures are narrow, so they hold their columns longer: 3 and 4 become 2 below 360px, and any count becomes 1 below 160px. `className` styles the wrapper.
 *
 * Rules:
 * - Label and value pairs for a detail page, such as a patient's date of birth, doctor and phone.
 * - Pick 1 to 4 columns by how many pairs fit; the list collapses itself on narrow widths (inline: below 760px and 480px; stacked: below 360px and 160px).
 * - Keep labels short nouns; the value is the data, not a sentence. Long values such as emails wrap.
 * - `layout="inline"` (default) puts the label left and the value right. `layout="stacked"` puts a small label above a large value, for key figures such as vitals; add `unit`, which sits on its own line under the value so a long figure never splits from it.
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

export interface DescriptionItemProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode
  unit?: ReactNode
  children?: ReactNode
}

export function DescriptionItem({ label, unit, children, className, ...props }: DescriptionItemProps) {
  const stacked = useContext(LayoutContext) === 'stacked'
  return (
    <div data-slot="description-item" className={cn('flex min-w-0 gap-x-4', stacked ? 'flex-col' : 'justify-between text-body', className)} {...props}>
      <dt className={cn('shrink-0 text-fg-muted', stacked && 'text-caption')}>{label}</dt>
      <dd className={cn('min-w-0 wrap-anywhere', stacked ? 'font-display text-h2 tabular-nums' : 'text-right font-medium')}>
        {children}
        {unit && (stacked
          ? <span className="block text-small font-normal text-fg-muted">{unit}</span>
          : <> <span className="text-small font-normal text-fg-muted">{unit}</span></>)}
      </dd>
    </div>
  )
}
