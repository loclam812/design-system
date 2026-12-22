import { Badge, EmbeddedScreen, SegmentedControl, SegmentedControlItem } from 'design-system'
import { Suspense, useEffect, useId, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { catalog } from '../catalog/catalog'
import { Controls } from '../catalog/controls'
import type { CatalogEntry, ControlValues } from '../catalog/types'
import { CodeBlock } from '../code/code-block'
import { InlineCode } from '../code/inline-code'
import rules from '../generated/rules.json'
import { NotFound } from './not-found'
import { NeighborNav } from './neighbor-nav'
import { PageHeading } from './page-heading'

const allRules: Record<string, string[]> = rules

function SourceBlock({ code }: { code: string | (() => Promise<string>) }) {
  const [source, setSource] = useState(typeof code === 'string' ? code : undefined)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (typeof code === 'string') return setSource(code)
    let active = true
    code().then((loaded) => active && setSource(loaded), () => active && setFailed(true))
    return () => {
      active = false
    }
  }, [code])
  if (failed) return <p role="alert" className="rounded-lg border border-border bg-surface-2 p-4 text-small text-danger-soft-fg">Could not load the source.</p>
  return <CodeBlock code={source ?? ''} lang="tsx" />
}

function DemoFrame({ title, code, children, aside, frame, codeOnly }: { title: string; code: string | (() => Promise<string>); children: ReactNode; aside?: ReactNode; frame?: boolean; codeOnly?: boolean }) {
  const [view, setView] = useState('preview')
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="grid grid-cols-1 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="font-display text-[16px] font-semibold">{title}</h2>
        {!codeOnly && (
          <SegmentedControl aria-label={`${title} view`} value={view} onValueChange={setView}>
            <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
            <SegmentedControlItem value="code">Code</SegmentedControlItem>
          </SegmentedControl>
        )}
      </div>
      {codeOnly || view === 'code' ? (
        <SourceBlock code={code} />
      ) : (
        <div className={aside ? 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]' : undefined}>
          <div className="flex min-h-40 items-center justify-center overflow-x-auto rounded-lg border border-border bg-surface-2 p-6 sm:p-10">
            <div className={frame ? 'grid w-full gap-2' : 'max-w-full'}>
              {frame && <p className="text-caption text-fg-muted">Drag the frame's right edge to resize it; layouts follow the frame width.</p>}
              <div className={frame ? '@container h-[420px] max-w-full resize-x overflow-auto rounded-md border border-border bg-bg' : undefined}>
                <Suspense fallback={<span role="status" className="text-small text-fg-muted">Loading demo…</span>}><EmbeddedScreen>{children}</EmbeddedScreen></Suspense>
              </div>
            </div>
          </div>
          {aside && <div className="rounded-lg border border-border bg-surface p-4">{aside}</div>}
        </div>
      )}
    </section>
  )
}

function PlaygroundDemo({ playground }: { playground: NonNullable<CatalogEntry['playground']> }) {
  const [values, setValues] = useState<ControlValues>(playground.defaults)
  return (
    <DemoFrame
      title="Playground"
      code={playground.code(values)}
      aside={<Controls controls={playground.controls} values={values} onChange={setValues} />}
    >
      {playground.render(values)}
    </DemoFrame>
  )
}

function ComponentDetail({ entry, prev, next }: { entry: CatalogEntry; prev?: CatalogEntry; next?: CatalogEntry }) {
  const ruleList = (entry.ruleKeys ?? [entry.name]).flatMap((key) => allRules[key] ?? [])
  return (
    <article className="grid grid-cols-1 gap-10">
      <div className="grid grid-cols-1 gap-4">
        <Link to="/components" className="text-small text-fg-muted hover:text-fg">Components / {entry.group}</Link>
        <PageHeading title={entry.name}>{entry.summary}</PageHeading>
        {entry.exports.length > 0 && (
          <ul aria-label="Exports" className="flex flex-wrap gap-1.5">
            {entry.exports.map((name) => (
              <li key={name}><Badge dot={false} className="font-mono">{name}</Badge></li>
            ))}
          </ul>
        )}
      </div>

      {entry.playground && <PlaygroundDemo playground={entry.playground} />}
      {entry.demos.map((demo) => (
        <DemoFrame key={demo.title} title={demo.title} code={demo.loadSource} frame={demo.frame} codeOnly={demo.codeOnly}>
          <demo.Component />
        </DemoFrame>
      ))}

      {ruleList.length > 0 && (
        <section aria-labelledby="usage-rules" className="grid gap-3">
          <h2 id="usage-rules" className="font-display text-[16px] font-semibold">Usage rules</h2>
          <ul className="grid gap-2 ps-5 text-[15px] leading-7 text-fg [&>li]:list-disc">
            {ruleList.map((rule, i) => <li key={i}><InlineCode text={rule} /></li>)}
          </ul>
        </section>
      )}

      <NeighborNav label="Component navigation" prev={prev && { to: `/components/${prev.slug}`, label: prev.name }} next={next && { to: `/components/${next.slug}`, label: next.name }} />
    </article>
  )
}

export function ComponentPage() {
  const { slug } = useParams()
  const index = catalog.findIndex((entry) => entry.slug === slug)
  const entry = catalog[index]
  if (!entry) return <NotFound backTo="/components" backLabel="Back to components" />
  return <ComponentDetail key={entry.slug} entry={entry} prev={catalog[index - 1]} next={catalog[index + 1]} />
}
