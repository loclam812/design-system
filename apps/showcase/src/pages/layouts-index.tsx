import type { CSSProperties } from 'react'
import { ExamplePreviewCard } from '../examples/example-preview-card'
import { layouts } from '../layouts'
import { PageHeading } from './page-heading'

export function LayoutsIndexPage() {
  return (
    <div className="grid gap-10">
      <PageHeading title="Layouts">Page layouts by intent: dashboard, list, detail, split view, form, multi-step flow, settings, states and sign-in, built only from library pieces.</PageHeading>
      <ul className="grid list-none gap-5 p-0 sm:grid-cols-2">
        {layouts.map((layout, index) => (
          <li key={layout.slug} className="scroll-reveal grid" style={{ '--i': index % 2 } as CSSProperties}>
            <ExamplePreviewCard to={`/layouts/${layout.slug}`} item={layout} label="Open layout" headingLevel={2} />
          </li>
        ))}
      </ul>
    </div>
  )
}
