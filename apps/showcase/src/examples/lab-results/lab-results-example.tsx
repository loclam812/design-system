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
import { ArrowLeft, CircleCheck, FlaskConical, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { flagLabel, type LabResult, results } from './data'

function ResultDetail({ result, onReviewed }: { result: LabResult; onReviewed: () => void }) {
  return (
    <Page>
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
  const [openId, setOpenId] = useState<string>()
  const [query, setQuery] = useState('')
  const detailRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  const open = queue.find((result) => result.id === openId)
  const shown = queue.filter((result) => result.patient.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const heading = detailRef.current?.querySelector<HTMLElement>('h2')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [openId])

  function review(result: LabResult) {
    const index = queue.indexOf(result)
    const rest = queue.filter((item) => item !== result)
    const next = rest[index] ?? rest[index - 1]
    setQueue(rest)
    moved.current = Boolean(next)
    setOpenId(next?.id)
    toast.success(`${result.test} for ${result.patient} marked reviewed`)
  }

  return (
    <ClinicShell active="lab-results">
      <SplitLayout
        listLabel="Lab results"
        detailOpen={Boolean(open)}
        back={
          <Button variant="link" asChild>
            <a
              href="#results"
              onClick={(event) => {
                event.preventDefault()
                setOpenId(undefined)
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
              <h1 className="font-display text-h2 font-semibold">Lab results</h1>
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
        list={
          queue.length === 0 ? (
            <EmptyState icon={<CircleCheck />} title="All results reviewed" description="New results appear here as the lab sends them." />
          ) : (
            <SplitList>
              {shown.map((result) => (
                <SplitListItem
                  key={result.id}
                  href={`#${result.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    setOpenId(result.id)
                  }}
                  current={result.id === openId}
                  title={result.patient}
                  meta={`${result.test} · ${result.received}`}
                  badge={result.flag !== 'normal' && <Badge variant="warning">{result.flag === 'high' ? 'High' : 'Low'}</Badge>}
                />
              ))}
            </SplitList>
          )
        }
      >
        <div ref={detailRef} className="h-full">
          {open ? (
            <ResultDetail result={open} onReviewed={() => review(open)} />
          ) : queue.length > 0 ? (
            <div className="grid h-full place-items-center p-6">
              <EmptyState icon={<FlaskConical />} title="Choose a result to review it" description="The queue on the left lists every result the lab sent." />
            </div>
          ) : null}
        </div>
      </SplitLayout>
    </ClinicShell>
  )
}
