import { Badge, SegmentedControl, SegmentedControlItem } from 'design-system'
import { type FocusEvent, type PointerEvent, useRef, useState } from 'react'
import lint from '../generated/freehand-lint.json'
import { ThemeControls } from '../shell/theme-controls'
import { drifts, FreehandCard } from './freehand-card'
import { InlineCode } from '../code/inline-code'
import { SystemCard } from './system-card'
import { describeElement, type Trace, traceSlot } from './trace'

export type Lens = 'drift' | 'keyboard' | 'token' | 'inspect'
type Side = 'freehand' | 'system'
type Inspected = { side: 'system'; trace: Trace } | { side: 'freehand'; element: string }

const lensLabels: Record<Lens, string> = { drift: 'Drift', keyboard: 'Keyboard', token: 'Change a token', inspect: 'Inspect' }
const driftCount = Object.keys(drifts).length
const featured = lint.byRule.map(({ rule }) => lint.findings.find((finding) => finding.rule === rule)!)

function DriftPanel() {
  return (
    <div className="grid gap-4">
      <p>
        <strong>{driftCount} drifts in one card</strong>, each too small to notice: a radius, a padding, a grey, a blue. On
        the right every size and colour is a token, so there is nothing to drift.
      </p>
      <div className="grid gap-2 rounded-lg border border-border bg-surface-2 p-4">
        <p className="text-small">
          The library's lint reads the left card's code and stops it before review: <strong>{lint.total} errors</strong>{' '}
          {lint.byRule.map(({ rule, count }) => (
            <Badge key={rule} dot={false} className="ml-1 font-mono">{rule} ×{count}</Badge>
          ))}
        </p>
        <ul aria-label="Lint output for the freehand card" className="grid list-none gap-1 p-0 font-mono text-caption">
          {featured.map((finding, index) => (
            <li key={index} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2">
              <span className="text-fg-muted">line {finding.line}</span>
              <span><span className="text-danger">{finding.rule}</span> {finding.message}</span>
            </li>
          ))}
        </ul>
        {lint.total > featured.length && <p className="font-mono text-caption text-fg-muted">…and {lint.total - featured.length} more</p>}
      </div>
    </div>
  )
}

function KeyboardPanel() {
  return (
    <p>
      <strong>Press Tab through both cards.</strong> On the left the time field is a <code className="font-mono">div</code>{' '}
      with <code className="font-mono">onClick</code>: the keyboard skips it, and the button hides its focus ring. No lint
      sees a missing keyboard path. The TimePicker solved it once, for every screen that uses it.
    </p>
  )
}

function TokenPanel() {
  return (
    <div className="grid gap-4">
      <p>
        <strong>Change one input, in one place.</strong> The right card re-derives from a hue, a radius and a mode. The left
        keeps its hard-coded white and blue, and every copy of it would need its own fix.
      </p>
      <ThemeControls className="flex flex-wrap items-center gap-2" />
    </div>
  )
}

function InspectPanel({ inspected, announcement }: { inspected?: Inspected; announcement: string }) {
  return (
    <div className="grid gap-3">
      <p>
        <strong>Hover or focus any part of either card.</strong> A bug on the right traces to one component, one folder and
        the rule it follows. On the left it traces to a class list.
      </p>
      <p aria-live="polite" className="sr-only">{announcement}</p>
      <div className="min-h-16 rounded-lg border border-border bg-surface-2 p-4 text-small">
        {!inspected && <span className="text-fg-muted">Nothing inspected yet.</span>}
        {inspected?.side === 'system' && (
          <div className="grid gap-1">
            <span><strong>{inspected.trace.component}</strong> · <code className="font-mono">{inspected.trace.source}</code></span>
            {inspected.trace.rule && <span className="text-fg-muted">Rule: <InlineCode text={inspected.trace.rule} /></span>}
          </div>
        )}
        {inspected?.side === 'freehand' && (
          <div className="grid gap-1">
            <code className="font-mono">{inspected.element}</code>
            <span className="text-fg-muted">No component, no source, no rule: find every copy by hand.</span>
          </div>
        )}
      </div>
    </div>
  )
}

/** The same booking card twice, freehand and from the library, seen through one lens at a time. */
export function Lab() {
  const [lens, setLens] = useState<Lens>('drift')
  const [shown, setShown] = useState<Side>('freehand')
  const [inspected, setInspected] = useState<Inspected>()
  const [announcement, setAnnouncement] = useState('')
  const marked = useRef<Element | null>(null)

  function inspect(side: Side, event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>, announce: boolean) {
    if (lens !== 'inspect') return
    const target = event.target as Element
    const element = side === 'system' ? target.closest('[data-slot]') : target
    if (!element || !event.currentTarget.contains(element)) return
    const trace = side === 'system' ? traceSlot(element.getAttribute('data-slot')!) : undefined
    if (side === 'system' && !trace) return
    const next: Inspected = trace ? { side: 'system', trace } : { side: 'freehand', element: describeElement(element) }
    if (announce) setAnnouncement(next.side === 'system' ? `${next.trace.component}, ${next.trace.source}` : `${next.element}: no component, no source, no rule`)
    if (element === marked.current) return
    marked.current?.removeAttribute('data-inspected')
    element.setAttribute('data-inspected', '')
    marked.current = element
    setInspected(next)
  }

  function changeLens(value: Lens) {
    marked.current?.removeAttribute('data-inspected')
    marked.current = null
    setInspected(undefined)
    setAnnouncement('')
    setLens(value)
  }

  const column = (side: Side) => (shown === side ? 'grid' : 'hidden lg:grid')

  return (
    <div className="grid gap-6">
      <h2 className="sr-only">The same booking card, twice</h2>
      <SegmentedControl aria-label="Lens" value={lens} onValueChange={(value) => changeLens(value as Lens)} className="w-fit max-w-full overflow-x-auto">
        {(Object.keys(lensLabels) as Lens[]).map((value) => (
          <SegmentedControlItem key={value} value={value}>{lensLabels[value]}</SegmentedControlItem>
        ))}
      </SegmentedControl>
      <SegmentedControl aria-label="Version" value={shown} onValueChange={(value) => setShown(value as Side)} className="w-fit lg:hidden">
        <SegmentedControlItem value="freehand">Freehand</SegmentedControlItem>
        <SegmentedControlItem value="system">Design system</SegmentedControlItem>
      </SegmentedControl>
      <div data-lens={lens} className="lab grid gap-x-10 gap-y-6 data-[lens=drift]:pb-8 lg:grid-cols-2">
        <section
          aria-label="Freehand card, with its mistakes left in on purpose"
          className={`${column('freehand')} content-start justify-items-center gap-3 pt-6`}
          onPointerOver={(event) => inspect('freehand', event, false)}
          onFocus={(event) => inspect('freehand', event, true)}
        >
          <p className="text-small text-fg-muted">Freehand · written in one go · {lint.total} lint errors</p>
          <FreehandCard />
        </section>
        <section
          aria-label="Design-system card"
          className={`${column('system')} content-start justify-items-center gap-3 pt-6`}
          onPointerOver={(event) => inspect('system', event, false)}
          onFocus={(event) => inspect('system', event, true)}
        >
          <p className="text-small text-fg-muted">Design system · Card, DatePicker, TimePicker, Button</p>
          <SystemCard />
        </section>
      </div>
      <section aria-label={`${lensLabels[lens]} lens`} className="max-w-3xl text-body">
        {lens === 'drift' && <DriftPanel />}
        {lens === 'keyboard' && <KeyboardPanel />}
        {lens === 'token' && <TokenPanel />}
        {lens === 'inspect' && <InspectPanel inspected={inspected} announcement={announcement} />}
      </section>
    </div>
  )
}
