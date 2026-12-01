import {
  Alert, AlertDescription, AlertTitle, Avatar, AvatarFallback, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, Button, Card, CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, PageColumns,
  DetailLayout, PageHeader, PageHeaderMeta, Tabs, TabsContent, TabsList, TabsTrigger,
} from 'design-system'

export default function DetailPage() {
  return (
    <DetailLayout
      header={
        <PageHeader
          breadcrumb={
            <Breadcrumb>
              <BreadcrumbItem><BreadcrumbLink href="/customers">Customers</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbItem><BreadcrumbPage>Ana Weber</BreadcrumbPage></BreadcrumbItem>
            </Breadcrumb>
          }
          leading={<Avatar size="lg"><AvatarFallback>Ana Weber</AvatarFallback></Avatar>}
          title="Ana Weber"
          meta={
            <PageHeaderMeta>
              <span>C-4471</span>
              <span aria-hidden>·</span>
              <span>Business plan</span>
              <Badge variant="success">Active</Badge>
            </PageHeaderMeta>
          }
          secondaryActions={[{ label: 'Export data', onSelect: () => {} }]}
          actions={<Button>New order</Button>}
        />
      }
      alerts={
        <Alert variant="warning">
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>The last invoice was declined. Check the card on file before the next renewal.</AlertDescription>
        </Alert>
      }
    >
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <PageColumns
            aside={
              <Card>
                <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                <CardContent>
                  <DescriptionList>
                    <DescriptionItem label="Customer since">Mar 4, 2021</DescriptionItem>
                    <DescriptionItem label="Account manager">Lena Hahn</DescriptionItem>
                  </DescriptionList>
                </CardContent>
              </Card>
            }
          >
            <Card>
              <CardHeader><CardTitle>Recent orders</CardTitle></CardHeader>
              <CardContent>Order ORD-1031 on Nov 12. Refund for order ORD-1024 issued on Nov 14.</CardContent>
            </Card>
          </PageColumns>
        </TabsContent>
        <TabsContent value="orders">
          <Card>
            <CardHeader><CardTitle>Order history</CardTitle></CardHeader>
            <CardContent>Past and open orders.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
            <CardContent>Invoices, contracts and signed forms.</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}
