import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DatePicker,
  Label,
  TimePicker,
  timeSlots,
  toast,
} from 'design-system'
import { ArrowRight, CalendarCheck, Check } from 'lucide-react'
import { type CSSProperties, type RefObject, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { catalog } from '../catalog/catalog'
import type { CatalogEntry } from '../catalog/types'
import { CodeBlock } from '../code/code-block'
import { contrastSummary } from '../contrast'
import { examples } from '../examples'
import { ExamplePreviewCard } from '../examples/example-preview-card'
import { usePageTitle } from './page-heading'
import { prefersMotion } from '../motion'
import { ThemeControls } from '../shell/theme-controls'
import { tenants } from '../theme'

const teaserSlugs = ['button', 'date-picker', 'time-picker', 'switch', 'segmented-control', 'slider']
const slots = timeSlots('09:00', '12:45', 15)

const stagger = (i: number) => ({ '--i': i }) as CSSProperties

function daysFromNow(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

type DemoStep = 'date' | 'time' | 'confirm' | 'done' | null

const demoSteps: [DemoStep, number][] = [['date', 1500], ['time', 1500], ['confirm', 700], ['done', 2200], [null, 1500]]

/** Walks the glow through the booking card while it is on screen; the first touch, hover or focus ends it for good. */
function useHeroDemo(rootRef: RefObject<HTMLElement | null>) {
  const [step, setStep] = useState<DemoStep>(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root || !prefersMotion() || typeof IntersectionObserver === 'undefined') return
    let index = 0
    let timer = 0
    let visible = false
    let stopped = false
    const schedule = (ms: number) => {
      clearTimeout(timer)
      timer = window.setTimeout(tick, ms)
    }
    function tick() {
      if (stopped || !visible || document.hidden) return
      const [next, ms] = demoSteps[index]!
      setStep(next)
      index = (index + 1) % demoSteps.length
      schedule(ms)
    }
    const stop = () => {
      stopped = true
      clearTimeout(timer)
      setStep(null)
    }
    const resume = () => !document.hidden && visible && !stopped && schedule(1600)
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible) resume()
      else {
        clearTimeout(timer)
        setStep(null)
      }
    })
    observer.observe(root)
    const events = ['pointerdown', 'pointerenter', 'focusin', 'keydown'] as const
    events.forEach((name) => root.addEventListener(name, stop))
    document.addEventListener('visibilitychange', resume)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
      events.forEach((name) => root.removeEventListener(name, stop))
      document.removeEventListener('visibilitychange', resume)
    }
  }, [rootRef])
  return step
}

function BookingPreview({ demo }: { demo: DemoStep }) {
  const dateId = useId()
  const timeId = useId()
  const [date, setDate] = useState<Date>(() => daysFromNow(2))
  const [time, setTime] = useState<string>('10:30')
  const [phase, setPhase] = useState<'idle' | 'saving' | 'done'>('idle')
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function submit() {
    setPhase('saving')
    timers.current.push(
      window.setTimeout(() => {
        setPhase('done')
        toast.success('Appointment booked', {
          description: `${date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })} at ${time}`,
        })
      }, 600),
      window.setTimeout(() => setPhase('idle'), 2400),
    )
  }

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader>
        <Badge variant="primary" className="w-fit">Live component preview</Badge>
        <CardTitle role="heading" aria-level={2} className="font-display text-h1">Book a check-up</CardTitle>
        <CardDescription>
          Dr. Weber, 20 minutes. Try it, then switch the tenant or mode <span className="hidden lg:inline">above</span>
          <span className="lg:hidden">below</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor={dateId}>Date</Label>
          <DatePicker id={dateId} data-demo-glow={demo === 'date' || undefined} value={date} onValueChange={(next) => next && setDate(next)} calendarProps={{ disabled: { before: new Date() } }} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={timeId}>Time</Label>
          <TimePicker id={timeId} data-demo-glow={demo === 'time' || undefined} slots={slots} disabledSlots={['09:15', '09:30', '10:45']} value={time} onValueChange={setTime} />
        </div>
        <Button
          onClick={phase === 'idle' ? submit : undefined}
          loading={phase === 'saving'}
          data-demo-glow={demo === 'confirm' || undefined}
          className={demo === 'confirm' ? 'demo-pop mt-1' : 'mt-1'}
        >
          {phase === 'done' || demo === 'done' ? (
            <>
              <Check aria-hidden className="motion-safe:animate-pop" />
              Booked
            </>
          ) : (
            <>
              {phase === 'idle' && <CalendarCheck aria-hidden />}
              Confirm booking
            </>
          )}
        </Button>
        <ThemeControls className="flex flex-wrap items-center gap-2 border-t border-border pt-4 lg:hidden" />
      </CardContent>
    </Card>
  )
}

const slotChip = 'rounded-sm border px-1.5 py-1 text-center'

/** Decorative companions around the live card; they show more of the library and are hidden from assistive tech. */
function StackedCompanions({ celebrate }: { celebrate: boolean }) {
  return (
    <div aria-hidden="true" inert className="hidden xl:block">
      <Card
        className="reveal absolute -right-8 -top-20 z-10 w-60 rotate-1 flex-row items-center gap-2.5 p-3 text-small shadow-lg transition-shadow duration-300"
        style={{ ...stagger(5), ...(celebrate && { boxShadow: '0 0 0 7px var(--glow), var(--shadow-lg, 0 10px 15px -3px rgb(0 0 0 / 0.1))' }) }}
      >
        <CalendarCheck className={celebrate ? 'size-4 text-success motion-safe:animate-pop' : 'size-4 text-success'} />
        <div className="grid">
          <span className="font-semibold">Visit confirmed</span>
          <span className="text-fg-muted">Thu, Nov 27 at 10:30</span>
        </div>
      </Card>
      <Card className="reveal absolute -bottom-20 -left-14 z-10 w-52 -rotate-1 gap-2 p-3 shadow-lg" style={stagger(6)}>
        <span className="text-small font-semibold">Reminders</span>
        <div className="grid grid-cols-3 gap-1 text-[12px] tabular-nums">
          <span className={`${slotChip} border-border`}>09:00</span>
          <span className={`${slotChip} border-primary bg-primary text-primary-fg`}>09:15</span>
          <span className={`${slotChip} border-border`}>09:30</span>
        </div>
      </Card>
    </div>
  )
}

function Hero() {
  const demoRef = useRef<HTMLDivElement>(null)
  const demo = useHeroDemo(demoRef)
  return (
    <section aria-labelledby="hero-title" className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
      <div className="grid gap-7">
        <Badge variant="neutral" dot={false} className="reveal w-fit" style={stagger(0)}>design-system</Badge>
        <h1
          id="hero-title"
          style={stagger(1)}
          className="reveal font-display text-[clamp(2.25rem,5.2vw,3.75rem)] font-extrabold leading-[1.06] tracking-[-0.02em]"
        >
          Interfaces that answer with a{' '}
          <span className="whitespace-nowrap text-primary">
            soft glow
          </span>
        </h1>
        <p className="reveal max-w-xl text-[17px] leading-8 text-fg-muted" style={stagger(2)}>
          Every focused control lifts with a calm halo, never a hard outline. One library of React components, themed per
          tenant and ready for light and dark.
        </p>
        <div className="reveal flex flex-wrap gap-3" style={stagger(3)}>
          <Button asChild size="lg">
            <Link to="/components">
              Browse components
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/get-started">Get started</Link>
          </Button>
        </div>
        <div className="reveal max-w-md" style={stagger(4)}>
          <CodeBlock lang="bash" code="pnpm add design-system" />
        </div>
      </div>
      <div className="reveal grid justify-items-center lg:justify-items-end" style={stagger(3)}>
        <div ref={demoRef} className="relative isolate w-full max-w-sm">
          <div aria-hidden="true" className="glow-in absolute -inset-6 -z-10 rounded-[2rem] bg-primary-soft/70 blur-2xl" />
          <StackedCompanions celebrate={demo === 'done'} />
          <BookingPreview demo={demo} />
        </div>
      </div>
    </section>
  )
}

function useCountUp(target: number) {
  const ref = useRef<HTMLElement>(null)
  const [value, setValue] = useState(() => (canCount() ? 0 : target))
  useEffect(() => {
    const element = ref.current
    if (!element || !canCount()) return setValue(target)
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 1000, 1)
          setValue(Math.round(target * (1 - (1 - progress) ** 3)))
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target])
  return [ref, value] as const
}

function canCount() {
  return typeof IntersectionObserver !== 'undefined' && prefersMotion()
}

function Stat({ value, suffix = '', label }: { value: number; suffix?: string; label: string }) {
  const [ref, shown] = useCountUp(value)
  return (
    <li className="grid gap-1 bg-surface px-5 py-5">
      <strong ref={ref} className="font-display text-[32px] font-bold leading-none tracking-tight tabular-nums">
        {shown}
        {suffix}
      </strong>{' '}
      <span className="text-small text-fg-muted">{label}</span>
    </li>
  )
}

function Stats() {
  const { total, passing } = contrastSummary()
  const stats = [
    { value: catalog.length, label: 'components' },
    { value: examples.length, label: 'full-screen examples' },
    { value: tenants.length, label: 'tenants, light and dark' },
    { value: passing, suffix: `/${total}`, label: 'contrast checks pass' },
  ]
  return (
    <ul aria-label="Library facts" className="grid list-none grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border p-0 lg:grid-cols-4">
      {stats.map((stat) => (
        <Stat key={stat.label} {...stat} />
      ))}
    </ul>
  )
}

function SectionHeader({ id, title, to, label }: { id: string; title: string; to: string; label: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2 id={id} className="font-display text-[26px] font-bold tracking-tight">{title}</h2>
      <Button asChild variant="ghost">
        <Link to={to}>
          {label}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </div>
  )
}

function pickTeasers(): CatalogEntry[] {
  const preferred = teaserSlugs.flatMap((slug) => catalog.find((entry) => entry.slug === slug) ?? [])
  const rest = catalog.filter((entry) => !preferred.includes(entry))
  return [...preferred, ...rest].slice(0, 6)
}

function GalleryTeaser() {
  return (
    <section aria-labelledby="gallery-title" className="grid gap-6">
      <SectionHeader id="gallery-title" title="Every component, live" to="/components" label={`All ${catalog.length} components`} />
      <ul className="grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {pickTeasers().map(({ slug, name, summary, Thumbnail }, index) => (
          <li key={slug} className="scroll-reveal grid" style={stagger(index % 3)}>
            <Link
              to={`/components/${slug}`}
              className="group grid rounded-lg outline-none transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transform-none"
            >
              <Card className="h-full content-start gap-0 overflow-hidden p-0 transition-colors group-hover:border-primary/40">
                <div inert aria-hidden="true" className="flex h-44 items-center justify-center overflow-hidden border-b border-border bg-surface-2 p-4">
                  <Thumbnail />
                </div>
                <div className="grid gap-1 p-4">
                  <h3 className="font-display text-[15px] font-semibold">{name}</h3>
                  <p className="line-clamp-2 text-small text-fg-muted">{summary}</p>
                </div>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ExamplesTeaser() {
  return (
    <section aria-labelledby="examples-title" className="grid gap-6">
      <SectionHeader id="examples-title" title="Whole screens, not just parts" to="/examples" label={`All ${examples.length} examples`} />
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

function WhyBand() {
  const { total, passing, tightest } = contrastSummary()
  const reasons = [
    {
      title: 'One signature',
      body: 'Soft focus is the whole personality: a glow on focus, a gentle lift on hover, a quick pop on success. Nothing shouts, so the content can.',
    },
    {
      title: 'Many tenants',
      body: `Each product sets a hue, a chroma, a radius and a control height. ${tenants.length} example tenants ship here; every surface, border and state re-derives from those inputs.`,
    },
    {
      title: 'Accessible by measurement',
      body: `${total} text and non-text pairs are audited across tenants and modes; ${passing} pass. The tightest one, ${tightest.pair} in ${tightest.tenant} ${tightest.mode}, sits at ${tightest.ratio.toFixed(2)}:1 against a ${tightest.min}:1 minimum.`,
    },
  ]
  return (
    <section aria-labelledby="why-title" className="grid gap-8 rounded-[1.5rem] border border-border bg-surface-2 px-6 py-10 sm:px-10">
      <h2 id="why-title" className="max-w-xl font-display text-[26px] font-bold tracking-tight">Why teams build on it</h2>
      <div className="grid gap-8 md:grid-cols-3">
        {reasons.map((reason) => (
          <div key={reason.title} className="grid content-start gap-2">
            <h3 className="font-display text-h2 font-semibold">{reason.title}</h3>
            <p className="text-body text-fg-muted">{reason.body}</p>
          </div>
        ))}
      </div>
      <div>
        <Button asChild variant="outline">
          <Link to="/foundations">See the foundations</Link>
        </Button>
      </div>
    </section>
  )
}

function CallToAction() {
  return (
    <section aria-labelledby="cta-title" className="grid justify-items-center gap-5 py-6 text-center">
      <h2 id="cta-title" className="max-w-xl font-display text-[30px] font-bold leading-tight tracking-tight">Ship your next screen in an afternoon</h2>
      <p className="max-w-md text-body text-fg-muted">Install the package, import one stylesheet and start from a complete example.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link to="/get-started">
            Get started
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link to="/examples">See examples</Link>
        </Button>
      </div>
    </section>
  )
}

export function HomePage() {
  usePageTitle()
  return (
    <div className="grid gap-24">
      <Hero />
      <Stats />
      <GalleryTeaser />
      <ExamplesTeaser />
      <WhyBand />
      <CallToAction />
    </div>
  )
}
