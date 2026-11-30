import { Card } from 'design-system'
import { ArrowRight } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router'

/** Screens lay out with container queries, so they render at desktop width (frame width / 0.28) and are scaled down to fill the frame. */
export function ExamplePreviewCard({ to, item, label = 'Open example' }: { to: string; item: { title: string; summary: string; Screen: ComponentType }; label?: string }) {
  const { Screen } = item
  return (
    <Link
      to={to}
      className="group grid rounded-lg outline-none transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transform-none"
    >
      <Card className="h-full grid-rows-[auto_1fr] gap-0 overflow-hidden p-0 transition-colors group-hover:border-primary/40">
        <div inert aria-hidden="true" className="@container relative h-48 overflow-hidden border-b border-border bg-bg">
          <div className="pointer-events-none absolute left-0 top-0 h-[calc(12rem/0.28)] w-[calc(100cqw/0.28)] origin-top-left scale-[0.28] [&>*]:h-full">
            <Screen />
          </div>
        </div>
        <div className="flex flex-col gap-1 p-4">
          <h3 className="font-display text-[15px] font-semibold">{item.title}</h3>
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
