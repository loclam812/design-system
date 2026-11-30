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
  DescriptionItem,
  DescriptionList,
  DetailColumns,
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
  toast,
} from 'design-system'
import { FileText } from 'lucide-react'
import { ClinicShell } from '../_shared/clinic-shell'
import { documents, medications, patient, visits, vitals } from './data'

export function PatientRecordExample() {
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
            <DetailColumns
              aside={
                <Card>
                  <CardHeader>
                    <CardTitle>Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DescriptionList>
                      <DescriptionItem label="Born">{patient.born}</DescriptionItem>
                      <DescriptionItem label="Doctor">{patient.doctor}</DescriptionItem>
                      <DescriptionItem label="Next visit">{patient.next}</DescriptionItem>
                      <DescriptionItem label="Phone">{patient.phone}</DescriptionItem>
                      <DescriptionItem label="Email">{patient.email}</DescriptionItem>
                    </DescriptionList>
                  </CardContent>
                </Card>
              }
            >
              <Card>
                <CardHeader>
                  <CardTitle>Latest vitals</CardTitle>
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
                  <CardTitle>Current medication</CardTitle>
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
            </DetailColumns>
          </TabsContent>
          <TabsContent value="visits">
            <Table aria-label="Visits">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visits.map((v) => (
                  <TableRow key={v.date}>
                    <TableCell>{v.date}</TableCell>
                    <TableCell>{v.type}</TableCell>
                    <TableCell>{v.doctor}</TableCell>
                    <TableCell><span className="text-fg-muted">{v.summary}</span></TableCell>
                    <TableCell>
                      <Badge variant={v.status === 'Upcoming' ? 'primary' : 'success'}>{v.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="documents">
            {documents.length === 0 ? (
              <EmptyState icon={<FileText />} title="No documents yet" description="Lab reports and referrals appear here once they are uploaded." />
            ) : (
              <Table aria-label="Documents">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Kind</TableHead>
                    <TableHead>Added</TableHead>
                    <TableHead>Size</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((d) => (
                    <TableRow key={d.name}>
                      <TableCell><span className="font-medium">{d.name}</span></TableCell>
                      <TableCell>{d.kind}</TableCell>
                      <TableCell>{d.added}</TableCell>
                      <TableCell>{d.size}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TabsContent>
        </Tabs>
      </DetailLayout>
    </ClinicShell>
  )
}
