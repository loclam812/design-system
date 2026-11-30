# Detail page

Use when people read and act on one record, such as a patient or an order.

- Build the page on DetailLayout: a PageHeader with a breadcrumb, a leading Avatar when the record is a person, PageHeaderMeta and one primary action, then the alerts, then Tabs as children.
- Put safety-critical information in the alerts slot, so it sits above the tabs and never inside one.
- Put each tab body in a Card or a Table; split a tab that has a summary into DetailColumns, main first and the summary in `aside`.
- Keep the same record identifiers in the header meta that people see in lists.
- While loading, show Skeletons with a `role="status"` text for screen readers; for not found, forbidden or an error, render a StatePage instead.

`detail-page.tsx`:

```tsx
import {
  Alert, AlertDescription, AlertTitle, Avatar, AvatarFallback, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, Button, Card, CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, DetailColumns,
  DetailLayout, PageHeader, PageHeaderMeta, Tabs, TabsContent, TabsList, TabsTrigger,
} from 'design-system'

export default function DetailPage() {
  return (
    <DetailLayout
      header={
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
      }
      alerts={
        <Alert variant="warning">
          <AlertTitle>Allergies</AlertTitle>
          <AlertDescription>Penicillin, latex. Check before prescribing or examining.</AlertDescription>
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
                <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                <CardContent>
                  <DescriptionList>
                    <DescriptionItem label="Born">Mar 4, 1968</DescriptionItem>
                    <DescriptionItem label="Doctor">Dr. Hahn</DescriptionItem>
                  </DescriptionList>
                </CardContent>
              </Card>
            }
          >
            <Card>
              <CardHeader><CardTitle>Recent visits</CardTitle></CardHeader>
              <CardContent>Check-up on Nov 12 with Dr. Hahn. Lab results reviewed on Nov 14.</CardContent>
            </Card>
          </DetailColumns>
        </TabsContent>
        <TabsContent value="visits">
          <Card>
            <CardHeader><CardTitle>Visit history</CardTitle></CardHeader>
            <CardContent>Past and upcoming visits.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
            <CardContent>Referrals, lab reports and consent forms.</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}
```
