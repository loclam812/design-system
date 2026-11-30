import { Tabs, TabsList, TabsTrigger } from 'design-system'

export default function Overflowing() {
  return (
    <Tabs defaultValue="t1" className="w-72">
      <TabsList aria-label="Many tabs">
        {Array.from({ length: 8 }, (_, i) => <TabsTrigger key={i} value={`t${i + 1}`}>Section {i + 1}</TabsTrigger>)}
      </TabsList>
    </Tabs>
  )
}
