import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from 'design-system'
import { Link, useParams } from 'react-router'
import { InlineCode } from '../code/inline-code'
import { layouts } from '../layouts'
import { AgentRecipe } from './agent-recipe'
import { BuiltFrom } from './built-from'
import { NeighborNav } from './neighbor-nav'
import { NotFound } from './not-found'
import { PageHeading } from './page-heading'
import { ScreenPreview } from './screen-preview'

export function LayoutPage() {
  const { slug } = useParams()
  const index = layouts.findIndex((item) => item.slug === slug)
  const layout = layouts[index]
  const prev = layouts[index - 1]
  const next = layouts[index + 1]
  if (!layout) return <NotFound backTo="/layouts" backLabel="Back to layouts" />

  return (
    <div className="grid grid-cols-1 gap-6">
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/layouts">Layouts</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbPage>{layout.title}</BreadcrumbPage>
        </BreadcrumbItem>
      </Breadcrumb>
      <PageHeading title={layout.title}>{layout.summary}</PageHeading>
      <section aria-labelledby="layout-rules" className="grid max-w-2xl gap-3">
        <h2 id="layout-rules" className="font-display text-[16px] font-semibold">
          Rules
        </h2>
        <ul className="grid gap-2 ps-5 text-[15px] leading-7 text-fg [&>li]:list-disc">
          {layout.rules.map((rule) => (
            <li key={rule}><InlineCode text={rule} /></li>
          ))}
        </ul>
      </section>
      <div className="grid gap-8 md:grid-cols-2">
        <BuiltFrom files={layout.files} />
        <AgentRecipe slug={layout.slug} />
      </div>
      <ScreenPreview key={layout.slug} title={layout.title} Screen={layout.Screen} files={layout.files} />
      <NeighborNav label="Layout navigation" prev={prev && { to: `/layouts/${prev.slug}`, label: prev.title }} next={next && { to: `/layouts/${next.slug}`, label: next.title }} />
    </div>
  )
}
