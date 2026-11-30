import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from 'design-system'

export default function Grouped() {
  return (
    <Select>
      <SelectTrigger className="w-72" aria-label="Appointment type"><SelectValue placeholder="Appointment type" /></SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>In person</SelectLabel>
          <SelectItem value="checkup">General check-up</SelectItem>
          <SelectItem value="blood">Blood test</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Remote</SelectLabel>
          <SelectItem value="video">Video consultation</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
