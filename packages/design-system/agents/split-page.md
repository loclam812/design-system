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
  Alert, AlertDescription, Badge, type Comment, CommentThread, Button, Card, CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, EmptyState, Page, PageHeader, SplitLayout,
  FilterBar, FilterSelect, SplitList, SplitListItem, Timeline, type TimelineEvent, toast, Link,
} from 'baseplate-ui'
import { ArrowLeft, CircleCheck, Inbox } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const tickets = [
  { id: 't1', customer: 'Ana Weber', subject: 'Charged twice for one order', message: 'My card shows two payments for order ORD-1021.', urgent: true },
  { id: 't2', customer: 'Jonas Keller', subject: 'Change delivery address', message: 'Please send order ORD-1022 to my office instead.', urgent: false },
  { id: 't3', customer: 'Mira Schulz', subject: 'Invoice for my company', message: 'I need an invoice with our VAT number.', urgent: false },
]
type Ticket = (typeof tickets)[number]

const sara = { name: 'Sara Lind' }

const mapComments = (list: Comment[], id: string, change: (comment: Comment) => Comment | null): Comment[] =>
  list.flatMap((comment) => {
    const next = comment.id === id ? change(comment) : { ...comment, replies: comment.replies && mapComments(comment.replies, id, change) }
    return next ? [next] : []
  })

const firstDiscussion = (ticket: Ticket): Comment[] => [
  {
    id: `${ticket.id}-c1`,
    author: { name: 'Tom Berg' },
    at: today(9, 25),
    body: `Sara, can you take this one? ${ticket.customer} wrote twice already.`,
    replies: [{ id: `${ticket.id}-c2`, author: sara, mine: true, at: today(9, 31), body: 'On it.' }],
  },
]

const priorities = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'routine', label: 'Routine' },
]

const today = (hours: number, minutes: number) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

const ticketHistory = (ticket: Ticket): TimelineEvent[] => [
  { id: `${ticket.id}-assigned`, kind: 'change', at: today(9, 20), title: <><strong>Tom Berg</strong> reassigned the ticket</>, change: { from: 'Tom Berg', to: 'Sara Lind' } },
  { id: `${ticket.id}-opened`, kind: 'system', at: today(9, 14), title: `Ticket opened from an email by ${ticket.customer}` },
]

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
  const [queue, setQueue] = useState(tickets)
  const [openId, select] = useOpenId()
  const [showDetail, setShowDetail] = useState(Boolean(openId))
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const focusNext = useRef<string | undefined>(undefined)
  const [priority, setPriority] = useState<string>()
  const [query, setQuery] = useState('')
  const [discussions, setDiscussions] = useState<Record<string, Comment[]>>({})
  const shown = queue.filter(
    (item) => (priority === undefined || (priority === 'urgent') === item.urgent) && item.customer.toLowerCase().includes(query.trim().toLowerCase()),
  )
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

  const discussion = open ? (discussions[open.id] ?? firstDiscussion(open)) : []
  const changeDiscussion = (next: Comment[]) => open && setDiscussions((all) => ({ ...all, [open.id]: next }))

  function send(body: string, parentId?: string) {
    const comment: Comment = { id: crypto.randomUUID(), author: sara, mine: true, at: new Date(), body, status: 'sending' }
    changeDiscussion(parentId ? mapComments(discussion, parentId, (parent) => ({ ...parent, replies: [...(parent.replies ?? []), comment] })) : [...discussion, comment])
    setTimeout(() => {
      if (!open) return
      setDiscussions((all) => ({ ...all, [open.id]: mapComments(all[open.id] ?? [], comment.id, (sent) => ({ ...sent, status: undefined })) }))
    }, 600)
  }

  function resolve(item: Ticket) {
    const index = shown.indexOf(item)
    const rest = shown.filter((other) => other !== item)
    const next = index === -1 ? rest[0] : (rest[index] ?? rest[index - 1])
    setQueue(queue.filter((other) => other !== item))
    select(next?.id)
    setShowDetail(Boolean(next))
    focusNext.current = next ? '[data-slot=split-layout-detail] h2' : '[data-slot=split-layout-list-header] h2'
    toast.success(`Ticket from ${item.customer} resolved`)
  }

  return (
    <div ref={rootRef} className="h-full">
      <h1 className="sr-only">Support inbox</h1>
      <SplitLayout
        listLabel="Support inbox"
        detailOpen={showDetail && Boolean(open)}
        back={
          <Link
              href="#inbox"
              onClick={(event) => {
                event.preventDefault()
                setShowDetail(false)
                focusNext.current = '[data-slot=split-list-item][aria-current=page]'
              }}
            >
              <ArrowLeft aria-hidden />
              Back to inbox
            </Link>
        }
        listHeader={
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-h2 font-semibold">Queue</h2>
              <Badge dot={false}>{queue.length} open</Badge>
            </div>
            {queue.length > 0 && (
              <FilterBar
                searchLabel="Search tickets"
                searchPlaceholder="Customer"
                searchRef={searchRef}
                searchValue={query}
                onSearchChange={setQuery}
                onClearAll={() => {
                  setPriority(undefined)
                  setQuery('')
                }}
                results={shown.length}
              >
                <FilterSelect label="Priority" options={priorities} value={priority} onValueChange={setPriority} />
              </FilterBar>
            )}
          </div>
        }
        list={
          queue.length === 0 ? (
            <EmptyState icon={<CircleCheck />} title="All tickets resolved" description="New tickets appear here." />
          ) : shown.length === 0 ? (
            <EmptyState
              icon={<Inbox />}
              title="No tickets match this filter"
              description="Other tickets are still open."
              action={<Button size="sm" variant="outline" onClick={() => {
                setPriority(undefined)
                setQuery('')
                searchRef.current?.focus()
              }}>Clear filter</Button>}
            />
          ) : (
            <SplitList>
              {shown.map((item) => (
                <SplitListItem
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    choose(item.id)
                  }}
                  current={item.id === openId}
                  title={item.customer}
                  meta={item.subject}
                  badge={item.urgent && <Badge variant="danger">Urgent</Badge>}
                />
              ))}
            </SplitList>
          )
        }
      >
        {open ? (
          <Page>
            {!shown.includes(open) && (
              <Alert>
                <AlertDescription>The search or filter hides this ticket from the list.</AlertDescription>
              </Alert>
            )}
            <PageHeader headingLevel={2} title={open.subject} description={open.customer} actions={<Button onClick={() => resolve(open)}>Resolve</Button>} />
            <Card>
              <CardContent>
                <DescriptionList>
                  <DescriptionItem label="Message">{open.message}</DescriptionItem>
                  <DescriptionItem label="Priority">{open.urgent ? 'Urgent' : 'Routine'}</DescriptionItem>
                </DescriptionList>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>History</CardTitle></CardHeader>
              <CardContent><Timeline aria-label="Ticket history" events={ticketHistory(open)} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Internal discussion</CardTitle></CardHeader>
              <CardContent>
                <CommentThread
                  aria-label="Internal discussion"
                  comments={discussion}
                  onSend={send}
                  onEdit={(id, body) => changeDiscussion(mapComments(discussion, id, (comment) => ({ ...comment, body, edited: true })))}
                  onDelete={(id) => changeDiscussion(mapComments(discussion, id, (comment) => (comment.replies?.length ? { ...comment, deleted: true } : null)))}
                />
              </CardContent>
            </Card>
          </Page>
        ) : queue.length > 0 ? (
          <div className="grid h-full place-items-center p-6">
            <EmptyState icon={<Inbox />} title="Choose a ticket to answer it" description="The inbox lists every open ticket." />
          </div>
        ) : null}
      </SplitLayout>
    </div>
  )
}
```
