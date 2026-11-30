import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from 'design-system'
import { Link, useParams } from 'react-router'
import { examples } from '../examples'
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
      <ScreenPreview key={example.slug} title={example.title} Screen={example.Screen} files={example.files} states={example.states} note={example.note} />
      <NeighborNav label="Example navigation" prev={prev && { to: `/examples/${prev.slug}`, label: prev.title }} next={next && { to: `/examples/${next.slug}`, label: next.title }} />
    </div>
  )
}
