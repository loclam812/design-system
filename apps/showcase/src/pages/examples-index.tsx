import type { CSSProperties } from 'react'
import { ExamplePreviewCard } from '../examples/example-preview-card'
import { examples } from '../examples'
import { PageHeading } from './page-heading'

export function ExamplesIndexPage() {
  return (
    <div className="grid gap-10">
      <PageHeading title="Examples">Complete screens built only from library components, with their source one tab away.</PageHeading>
      <ul className="grid list-none gap-5 p-0 sm:grid-cols-2">
        {examples.map((example, index) => (
          <li key={example.slug} className="scroll-reveal grid" style={{ '--i': index % 2 } as CSSProperties}>
            <ExamplePreviewCard to={`/examples/${example.slug}`} item={example} headingLevel={2} />
          </li>
        ))}
      </ul>
    </div>
  )
}
