import { HeatMap } from 'baseplate-ui'

const hours = Array.from({ length: 24 }, (_, hour) => String(hour))
const load = (peak: number) => hours.map((_, hour) => Math.max(0, peak - Math.abs(hour - 12) * 3))

export default function HeatRooms() {
  return (
    <div className="p-4">
      <HeatMap
        title="Visitors by room and hour"
        rows={['Behandlungsraum 3 (Erdgeschoss)', 'Wartebereich am Haupteingang', 'Room 1']}
        columns={hours}
        maps={[{ values: [load(30), load(24), load(18)] }]}
        rowHeading="Room"
        columnHeading="Hour"
      />
    </div>
  )
}
