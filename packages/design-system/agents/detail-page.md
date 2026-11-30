# Detail page

Use when people read and act on one record, such as a patient or an order.

- Open with a PageHeader that has a breadcrumb, a leading Avatar, PageHeaderMeta and one primary action.
- Show safety-critical information in an Alert above the tabs, never inside one.
- Split the rest into Tabs, and put each tab body in a Card.
- Keep the same record identifiers in the header meta that people see in lists.

`detail-page.tsx`:

```tsx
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
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbItem><BreadcrumbLink href="/patients">Patients</BreadcrumbLink></BreadcrumbItem>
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
        <AlertDescription>Penicillin, latex. Check before prescribing or examining.</AlertDescription>
      </Alert>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="visits">Visits</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-4">
          <Card>
            <CardHeader><CardTitle>Recent visits</CardTitle></CardHeader>
            <CardContent>Check-up on Nov 12 with Dr. Hahn. Lab results reviewed on Nov 14.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="visits" className="pt-4">
          <Card>
            <CardHeader><CardTitle>Visit history</CardTitle></CardHeader>
            <CardContent>Past and upcoming visits.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents" className="pt-4">
          <Card>
            <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
            <CardContent>Referrals, lab reports and consent forms.</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Page>
  )
}
```
