import { LineChart } from 'design-system'

const labels = ['Mon', 'Tue', 'Wed']

export default function States() {
  return (
    <div className="grid gap-8 p-4 md:grid-cols-3">
      <LineChart title="Loading" labels={labels} series={[{ name: 'Visits', values: [1, 2, 3] }]} loading />
      <LineChart title="Error" labels={labels} series={[{ name: 'Visits', values: [1, 2, 3] }]} error onRetry={() => {}} />
      <LineChart title="Empty" labels={labels} series={[{ name: 'Visits', values: [null, null, null] }]} />
    </div>
  )
}
