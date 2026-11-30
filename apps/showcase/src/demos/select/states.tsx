import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'design-system'

export default function States() {
  return (
    <div className="grid w-72 gap-3">
      <Select>
        <SelectTrigger aria-label="Doctor" aria-invalid><SelectValue placeholder="Invalid: choose a doctor" /></SelectTrigger>
        <SelectContent><SelectItem value="becker">Dr. Lukas Becker</SelectItem></SelectContent>
      </Select>
      <Select disabled defaultValue="becker">
        <SelectTrigger aria-label="Doctor (disabled)"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="becker">Dr. Lukas Becker</SelectItem></SelectContent>
      </Select>
    </div>
  )
}
