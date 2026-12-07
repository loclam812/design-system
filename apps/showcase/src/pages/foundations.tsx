import { Badge, Button, SegmentedControl, SegmentedControlItem, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, focusRing } from 'design-system'
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { contrastRows, contrastSummary } from '../contrast'
import { tenants, useSiteTheme, type Tenant } from '../theme'
import { PageHeading } from './page-heading'

const swatchGroups: { title: string; tokens: string[] }[] = [
  { title: 'Surfaces', tokens: ['bg', 'surface', 'surface-2', 'surface-3'] },
  { title: 'Text and borders', tokens: ['fg', 'fg-muted', 'border', 'border-strong'] },
  { title: 'Brand', tokens: ['primary', 'primary-hover', 'primary-soft', 'primary-soft-fg'] },
  { title: 'Status', tokens: ['success', 'warning', 'danger', 'danger-soft'] },
]

const typeScale = [
  { name: 'display', cls: 'text-display font-display', sample: 'Calm, careful interfaces', spec: '28 / 34, 700' },
  { name: 'h1', cls: 'text-h1 font-display', sample: 'Appointments for today', spec: '22 / 28, 650' },
  { name: 'h2', cls: 'text-h2 font-display', sample: 'Patient details', spec: '18 / 26, 600' },
  { name: 'body', cls: 'text-body', sample: 'Body text carries most of the interface.', spec: '14 / 21, 400' },
  { name: 'small', cls: 'text-small', sample: 'Small text for help and metadata.', spec: '13 / 19, 400' },
  { name: 'caption', cls: 'text-caption', sample: 'Caption for labels and counters', spec: '12 / 16, 500' },
]

const spacing = [1, 2, 3, 4, 6, 8, 12, 16, 24]
const controls = [
  { name: 'sm', cls: 'h-control-sm', spec: 'control - 6px' },
  { name: 'md', cls: 'h-control', spec: 'set by --control-h (36px by default)' },
  { name: 'lg', cls: 'h-control-lg', spec: 'control + 6px' },
]
const radii = ['rounded-sm', 'rounded-md', 'rounded-lg']
const shadows = ['shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-primary']

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6">
      <div className="grid max-w-2xl gap-1">
        <h2 id={id} className="font-display text-[22px] font-semibold tracking-tight">{title}</h2>
        <p className="text-body text-fg-muted">{intro}</p>
      </div>
      {children}
    </section>
  )
}

const DARK_QUERY = '(prefers-color-scheme: dark)'

function useSystemDark() {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia?.(DARK_QUERY)
      query?.addEventListener('change', notify)
      return () => query?.removeEventListener('change', notify)
    },
    () => window.matchMedia?.(DARK_QUERY).matches ?? false,
  )
}

function Swatch({ token, version, onCopied }: { token: string; version: string; onCopied: (token: string) => void }) {
  const sample = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState('')
  useEffect(() => {
    if (sample.current) setValue(getComputedStyle(sample.current).backgroundColor)
  }, [version])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      onCopied(token)
    } catch {
      // Clipboard can be blocked (insecure origin, denied permission); the value stays visible to copy by hand.
    }
  }

  return (
    <li>
      <button
        type="button"
        onClick={copy}
        className={`group -m-1 grid w-[calc(100%+0.5rem)] cursor-pointer gap-1.5 rounded-md p-1 text-left ${focusRing}`}
      >
        <span
          ref={sample}
          aria-hidden="true"
          className="h-14 rounded-md border border-border shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          style={{ background: `var(--${token})` }}
        />
        <span className="sr-only">Copy </span>
        <code className="text-caption text-fg">{token}</code>
        <code className="truncate text-[11px] text-fg-muted">{value}</code>
      </button>
    </li>
  )
}

function ColourSection() {
  const { tenant, mode } = useSiteTheme()
  const systemDark = useSystemDark()
  const [copied, setCopied] = useState<string>()
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  function announce(token: string) {
    setCopied(token)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(undefined), 2000)
  }

  return (
    <Section
      id="colour"
      title="Colour"
      intro="Every colour is a token derived from one brand hue and chroma. These swatches are live: switch the tenant or mode in the header and they follow."
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {swatchGroups.map((group) => (
          <div key={group.title} className="grid gap-3">
            <h3 className="text-small font-medium text-fg-muted">{group.title}</h3>
            <ul className="grid list-none grid-cols-2 gap-3 p-0">
              {group.tokens.map((token) => (
                <Swatch key={token} token={token} version={`${tenant}-${mode}-${systemDark}`} onCopied={announce} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p role="status" className="text-caption text-fg-muted">
        {copied ? `${copied} copied` : 'Click a swatch to copy its value.'}
      </p>
    </Section>
  )
}

function TypeSection() {
  return (
    <Section id="type" title="Type" intro="Plus Jakarta Sans for headings, Inter for everything else. Six steps, no more.">
      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {typeScale.map((step) => (
          <div key={step.name} className="grid items-baseline gap-1 px-5 py-4 sm:grid-cols-[7rem_1fr_9rem] sm:gap-6">
            <code className="text-caption text-fg-muted">{step.name}</code>
            <p className={step.cls}>{step.sample}</p>
            <span className="text-caption text-fg-muted sm:text-right">{step.spec}</span>
          </div>
        ))}
      </div>
    </Section>
  )
}

function SpacingSection() {
  return (
    <Section id="spacing" title="Spacing and density" intro="Spacing follows Tailwind's 4px grid. Control height is a token, so a dense product shrinks every control at once.">
      <div className="grid gap-8 lg:grid-cols-2">
        <ul className="grid list-none gap-2 p-0">
          {spacing.map((step) => (
            <li key={step} className="flex items-center gap-3">
              <code className="w-14 text-caption text-fg-muted">{step * 4}px</code>
              <span className="h-3 rounded-sm bg-primary" style={{ width: step * 4 }} />
            </li>
          ))}
        </ul>
        <ul className="grid list-none gap-3 p-0">
          {controls.map((control) => (
            <li key={control.name} className="flex items-center gap-4">
              <code className="w-8 text-caption text-fg-muted">{control.name}</code>
              <span className={`${control.cls} flex w-28 items-center justify-center rounded-md border border-border-strong bg-surface text-small`}>Control</span>
              <span className="text-caption text-fg-muted">{control.spec}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

function RadiusShadowSection() {
  return (
    <Section id="shape" title="Radius and shadow" intro="Radius comes from one token and scales across sizes. Shadows are tinted with the brand hue, so they never look grey on a warm tenant.">
      <div className="grid gap-6 sm:grid-cols-2">
        <ul className="flex list-none flex-wrap gap-4 p-0">
          {radii.map((cls) => (
            <li key={cls} className="grid gap-2 text-center">
              <span className={`${cls} size-24 border border-primary/40 bg-primary-soft`} />
              <code className="text-caption text-fg-muted">{cls.replace('rounded-', '')}</code>
            </li>
          ))}
        </ul>
        <ul className="flex list-none flex-wrap gap-5 rounded-lg bg-surface-2 p-6">
          {shadows.map((cls) => (
            <li key={cls} className="grid gap-2 text-center">
              <span className={`${cls} size-24 rounded-md border border-border bg-surface`} />
              <code className="text-caption text-fg-muted">{cls.replace('shadow-', '')}</code>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

function MotionSection() {
  const [plays, setPlays] = useState(0)
  return (
    <Section id="motion" title="Motion" intro="Motion confirms, never decorates: 160 to 250 ms with a soft ease-out. It is switched off under reduced motion.">
      <div className="flex flex-wrap items-center gap-6">
        <Button variant="secondary" onClick={() => setPlays((n) => n + 1)}>Replay</Button>
        <span key={plays} className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-fg motion-safe:animate-pop">
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17.5 19 7" strokeDasharray="24" className="motion-safe:animate-draw" />
          </svg>
        </span>
        <p className="max-w-sm text-small text-fg-muted">The check draws in 250 ms and the badge pops once. Accordions open in 200 ms and close in 160 ms.</p>
      </div>
    </Section>
  )
}

function ContrastSection() {
  const site = useSiteTheme()
  const [tenant, setTenant] = useState<Tenant>(site.tenant)
  const [mode, setMode] = useState<'light' | 'dark'>(() =>
    site.mode === 'auto' ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : site.mode,
  )
  const summary = contrastSummary()
  const rows = contrastRows.filter((row) => row.tenant === tenant && row.mode === mode)
  return (
    <Section
      id="contrast"
      title="Contrast"
      intro={`Checked against WCAG 2.2 for every tenant and mode: ${summary.passing} of ${summary.total} pairs pass. Text needs 4.5:1, borders and focus rings 3:1.`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="Tenant to audit" value={tenant} onValueChange={(value) => setTenant(value as Tenant)}>
          {tenants.map((value) => <SegmentedControlItem key={value} value={value}>{value}</SegmentedControlItem>)}
        </SegmentedControl>
        <SegmentedControl aria-label="Mode to audit" value={mode} onValueChange={(value) => setMode(value as 'light' | 'dark')}>
          <SegmentedControlItem value="light">light</SegmentedControlItem>
          <SegmentedControlItem value="dark">dark</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <Table className="bg-surface" aria-label={`Contrast ratios, ${tenant} tenant, ${mode} mode`}>
        <caption className="sr-only">Contrast ratios, {tenant} tenant, {mode} mode</caption>
          <TableHeader>
            <TableRow>
              <TableHead>Pair</TableHead>
              <TableHead>Used for</TableHead>
              <TableHead className="text-right">Ratio</TableHead>
              <TableHead className="text-right">Minimum</TableHead>
              <TableHead>Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.pair + row.min}>
                <TableCell><code className="text-small">{row.pair}</code></TableCell>
                <TableCell className="text-fg-muted">{row.use}</TableCell>
                <TableCell className="text-right tabular-nums">{row.ratio.toFixed(2)}:1</TableCell>
                <TableCell className="text-right tabular-nums">{row.min}:1</TableCell>
                <TableCell><Badge variant={row.pass ? 'success' : 'danger'}>{row.pass ? 'Pass' : 'Fail'}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
      </Table>
    </Section>
  )
}

export function FoundationsPage() {
  return (
    <div className="grid gap-16">
      <PageHeading title="Foundations">Colour, type, spacing, radius, shadow and motion tokens, shown live in the current theme.</PageHeading>
      <ColourSection />
      <TypeSection />
      <SpacingSection />
      <RadiusShadowSection />
      <MotionSection />
      <ContrastSection />
    </div>
  )
}
