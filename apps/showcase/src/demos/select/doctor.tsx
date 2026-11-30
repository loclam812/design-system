import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'design-system'

export default function Doctor() {
  return (
    <div className="grid w-72 gap-1.5">
      <span id="doctor-label" className="text-small font-medium">Doctor</span>
      <Select>
        <SelectTrigger aria-labelledby="doctor-label">
          <SelectValue placeholder="Choose a doctor" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          <SelectItem value="nguyen">Dr. Linh Nguyen</SelectItem>
          <SelectItem value="klein" disabled>Dr. Sarah Klein · on leave</SelectItem>
          <SelectItem value="tran">Dr. Minh Tran</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
