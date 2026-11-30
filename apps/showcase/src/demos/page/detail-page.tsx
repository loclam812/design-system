import {
  Alert, AlertDescription, AlertTitle, Avatar, AvatarFallback, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, Button, Card, CardContent, CardHeader, CardTitle, Page, PageHeader, PageHeaderMeta,
  Tabs, TabsContent, TabsList, TabsTrigger,
} from 'design-system'
import { AlertTriangle } from 'lucide-react'

export default function DetailPage() {
  return (
    <Page>
      <PageHeader
        headingLevel={3}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbItem><BreadcrumbLink href="#patients">Patients</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbItem><BreadcrumbPage>Ana Weber</BreadcrumbPage></BreadcrumbItem>
          </Breadcrumb>
        }
        leading={<Avatar size="lg"><AvatarFallback>Ana Weber</AvatarFallback></Avatar>}
        title="Ana Weber"
        meta={
          <PageHeaderMeta>
            <span>P-4471</span>
            <span aria-hidden>·</span>
            <span>TK 1048822</span>
            <Badge variant="success">Active</Badge>
          </PageHeaderMeta>
        }
        secondaryActions={[{ label: 'Print summary', onSelect: () => {} }]}
        actions={<Button>Book appointment</Button>}
      />
      <Alert variant="warning">
        <AlertTriangle aria-hidden />
        <AlertTitle>Allergies</AlertTitle>
        <AlertDescription>Penicillin, latex. Safety information is never behind a tab.</AlertDescription>
      </Alert>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="visits">Visits</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-4">
          <Card>
            <CardHeader><CardTitle>Recent visits</CardTitle></CardHeader>
            <CardContent>Check-up on Nov 12 with Dr. Hahn. Lab results reviewed on Nov 14.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="visits" className="pt-4">Past and upcoming visits.</TabsContent>
      </Tabs>
    </Page>
  )
}
