import { Badge, Button, Card, CardContent, DescriptionItem, DescriptionList, Page, PageHeader, SplitLayout, SplitList, SplitListItem } from 'design-system'

export default function Queue() {
  return (
    <SplitLayout
      listLabel="Lab results"
      detailOpen
      listHeader={<p className="font-display text-h3 font-semibold">Lab results · 3</p>}
      list={
        <SplitList>
          <SplitListItem href="#r1" current title="Ana Weber" meta="Fasting glucose · 08:10" badge={<Badge variant="warning">High</Badge>} />
          <SplitListItem href="#r2" title="Jonas Keller" meta="Blood count · 07:52" />
          <SplitListItem href="#r3" title="Mira Schulz" meta="HbA1c · 07:44" badge={<Badge variant="warning">High</Badge>} />
        </SplitList>
      }
    >
      <Page>
        <PageHeader headingLevel={3} title="Fasting glucose" description="Ana Weber · received 08:10" actions={<Button>Mark reviewed</Button>} />
        <Card>
          <CardContent>
            <DescriptionList>
              <DescriptionItem label="Value" unit="mg/dL">126</DescriptionItem>
              <DescriptionItem label="Reference range" unit="mg/dL">70–99</DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      </Page>
    </SplitLayout>
  )
}
