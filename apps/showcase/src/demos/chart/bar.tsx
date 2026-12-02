import { BarChart } from 'design-system'

export default function Bar() {
  return (
    <div className="max-w-md p-4">
      <BarChart
        title="Orders by status"
        labelHeading="Status"
        valueHeading="Orders"
        data={[
          { label: 'Paid', value: 41 },
          { label: 'Shipped', value: 33 },
          { label: 'Pending', value: 18 },
          { label: 'Refunded', value: 5 },
        ]}
      />
    </div>
  )
}
