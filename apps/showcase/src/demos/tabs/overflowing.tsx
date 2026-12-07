import { Tabs, TabsContent, TabsList, TabsTrigger } from 'design-system'

const sections = Array.from({ length: 8 }, (_, i) => `t${i + 1}`)

export default function Overflowing() {
  return (
    <Tabs defaultValue="t1" className="w-72">
      <TabsList aria-label="Many tabs">
        {sections.map((value, i) => <TabsTrigger key={value} value={value}>Section {i + 1}</TabsTrigger>)}
      </TabsList>
      {sections.map((value, i) => <TabsContent key={value} value={value}><p className="text-small text-fg-muted">Content of section {i + 1}.</p></TabsContent>)}
    </Tabs>
  )
}
