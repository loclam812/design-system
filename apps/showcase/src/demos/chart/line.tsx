import { LineChart } from 'design-system'

const labels = ['Nov 18', 'Nov 19', 'Nov 20', 'Nov 21', 'Nov 22', 'Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29', 'Nov 30', 'Dec 1']
const euros = (value: number) => `€ ${value.toLocaleString('en-US')}`

export default function Line() {
  return (
    <div className="p-4">
      <LineChart
        title="Revenue, last 14 days"
        labels={labels}
        series={[
          { name: 'This year', values: [3120, 3480, 2950, 3710, 4020, null, null, 3390, 3650, 3880, 4410, 2520, 2100, 4280] },
          { name: 'Last year', values: [2890, 3010, 2760, 3200, 3350, 2050, 1720, 2980, 3140, 3300, 3520, 2240, 1880, 3820] },
        ]}
        formatValue={euros}
        labelHeading="Day"
      />
      <p className="mt-2 text-small text-fg-muted">This year has no data for Nov 23 and 24: the line breaks instead of dropping to zero.</p>
    </div>
  )
}
