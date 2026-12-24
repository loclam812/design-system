import { BarChart, LineChart } from 'baseplate-ui'

const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function Series() {
  return (
    <div className="grid gap-6 p-4">
      <BarChart
        title="Net change by region"
        labelHeading="Region"
        valueHeading="Change"
        data={[
          { label: 'North', value: 12 },
          { label: 'East', value: 5 },
          { label: 'West', value: -3 },
          { label: 'South', value: -8 },
        ]}
      />
      <LineChart
        title="Visits by channel"
        labels={labels}
        series={[
          { name: 'Web', values: [42, 48, 45, 51, 56, 38, 35] },
          { name: 'Phone', values: [31, 33, null, 36, 34, 22, 20] },
          { name: 'Walk-in', values: [18, 22, 24, 21, 26, 30, 28] },
          { name: 'Referral', values: [6, 8, 7, 11, null, 9, null] },
        ]}
        labelHeading="Day"
      />
    </div>
  )
}
