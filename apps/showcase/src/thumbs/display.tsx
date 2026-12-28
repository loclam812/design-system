import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertDescription, AlertTitle, Avatar,
  AvatarFallback, AvatarGroup, Badge, BarChart, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, CommentThread,
  DescriptionItem, DescriptionList,
  EmptyState, FilterBar, List, ListItem, MediaThumbnail, Meter, Slider, Tag, TagGroup, FilterMultiSelect, FilterSelect, ScrollArea, Separator, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Timeline, TreeView,
} from 'baseplate-ui'
import { CalendarDays, Plus } from 'lucide-react'

export function TableThumb() {
  const rows = [['08:30', 'Ana Weber', 'Check-up'], ['09:00', 'Jonas Keller', 'Follow-up'], ['09:30', 'Mira Schulz', 'Vaccination']]
  return (
    <div className="w-72">
      <Table aria-label="Appointments">
        <TableHeader>
          <TableRow><TableHead sort="ascending" onSort={() => {}}>Time</TableHead><TableHead>Patient</TableHead><TableHead>Type</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([time, patient, type]) => (
            <TableRow key={time}><TableCell numeric className="text-start">{time}</TableCell><TableCell>{patient}</TableCell><TableCell>{type}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function CardThumb() {
  return (
    <Card className="w-64">
      <CardHeader><CardTitle>Anna Meyer</CardTitle><CardDescription>Next visit Monday, 09:30</CardDescription></CardHeader>
      <CardContent className="text-body">Follow-up after the knee operation.</CardContent>
      <CardFooter className="justify-end"><Button size="sm" variant="outline">Reschedule</Button><Button size="sm">Open</Button></CardFooter>
    </Card>
  )
}

export function BadgeThumb() {
  return (
    <div className="flex max-w-60 flex-wrap justify-center gap-2">
      <Badge>Draft</Badge>
      <Badge variant="primary">New</Badge>
      <Badge variant="success">Approved</Badge>
      <Badge variant="warning">In review</Badge>
      <Badge variant="danger">Rejected</Badge>
    </div>
  )
}

export function AvatarThumb() {
  return (
    <div className="grid justify-items-center gap-4">
      <div className="flex items-center gap-3">
        <Avatar size="sm"><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarFallback>Anna Meyer</AvatarFallback></Avatar>
      </div>
      <AvatarGroup>
        <Avatar><AvatarFallback>AM</AvatarFallback></Avatar>
        <Avatar tone="success"><AvatarFallback>BK</AvatarFallback></Avatar>
        <Avatar tone="warning"><AvatarFallback>CL</AvatarFallback></Avatar>
      </AvatarGroup>
    </div>
  )
}

export function AlertThumb() {
  return (
    <div className="grid w-72 gap-2">
      <Alert variant="info"><AlertTitle>Heads up</AlertTitle><AlertDescription>The schedule syncs every 5 minutes.</AlertDescription></Alert>
      <Alert variant="warning"><AlertTitle>Review needed</AlertTitle><AlertDescription>2 referrals have no recipient.</AlertDescription></Alert>
    </div>
  )
}

export function EmptyStateThumb() {
  return (
    <EmptyState
      className="w-72 border-0 p-0"
      icon={<CalendarDays />}
      title="No appointments yet"
      description="Booked appointments appear here."
      action={<Button size="sm"><Plus />Book appointment</Button>}
    />
  )
}

export function AccordionThumb() {
  return (
    <Accordion type="multiple" defaultValue={['allergies']} className="w-64">
      <AccordionItem value="allergies"><AccordionTrigger>Allergies</AccordionTrigger><AccordionContent>Penicillin, latex.</AccordionContent></AccordionItem>
      <AccordionItem value="medication"><AccordionTrigger>Medication</AccordionTrigger><AccordionContent>Ibuprofen 400 mg.</AccordionContent></AccordionItem>
    </Accordion>
  )
}

export function SeparatorThumb() {
  return (
    <div className="grid w-56 gap-3 text-body">
      <span>Patients</span>
      <Separator />
      <div className="flex h-5 items-center gap-3"><span>Day</span><Separator orientation="vertical" /><span>Week</span><Separator orientation="vertical" /><span>Month</span></div>
    </div>
  )
}

export function ScrollAreaThumb() {
  return (
    <ScrollArea aria-label="Visit history" className="max-h-36 w-60">
      <ul>
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i} className="flex justify-between border-b border-border px-3 py-2 text-body last:border-b-0">
            Visit {10 - i}<span className="tabular-nums text-fg-muted">{String(i + 1).padStart(2, '0')} Oct</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}

export function SkeletonThumb() {
  return (
    <div className="grid w-64 gap-3 rounded-lg border border-border bg-surface p-4">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton />
      <Skeleton className="w-5/6" />
    </div>
  )
}

export function DescriptionListThumb() {
  return (
    <Card className="w-64">
      <CardContent>
        <DescriptionList>
          <DescriptionItem label="Born">12.03.1985</DescriptionItem>
          <DescriptionItem label="Doctor">Dr. Weber</DescriptionItem>
          <DescriptionItem label="Phone"><bdi>+49 30 1234567</bdi></DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  )
}

export function TimelineThumb() {
  const now = new Date(2026, 11, 1, 15, 0)
  return (
    <div className="w-64 rounded-lg border border-border bg-surface p-4">
      <Timeline
        aria-label="Activity"
        now={now}
        events={[
          { id: '1', kind: 'change', at: new Date(2026, 11, 1, 14, 5), title: <><strong>Lena</strong> changed the plan</>, change: { from: 'Starter', to: 'Business' } },
          { id: '2', kind: 'status', at: new Date(2026, 11, 1, 9, 41), title: 'Invoice paid', badge: <Badge variant="success">Paid</Badge> },
        ]}
      />
    </div>
  )
}

export function FilterBarThumb() {
  return (
    <div className="w-80 rounded-lg border border-border bg-surface p-4">
      <FilterBar onClearAll={() => {}}>
        <FilterSelect label="Status" options={[{ value: 'shipped', label: 'Shipped' }]} value="shipped" onValueChange={() => {}} />
        <FilterMultiSelect label="Category" options={[]} value={[]} onValueChange={() => {}} />
      </FilterBar>
    </div>
  )
}

export function CommentThreadThumb() {
  const now = new Date(2026, 11, 2, 16, 0)
  return (
    <div className="w-72 rounded-lg border border-border bg-surface p-4">
      <CommentThread
        aria-label="Comments"
        now={now}
        onSend={() => {}}
        comments={[
          { id: '1', author: { name: 'Lena Hahn' }, at: new Date(2026, 11, 2, 9, 41), body: 'Can someone ask for the order number?' },
          { id: '2', author: { name: 'Sara Lind' }, mine: true, at: new Date(2026, 11, 2, 10, 5), body: 'Asked just now.' },
        ]}
      />
    </div>
  )
}

export function ChartThumb() {
  return (
    <div className="w-64 rounded-lg border border-border bg-surface p-4">
      <BarChart title="Orders by status" data={[{ label: 'Paid', value: 41 }, { label: 'Shipped', value: 33 }, { label: 'Pending', value: 18 }]} />
    </div>
  )
}

export function TagThumb() {
  return (
    <div className="w-60">
      <TagGroup aria-label="Customer tags" onRemove={() => {}}>
        <Tag id="a">Wholesale</Tag>
        <Tag id="b">Newsletter</Tag>
        <Tag id="c">Net 30</Tag>
      </TagGroup>
    </div>
  )
}

export function ListThumb() {
  return (
    <div className="w-64 rounded-lg border border-border bg-surface">
      <List aria-label="To review">
        <ListItem id="a" title="Returns" description="Waiting for a decision" trailing="7" />
        <ListItem id="b" title="Reviews to answer" description="Older than two days" trailing="2" />
      </List>
    </div>
  )
}

export function MediaThumbnailThumb() {
  return (
    <div className="grid w-64 grid-cols-2 gap-3">
      <MediaThumbnail src="/media/bench.svg" play text="26 s" title="Set up" />
      <MediaThumbnail status="processing" title="Cleaning" />
    </div>
  )
}

export function VideoPlayerThumb() {
  return (
    <div className="grid w-56 gap-2">
      <MediaThumbnail src="/media/clip.jpg" play text="12 s" />
      <Slider aria-label="Position" value={[40]} marks={[{ value: 15 }, { value: 35, end: 60, current: true }, { value: 80 }]} />
    </div>
  )
}

export function MeterThumb() {
  return (
    <div className="grid w-56 gap-3">
      <Meter label="Morning" value={29} max={64} detail="29 of 64" />
      <Meter label="Evening" value={null} reason="Not enough data" />
    </div>
  )
}

export function TreeViewThumb() {
  return (
    <div className="w-56 rounded-lg border border-border bg-surface p-1">
      <TreeView
        aria-label="Folders"
        selectionMode="single"
        defaultSelected={['labs']}
        defaultExpanded={['docs']}
        items={[{ id: 'docs', label: 'Documents', children: [{ id: 'labs', label: 'Lab reports' }, { id: 'letters', label: 'Letters' }] }, { id: 'images', label: 'Images', hasChildren: true }]}
      />
    </div>
  )
}
