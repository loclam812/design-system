import { Tabs, TabsContent, TabsList, TabsTrigger } from 'baseplate-ui'

export default function DisabledActive() {
  return (
    <Tabs defaultValue="billing">
      <TabsList aria-label="Account, billing closed">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="billing" disabled>Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Name and contact details.</TabsContent>
      <TabsContent value="billing">Billing is closed while the account is reviewed.</TabsContent>
    </Tabs>
  )
}
