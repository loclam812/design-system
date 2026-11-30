import { Tabs, TabsContent, TabsList, TabsTrigger } from 'design-system'

export default function Patient() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Patient">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="visits">Visits</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
        <TabsTrigger value="billing" disabled>Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview of the patient.</TabsContent>
      <TabsContent value="visits">Past and upcoming visits.</TabsContent>
      <TabsContent value="documents">Referral letters and results.</TabsContent>
    </Tabs>
  )
}
