import { Button } from 'baseplate-ui'
import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { catalog } from '../catalog/catalog'
import { examples } from '../examples'
import { ExamplePreviewCard } from '../examples/example-preview-card'
import lint from '../generated/freehand-lint.json'
import rules from '../generated/rules.json'
import { InlineCode } from '../code/inline-code'
import { Lab } from '../home/lab'
import { stepperStory } from '../home/stepper-story'
import { layouts } from '../layouts'
import { usePageTitle } from './page-heading'

const stagger = (i: number) => ({ '--i': i }) as CSSProperties
const sectionTitle = 'font-display text-[26px] font-bold tracking-tight'

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="grid gap-10">
      <div className="grid max-w-3xl gap-5">
        <h1
          id="hero-title"
          style={stagger(0)}
          className="reveal font-display text-[clamp(2.25rem,5.2vw,3.75rem)] font-extrabold leading-[1.06] tracking-[-0.02em]"
        >
          Code is cheap. <span className="text-primary">Consistency is not.</span>
        </h1>
        <p className="reveal max-w-2xl text-[17px] leading-8 text-fg-muted" style={stagger(1)}>
          An LLM writes a screen in seconds. Keeping the hundredth screen in line with the first is the hard part, and it
          is a design problem before it is a code problem. Below is the same booking card twice: written freehand, and
          assembled from this design system. Pick a lens.
        </p>
      </div>
      <div className="reveal" style={stagger(2)}>
        <Lab />
      </div>
    </section>
  )
}

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function Story() {
  const steps = [
    { where: 'design-graph.md · a hard case, mapped before any code', text: `${stepperStory.question}? ${capitalise(stepperStory.why)}` },
    { where: 'Decision · confirmed by the owner', text: stepperStory.decision },
    { where: 'stepper.tsx Rules → agents/components/stepper.md · what agents read', text: stepperStory.rule },
    { where: 'stepper.test.tsx · what keeps it true', text: stepperStory.test },
  ]
  return (
    <section aria-labelledby="story-title" className="grid gap-8">
      <div className="grid max-w-2xl gap-3">
        <h2 id="story-title" className={sectionTitle}>Decided before it was coded</h2>
        <p className="text-body text-fg-muted">
          Every component starts as a map of its states and the cases that are not obvious. Each case gets a decision; each
          decision becomes a rule that agents read and a test that keeps it true. One decision from the Stepper, quoted
          from the files:
        </p>
      </div>
      <ol className="grid max-w-3xl list-none gap-0 p-0">
        {steps.map((step, index) => (
          <li key={step.where} className="scroll-reveal grid grid-cols-[2rem_minmax(0,1fr)] gap-4 border-s border-border pb-6 ps-4 last:pb-0" style={stagger(index)}>
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-surface font-mono text-small tabular-nums">{index + 1}</span>
            <div className="grid gap-1">
              <p className="font-mono text-caption text-fg-muted">{step.where}</p>
              <p className="text-body"><InlineCode text={step.text} /></p>
            </div>
          </li>
        ))}
      </ol>
      <Button asChild variant="outline" className="w-fit">
        <Link to="/components/stepper">
          See the Stepper live
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </section>
  )
}

function Facts() {
  const ruleLines = Object.values(rules).reduce((total, lines) => total + lines.length, 0)
  const facts = [
    { value: catalog.length, label: 'components' },
    { value: layouts.length, label: 'page layouts' },
    { value: ruleLines, label: 'usage rules that agents read' },
    { value: lint.rules.length, label: 'lint rules that enforce them' },
  ]
  return (
    <ul aria-label="Library facts" className="grid list-none grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border p-0 lg:grid-cols-4">
      {facts.map((fact) => (
        <li key={fact.label} className="grid gap-1 bg-surface px-5 py-5">
          <strong className="font-display text-[32px] font-bold leading-none tracking-tight tabular-nums">{fact.value}</strong>{' '}
          <span className="text-small text-fg-muted">{fact.label}</span>
        </li>
      ))}
    </ul>
  )
}

function Screens() {
  return (
    <section aria-labelledby="screens-title" className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="screens-title" className={sectionTitle}>Screens built from it</h2>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="ghost">
            <Link to="/components">All {catalog.length} components</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/examples">
              All {examples.length} examples
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
      <ul className="grid list-none gap-5 p-0 md:grid-cols-3">
        {examples.slice(0, 3).map((example, index) => (
          <li key={example.slug} className="scroll-reveal grid" style={stagger(index % 3)}>
            <ExamplePreviewCard to={`/examples/${example.slug}`} item={example} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function HomePage() {
  usePageTitle()
  return (
    <div className="grid gap-24">
      <Hero />
      <Story />
      <Facts />
      <Screens />
    </div>
  )
}
