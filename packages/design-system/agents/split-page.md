# Split view

Use when people work through many records one after another and act on each, such as a review queue or an inbox.

- Build the page on SplitLayout: the queue in `list` as a SplitList of SplitListItems, its title, count and search in `listHeader`, the open record as children.
- Each row is a link that puts the record in the URL; mark the open one `current`.
- With nothing open, the record pane shows an EmptyState; never open the first row by itself.
- An action that takes the record out of the queue opens the next one, focuses its heading and shows a toast.
- The record pane reads and acts; editing opens a Dialog or the form page. Below 768px one pane shows, with "Back to …" above the record.

`split-page.tsx`:

```tsx
import {
  Badge, Button, Card, CardContent, DescriptionItem, DescriptionList, EmptyState, Page, PageHeader, SplitLayout,
  SplitList, SplitListItem, toast,
} from 'design-system'
import { ArrowLeft, CircleCheck, Inbox } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const referrals = [
  { id: 'f1', patient: 'Ana Weber', from: 'Dr. Lind, cardiology', reason: 'Chest pain on effort', urgent: true },
  { id: 'f2', patient: 'Jonas Keller', from: 'Dr. Ito, dermatology', reason: 'Mole check', urgent: false },
  { id: 'f3', patient: 'Mira Schulz', from: 'Dr. Haas, orthopaedics', reason: 'Knee pain after a fall', urgent: false },
]
type Referral = (typeof referrals)[number]

const readHash = () => decodeURIComponent(window.location.hash.slice(1)) || undefined

function useOpenId() {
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

export default function SplitPage() {
  const [queue, setQueue] = useState(referrals)
  const [openId, select] = useOpenId()
  const [showDetail, setShowDetail] = useState(Boolean(openId))
  const rootRef = useRef<HTMLDivElement>(null)
  const focusNext = useRef<string | undefined>(undefined)
  const open = queue.find((item) => item.id === openId)

  useEffect(() => {
    const selector = focusNext.current
    focusNext.current = undefined
    const target = selector ? rootRef.current?.querySelector<HTMLElement>(selector) : undefined
    if (target && !target.matches('a')) target.setAttribute('tabindex', '-1')
    target?.focus()
  })

  function choose(id: string) {
    select(id)
    setShowDetail(true)
    focusNext.current = '[data-slot=split-layout-detail] h2'
  }

  function accept(item: Referral) {
    const index = queue.indexOf(item)
    const rest = queue.filter((other) => other !== item)
    const next = rest[index] ?? rest[index - 1]
    setQueue(rest)
    select(next?.id)
    setShowDetail(Boolean(next))
    focusNext.current = next ? '[data-slot=split-layout-detail] h2' : '[data-slot=split-layout-list-header] h2'
    toast.success(`Referral for ${item.patient} accepted`)
  }

  return (
    <div ref={rootRef} className="h-full">
      <h1 className="sr-only">Referrals</h1>
      <SplitLayout
        listLabel="Referrals"
        detailOpen={showDetail && Boolean(open)}
        back={
          <Button variant="link" asChild>
            <a
              href="#referrals"
              onClick={(event) => {
                event.preventDefault()
                setShowDetail(false)
                focusNext.current = '[data-slot=split-list-item][aria-current=page]'
              }}
            >
              <ArrowLeft aria-hidden />
              Back to referrals
            </a>
          </Button>
        }
        listHeader={
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-h2 font-semibold">Queue</h2>
            <Badge dot={false}>{queue.length} to triage</Badge>
          </div>
        }
        list={
          queue.length === 0 ? (
            <EmptyState icon={<CircleCheck />} title="All referrals triaged" description="New referrals appear here." />
          ) : (
            <SplitList>
              {queue.map((item) => (
                <SplitListItem
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    choose(item.id)
                  }}
                  current={item.id === openId}
                  title={item.patient}
                  meta={item.from}
                  badge={item.urgent && <Badge variant="danger">Urgent</Badge>}
                />
              ))}
            </SplitList>
          )
        }
      >
        {open ? (
          <Page>
            <PageHeader headingLevel={2} title={open.patient} description={open.from} actions={<Button onClick={() => accept(open)}>Accept</Button>} />
            <Card>
              <CardContent>
                <DescriptionList>
                  <DescriptionItem label="Reason">{open.reason}</DescriptionItem>
                  <DescriptionItem label="Priority">{open.urgent ? 'Urgent' : 'Routine'}</DescriptionItem>
                </DescriptionList>
              </CardContent>
            </Card>
          </Page>
        ) : queue.length > 0 ? (
          <div className="grid h-full place-items-center p-6">
            <EmptyState icon={<Inbox />} title="Choose a referral to triage it" description="The queue lists every open referral." />
          </div>
        ) : null}
      </SplitLayout>
    </div>
  )
}
```
