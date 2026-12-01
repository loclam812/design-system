import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from 'design-system'
import { Link, useParams } from 'react-router'
import { examples } from '../examples'
import { BuiltFrom } from './built-from'
import { NeighborNav } from './neighbor-nav'
import { NotFound } from './not-found'
import { PageHeading } from './page-heading'
import { ScreenPreview } from './screen-preview'

export function ExamplePage() {
  const { slug } = useParams()
  const index = examples.findIndex((item) => item.slug === slug)
  const example = examples[index]
  const prev = examples[index - 1]
  const next = examples[index + 1]
  if (!example) return <NotFound backTo="/examples" backLabel="Back to examples" />

  return (
    <div className="grid grid-cols-1 gap-6">
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/examples">Examples</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbPage>{example.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </Breadcrumb>
      <PageHeading title={example.title}>{example.summary}</PageHeading>
      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="try-this" className="grid content-start gap-3">
          <h2 id="try-this" className="font-display text-[16px] font-semibold">Try this</h2>
          <ul className="grid gap-2 pl-5 text-[15px] leading-7 [&>li]:list-disc">
            {example.tryThis.map((step) => <li key={step}>{step}</li>)}
          </ul>
        </section>
        <BuiltFrom files={example.files} />
      </div>
      <ScreenPreview key={example.slug} title={example.title} Screen={example.Screen} files={example.files} states={example.states} note={example.note} />
      <NeighborNav label="Example navigation" prev={prev && { to: `/examples/${prev.slug}`, label: prev.title }} next={next && { to: `/examples/${next.slug}`, label: next.title }} />
    </div>
  )
}
