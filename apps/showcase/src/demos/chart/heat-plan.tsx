import { Card, CardContent, CardHeader, CardTitle, HeatMap } from 'baseplate-ui'

const plan = (
  <>
    <path d="M4 4H416V252H4Z" />
    <path d="M280 4V96M280 140V252" />
    <path d="M280 128H340M380 128H416" />
    <path d="M24 24H120V60H24ZM4 180H90V252" />
    <circle cx="200" cy="190" r="28" />
  </>
)

export default function HeatPlan() {
  return (
    <div className="p-4">
      <Card>
        <CardHeader><CardTitle>Where people wait</CardTitle></CardHeader>
        <CardContent>
          <HeatMap
            title="Where people wait"
            rows={['Entrance side', 'Middle, upper', 'Middle, lower', 'Window side']}
            columns={['West 1', 'West 2', 'West 3', 'West 4', 'East 1', 'East 2']}
            maps={[{ values: [[6, 14, 22, 9, 0, 0], [11, 28, 37, 18, 2, null], [8, 25, 33, 12, 0, 4], [0, 7, 10, 3, null, 0]] }]}
            drawing={{ width: 420, height: 256, shapes: plan }}
            unit="min"
          />
        </CardContent>
      </Card>
    </div>
  )
}
