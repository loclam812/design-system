import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  DescriptionItem,
  DescriptionList,
  EmptyState,
  Input,
  InputGroup,
  InputGroupIcon,
  Page,
  PageHeader,
  SplitLayout,
  SplitList,
  SplitListItem,
  toast,
} from 'design-system'
import { ArrowLeft, CircleCheck, FlaskConical, Search, SearchX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { flagLabel, type LabResult, results } from './data'

const readHash = () => decodeURIComponent(window.location.hash.slice(1)) || undefined

/** The open result lives in the URL hash, so a refresh, a shared link and browser Back keep it. */
function useOpenResult() {
  const [id, setId] = useState(readHash)
  useEffect(() => {
    const sync = () => setId(readHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  function select(next?: string) {
    history.replaceState(null, '', next ? `#${next}` : window.location.pathname + window.location.search)
    setId(next)
  }
  return [id, select] as const
}

function focusHeading(root: HTMLElement | null, selector: string) {
  const heading = root?.querySelector<HTMLElement>(selector)
  heading?.setAttribute('tabindex', '-1')
  heading?.focus()
}

function ResultDetail({ result, outsideFilter, onReviewed }: { result: LabResult; outsideFilter: boolean; onReviewed: () => void }) {
  return (
    <Page>
      {outsideFilter && <p className="text-small text-fg-muted">Not in the current filter.</p>}
      <PageHeader
        headingLevel={2}
        title={result.test}
        description={`${result.patient} · received ${result.received}`}
        actions={<Button onClick={onReviewed}>Mark reviewed</Button>}
      />
      {result.flag !== 'normal' && (
        <Alert variant="warning">
          <AlertTitle>{flagLabel[result.flag]}</AlertTitle>
          <AlertDescription>Check the value against the reference range before you mark it reviewed.</AlertDescription>
        </Alert>
      )}
      <Card>
        <CardContent>
          <DescriptionList>
            <DescriptionItem label="Value" unit={result.unit}>{result.value}</DescriptionItem>
            <DescriptionItem label="Reference range" unit={result.unit}>{result.range}</DescriptionItem>
            <DescriptionItem label="Received">{result.received}</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </Page>
  )
}

export function LabResultsExample() {
  const [queue, setQueue] = useState(results)
  const [openId, select] = useOpenResult()
  const [showDetail, setShowDetail] = useState(Boolean(openId))
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const focusNext = useRef<'detail' | 'row' | 'list' | undefined>(undefined)

  const open = queue.find((result) => result.id === openId)
  const shown = queue.filter((result) => result.patient.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    const target = focusNext.current
    focusNext.current = undefined
    if (target === 'detail') focusHeading(rootRef.current, '[data-slot=split-layout-detail] h2')
    if (target === 'row') rootRef.current?.querySelector<HTMLElement>('[data-slot=split-list-item][aria-current=page]')?.focus()
    if (target === 'list') focusHeading(rootRef.current, '[data-slot=split-layout-list-header] h2')
  })

  function choose(id: string) {
    select(id)
    setShowDetail(true)
    focusNext.current = 'detail'
  }

  function back() {
    setShowDetail(false)
    focusNext.current = 'row'
  }

  function review(result: LabResult) {
    const index = shown.indexOf(result)
    const rest = shown.filter((item) => item !== result)
    const next = rest[Math.max(index, 0)] ?? rest[index - 1]
    setQueue(queue.filter((item) => item !== result))
    select(next?.id)
    setShowDetail(Boolean(next))
    focusNext.current = next ? 'detail' : 'list'
    toast.success(`${result.test} for ${result.patient} marked reviewed`)
  }

  const list =
    queue.length === 0 ? (
      <EmptyState icon={<CircleCheck />} title="All results reviewed" description="New results appear here as the lab sends them." />
    ) : shown.length === 0 ? (
      <EmptyState
        icon={<SearchX />}
        title="No result matches the filter"
        description={`Nothing for "${query.trim()}".`}
        action={<Button variant="outline" onClick={() => setQuery('')}>Clear filter</Button>}
      />
    ) : (
      <SplitList>
        {shown.map((result) => (
          <SplitListItem
            key={result.id}
            href={`#${result.id}`}
            onClick={(event) => {
              event.preventDefault()
              choose(result.id)
            }}
            current={result.id === openId}
            title={result.patient}
            meta={`${result.test} · ${result.received}`}
            badge={result.flag !== 'normal' && <Badge variant="warning">{result.flag === 'high' ? 'High' : 'Low'}</Badge>}
          />
        ))}
      </SplitList>
    )

  return (
    <ClinicShell active="lab-results">
      <div ref={rootRef} className="h-full">
        <h1 className="sr-only">Lab results</h1>
        <SplitLayout
          listLabel="Lab results"
          detailOpen={showDetail && Boolean(open)}
          back={
            <Button variant="link" asChild>
              <a
                href="#results"
                onClick={(event) => {
                  event.preventDefault()
                  back()
                }}
              >
                <ArrowLeft aria-hidden />
                Back to results
              </a>
            </Button>
          }
          listHeader={
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-h2 font-semibold">Results</h2>
                <Badge dot={false}>{queue.length} to review</Badge>
              </div>
              {queue.length > 0 && (
                <InputGroup>
                  <InputGroupIcon><Search /></InputGroupIcon>
                  <Input type="search" aria-label="Filter by patient" placeholder="Filter by patient" value={query} onChange={(e) => setQuery(e.target.value)} />
                </InputGroup>
              )}
            </>
          }
          list={list}
        >
          {open ? (
            <ResultDetail result={open} outsideFilter={!shown.includes(open)} onReviewed={() => review(open)} />
          ) : queue.length > 0 ? (
            <div className="grid h-full place-items-center p-6">
              <EmptyState icon={<FlaskConical />} title="Choose a result to review it" description="The queue on the left lists every result the lab sent." />
            </div>
          ) : null}
        </SplitLayout>
      </div>
    </ClinicShell>
  )
}
