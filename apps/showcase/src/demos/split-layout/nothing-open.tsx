import { EmptyState, SplitLayout, SplitList, SplitListItem } from 'design-system'
import { FlaskConical } from 'lucide-react'

export default function NothingOpen() {
  return (
    <SplitLayout
      listLabel="Lab results"
      detailOpen={false}
      listHeader={<p className="font-display text-h2 font-semibold">Lab results · 2</p>}
      list={
        <SplitList>
          <SplitListItem href="#r1" title="Ana Weber" meta="Fasting glucose · 08:10" />
          <SplitListItem href="#r2" title="Jonas Keller" meta="Blood count · 07:52" />
        </SplitList>
      }
    >
      <div className="grid h-full place-items-center p-6">
        <EmptyState icon={<FlaskConical />} title="Choose a result to review it" description="The queue lists every result the lab sent." />
      </div>
    </SplitLayout>
  )
}
