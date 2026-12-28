import { HeatMap } from 'baseplate-ui'

const days = ['Mon', 'Tue', 'Wed']
const hours = ['8', '10', '12', '14', '16', '18']
const spike = [[4, 9, 12, 8, 6, 2], [6, 11, 15, 212, 7, 3], [3, 8, 14, 10, 5, 1]]

export default function HeatGaps() {
  return (
    <div className="grid gap-8 p-4 md:grid-cols-2">
      <div className="grid content-start gap-2">
        <p className="text-small font-medium">Some cells have no data</p>
        <HeatMap title="Calls with gaps" rows={days} columns={hours} maps={[{ values: [[0, 3, 6, null, null, 12], [2, 9, 15, 11, 6, 3], [1, 4, null, 8, 5, 0]] }]} />
      </div>
      <div className="grid content-start gap-2">
        <p className="text-small font-medium">One value far above the rest</p>
        <HeatMap title="Calls with one peak" rows={days} columns={hours} maps={[{ values: spike }]} />
      </div>
      <div className="grid content-start gap-2">
        <p className="text-small font-medium">The same with the top fixed at 40</p>
        <HeatMap title="Calls with a fixed top" rows={days} columns={hours} maps={[{ values: spike }]} max={40} />
      </div>
      <div className="grid content-start gap-2">
        <p className="text-small font-medium">Low counts</p>
        <HeatMap title="Low counts" rows={days} columns={hours} maps={[{ values: [[0, 1, 2, 1, 0, 0], [1, 2, 3, 2, 1, 0], [0, 0, 1, 1, 0, 0]] }]} />
      </div>
      <div className="grid content-start gap-2">
        <p className="text-small font-medium">Every cell zero</p>
        <HeatMap title="Nothing yet" rows={days} columns={hours} maps={[{ values: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]] }]} />
      </div>
    </div>
  )
}
