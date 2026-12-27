import { Card, EmbeddedScreen, focusRing } from 'baseplate-ui'
import { ArrowRight } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router'
import { InPreview } from './_shared/preview-context'

/** Screens lay out with container queries, so they render at desktop width (frame width / 0.28) and are scaled down to fill the frame. */
export function ExamplePreviewCard({ to, item, label = 'Open example', headingLevel = 3 }: { to: string; item: { title: string; summary: string; Screen: ComponentType }; label?: string; headingLevel?: 2 | 3 }) {
  const { Screen } = item
  const Heading = `h${headingLevel}` as const
  return (
    <Link
      to={to}
      className={`group grid rounded-lg transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none ${focusRing}`}
    >
      <Card className="h-full grid-rows-[auto_1fr] gap-0 overflow-hidden p-0 transition-colors group-hover:border-primary/40">
        <div inert aria-hidden="true" className="@container relative h-48 overflow-hidden border-b border-border bg-bg">
          <div className="pointer-events-none absolute left-0 top-0 h-[calc(12rem/0.28)] w-[calc(100cqw/0.28)] origin-top-left scale-[0.28] [&>*]:h-full">
            <InPreview value>
              <EmbeddedScreen>
                <Screen />
              </EmbeddedScreen>
            </InPreview>
          </div>
        </div>
        <div className="flex flex-col gap-1 p-4">
          <Heading className="font-display text-[15px] font-semibold">{item.title}</Heading>
          <p className="line-clamp-3 text-small text-fg-muted">{item.summary}</p>
          <span className="mt-auto inline-flex items-center gap-1 pt-2 text-small font-medium text-primary">
            {label}
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </Card>
    </Link>
  )
}
