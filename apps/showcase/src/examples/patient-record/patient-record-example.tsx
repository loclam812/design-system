import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  type Comment,
  Tag,
  TagGroup,
  CommentThread,
  DescriptionItem,
  DescriptionList,
  PageColumns,
  DetailLayout,
  EmptyState,
  PageHeader,
  PageHeaderMeta,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Timeline,
  toast,
  TreeView,
} from 'baseplate-ui'
import { FileText, Folder } from 'lucide-react'
import { useState } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { documents, medications, patient, visits, vitals } from './data'

const nurse = { name: 'Mira Schulz' }
const careTeamStart: Comment[] = [
  { id: 'k1', author: { name: 'Dr. Hahn' }, at: new Date(2026, 10, 12, 10, 50), body: 'TSH back in range. Keep the dose; recheck in three months.' },
  { id: 'k2', author: nurse, mine: true, at: new Date(2026, 10, 12, 11, 5), body: 'Booked the recheck for February.' },
]

const folders = [...new Set(documents.map((d) => d.kind))]

export function PatientRecordExample() {
  const [careTeam, setCareTeam] = useState(careTeamStart)
  const [folder, setFolder] = useState('all')

  function send(body: string) {
    const comment: Comment = { id: crypto.randomUUID(), author: nurse, mine: true, at: new Date(), body, status: 'sending' }
    setCareTeam((all) => [...all, comment])
    setTimeout(() => setCareTeam((all) => all.map((item) => (item.id === comment.id ? { ...item, status: undefined } : item))), 600)
  }

  return (
    <ClinicShell active="patients">
      <DetailLayout
        header={
          <PageHeader
            breadcrumb={
              <Breadcrumb>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#patients" onClick={(e) => e.preventDefault()}>Patients</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <BreadcrumbPage>{patient.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </Breadcrumb>
            }
            leading={
              <Avatar size="lg">
                <AvatarFallback>{patient.name}</AvatarFallback>
              </Avatar>
            }
            title={patient.name}
            meta={
              <PageHeaderMeta>
                <span>{patient.id}</span>
                <span aria-hidden>·</span>
                <span>{patient.insurance}</span>
                <Badge variant="success">Active</Badge>
              </PageHeaderMeta>
            }
            secondaryActions={[{ label: 'Print summary', onSelect: () => toast('Preparing the summary') }]}
            actions={<Button onClick={() => toast.success('Booking form opened')}>Book appointment</Button>}
          />
        }
        alerts={
          <Alert variant="warning">
            <AlertTitle>Allergies</AlertTitle>
            <AlertDescription>{patient.allergies}. Safety information is never behind a tab.</AlertDescription>
          </Alert>
        }
      >
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="visits">Visits</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <PageColumns
              aside={
                <Card>
                  <CardHeader>
                    <CardTitle headingLevel={2}>Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DescriptionList>
                      <DescriptionItem label="Born">{patient.born}</DescriptionItem>
                      <DescriptionItem label="Doctor">{patient.doctor}</DescriptionItem>
                      <DescriptionItem label="Next visit">{patient.next}</DescriptionItem>
                      <DescriptionItem label="Phone"><bdi>{patient.phone}</bdi></DescriptionItem>
                      <DescriptionItem label="Email">{patient.email}</DescriptionItem>
                    </DescriptionList>
                    <TagGroup aria-label="Care tags" className="mt-4">
                      <Tag id="mornings">Prefers mornings</Tag>
                      <Tag id="interpreter">Interpreter: Polish</Tag>
                      <Tag id="reminders">SMS reminders</Tag>
                    </TagGroup>
                  </CardContent>
                </Card>
              }
            >
              <Card>
                <CardHeader>
                  <CardTitle headingLevel={2}>Latest vitals</CardTitle>
                </CardHeader>
                <CardContent>
                  <DescriptionList layout="stacked" columns={4}>
                    {vitals.map((v) => (
                      <DescriptionItem key={v.label} label={v.label} unit={v.unit}>
                        {v.value}
                      </DescriptionItem>
                    ))}
                  </DescriptionList>
                  <p className="mt-3 text-small text-fg-muted">Measured Nov 12 by Dr. Hahn.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle headingLevel={2}>Current medication</CardTitle>
                </CardHeader>
                <CardContent>
                  <DescriptionList>
                    {medications.map((m) => (
                      <DescriptionItem key={m.name} label={m.name}>
                        {m.schedule}
                      </DescriptionItem>
                    ))}
                  </DescriptionList>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle headingLevel={2}>Care team comments</CardTitle>
                </CardHeader>
                <CardContent>
                  <CommentThread
                    aria-label="Care team comments"
                    comments={careTeam}
                    onSend={send}
                    onEdit={(id, body) => setCareTeam(careTeam.map((item) => (item.id === id ? { ...item, body, edited: true } : item)))}
                    onDelete={(id) => setCareTeam(careTeam.filter((item) => item.id !== id))}
                  />
                </CardContent>
              </Card>
            </PageColumns>
          </TabsContent>
          <TabsContent value="visits">
            <Timeline
              aria-label="Visits"
              events={visits.map((visit) => ({
                id: visit.at.toISOString(),
                kind: 'note',
                at: visit.at,
                title: <><strong>{visit.doctor}</strong> saw the patient for a {visit.type}</>,
                note: visit.summary,
              }))}
            />
          </TabsContent>
          <TabsContent value="documents">
            {documents.length === 0 ? (
              <EmptyState icon={<FileText />} title="No documents yet" description="Lab reports and referrals appear here once they are uploaded." />
            ) : (
              <div className="grid items-start gap-4 @3xl:grid-cols-4">
                <div className="rounded-lg border border-border bg-surface p-1">
                  <TreeView
                    aria-label="Folders"
                    items={[{ id: 'all', label: 'All documents', icon: <Folder aria-hidden />, children: folders.map((kind) => ({ id: kind, label: `${kind}s`, icon: <Folder aria-hidden /> })) }]}
                    selectionMode="single"
                    selected={[folder]}
                    onSelectedChange={([next]) => next && setFolder(next)}
                    defaultExpanded={['all']}
                  />
                </div>
                <Table aria-label={folder === 'all' ? 'Documents' : `Documents: ${folder}`} className="@3xl:col-span-3">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Kind</TableHead>
                      <TableHead>Added</TableHead>
                      <TableHead>Size</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.filter((d) => folder === 'all' || d.kind === folder).map((d) => (
                      <TableRow key={d.name}>
                        <TableCell><span className="font-medium">{d.name}</span></TableCell>
                        <TableCell>{d.kind}</TableCell>
                        <TableCell>{d.added}</TableCell>
                        <TableCell>{d.size}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DetailLayout>
    </ClinicShell>
  )
}
