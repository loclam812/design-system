import {
  Checkbox,
  Combobox,
  DatePicker,
  DateRangePicker,
  FileUpload,
  Input,
  InputGroup,
  InputGroupAddon,
  MultiSelect,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  TimePicker,
} from 'baseplate-ui'

const options = [{ value: 'a', label: 'Option A' }]

export default function InvalidControls() {
  return (
    <div className="grid w-72 gap-3">
      <Input aria-label="Invalid text" defaultValue="A12" aria-invalid />
      <InputGroup>
        <Input aria-label="Invalid amount" defaultValue="12" aria-invalid />
        <InputGroupAddon>kg</InputGroupAddon>
      </InputGroup>
      <Textarea aria-label="Invalid notes" defaultValue="Too short" aria-invalid />
      <Select>
        <SelectTrigger aria-label="Invalid select" aria-invalid>
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>
      <Combobox aria-label="Invalid combobox" options={options} aria-invalid />
      <MultiSelect aria-label="Invalid multi-select" options={options} aria-invalid />
      <DatePicker aria-label="Invalid date" aria-invalid />
      <DateRangePicker aria-label="Invalid period" aria-invalid />
      <TimePicker aria-label="Invalid time" slots={['09:00']} aria-invalid />
      <Checkbox label="Invalid consent" aria-invalid />
      <RadioGroup aria-label="Invalid choice" aria-invalid>
        <RadioGroupItem value="a" label="Choice A" />
      </RadioGroup>
      <label className="flex items-center gap-2 text-body">
        <Switch aria-invalid /> Invalid setting
      </label>
      <FileUpload label="Invalid upload" onFiles={() => {}} invalid />
    </div>
  )
}
