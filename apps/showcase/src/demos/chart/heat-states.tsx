import { HeatMap } from 'baseplate-ui'

const rows = ['Mon', 'Tue']
const columns = ['8', '10', '12']
const values = [[1, 2, 3], [3, 2, 1]]
const nothing = [[null, null, null], [null, null, null]]

export default function HeatStates() {
  return (
    <div className="grid gap-8 p-4 md:grid-cols-2">
      <HeatMap title="Loading map" rows={rows} columns={columns} maps={[{ values }]} loading />
      <HeatMap title="Failed map" rows={rows} columns={columns} maps={[{ values }]} error onRetry={() => {}} />
      <HeatMap title="Empty map" rows={rows} columns={columns} maps={[{ values: nothing }]} />
      <HeatMap title="One week without data" rows={rows} columns={columns} maps={[{ name: 'This week', values }, { name: 'Last week', values: nothing }]} />
    </div>
  )
}
