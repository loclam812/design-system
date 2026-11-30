import { Separator } from 'design-system'

export default function Orientations() {
  return (
    <div className="grid gap-6">
      <div className="grid w-72 gap-3 text-body">
        <span>Patients</span>
        <Separator />
        <span>Appointments</span>
      </div>
      <div className="flex items-center gap-3 text-body">
        <span>Day</span>
        <Separator orientation="vertical" />
        <span>Week</span>
        <Separator orientation="vertical" />
        <span>Month</span>
      </div>
    </div>
  )
}
