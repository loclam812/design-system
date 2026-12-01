import {
  Alert, AlertDescription, AlertTitle, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, Card,
  CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, PageColumns, DetailLayout, PageHeader,
  PageHeaderMeta, Tabs, TabsContent, TabsList, TabsTrigger,
} from 'design-system'

export default function Detail() {
  return (
    <DetailLayout
      header={
        <PageHeader
          headingLevel={3}
          breadcrumb={
            <Breadcrumb>
              <BreadcrumbItem><BreadcrumbLink href="#orders">Orders</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbItem><BreadcrumbPage>Order 1042</BreadcrumbPage></BreadcrumbItem>
            </Breadcrumb>
          }
          title="Order 1042"
          meta={<PageHeaderMeta><span>Lab supplies</span><Badge variant="warning">Overdue</Badge></PageHeaderMeta>}
          actions={<Button>Record payment</Button>}
        />
      }
      alerts={
        <>
          <Alert variant="warning">
            <AlertTitle>Payment overdue</AlertTitle>
            <AlertDescription>The invoice was due on Nov 15. A reminder went out on Nov 22.</AlertDescription>
          </Alert>
          <Alert variant="warning">
            <AlertTitle>Cold chain</AlertTitle>
            <AlertDescription>Two items must stay below 8 °C. Store them before signing the delivery.</AlertDescription>
          </Alert>
        </>
      }
    >
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <PageColumns
            aside={
              <Card>
                <CardHeader><CardTitle headingLevel={4}>Summary</CardTitle></CardHeader>
                <CardContent>
                  <DescriptionList>
                    <DescriptionItem label="Supplier">MedLab GmbH</DescriptionItem>
                    <DescriptionItem label="Total">€ 412.80</DescriptionItem>
                  </DescriptionList>
                </CardContent>
              </Card>
            }
          >
            <Card>
              <CardHeader><CardTitle headingLevel={4}>Items</CardTitle></CardHeader>
              <CardContent>Vaccine vials ×20, sample tubes ×200, gloves ×10 boxes.</CardContent>
            </Card>
          </PageColumns>
        </TabsContent>
        <TabsContent value="history">
          <Card>
            <CardHeader><CardTitle headingLevel={4}>History</CardTitle></CardHeader>
            <CardContent>Ordered Nov 1, delivered Nov 8, invoiced Nov 8.</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}
