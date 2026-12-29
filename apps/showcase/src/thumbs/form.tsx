import {
  Badge,
  Button,
  ButtonGroup,
  Calendar,
  Checkbox,
  Field,
  FieldControl,
  FieldGroup,
  FieldLabel,
  FieldMessage,
  FileItem,
  FileList,
  FileUpload,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupIcon,
  NumberInput,
  SearchField,
  OtpInput,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  Spinner,
  SettingRow,
  Stepper,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from 'baseplate-ui'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, Plus, Search, X } from 'lucide-react'

const fakeTrigger = 'flex h-control w-56 items-center justify-between rounded-md border border-border-strong bg-surface px-3 text-body'

function Stack({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid w-56 gap-2.5 ${className}`}>{children}</div>
}

export function ButtonThumb() {
  return (
    <div className="grid justify-items-center gap-2">
      <div className="flex gap-2">
        <Button>Book</Button>
        <Button variant="secondary">Edit</Button>
        <Button variant="outline">Cancel</Button>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost"><Plus />Add</Button>
        <Button variant="danger">Delete</Button>
      </div>
    </div>
  )
}

export function ButtonGroupThumb() {
  return (
    <ButtonGroup aria-label="Calendar navigation">
      <Button variant="outline" iconOnly aria-label="Previous"><ChevronLeft /></Button>
      <Button variant="outline">Today</Button>
      <Button variant="outline" iconOnly aria-label="Next"><ChevronRight /></Button>
    </ButtonGroup>
  )
}

export function FieldThumb() {
  return (
    <FieldGroup orientation="vertical" className="w-56">
      <Field help="As shown on the ID document." required>
        <FieldLabel>Patient name</FieldLabel>
        <FieldControl><Input defaultValue="Anna Weber" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field error="Must be 10 characters.">
        <FieldLabel>Insurance number</FieldLabel>
        <FieldControl><Input defaultValue="A12-3456" /></FieldControl>
        <FieldMessage />
      </Field>
    </FieldGroup>
  )
}

export function LabelThumb() {
  return (
    <Stack className="gap-1.5">
      <Label htmlFor="thumb-label" required>Patient name</Label>
      <Input id="thumb-label" placeholder="e.g. Anna Weber" />
    </Stack>
  )
}

export function InputThumb() {
  return (
    <Stack>
      <Input aria-label="Name" defaultValue="Anna Weber" />
      <Input aria-label="Email" placeholder="name@example.com" />
      <Input aria-label="Insurance" defaultValue="A12-3456" aria-invalid />
    </Stack>
  )
}

export function OtpInputThumb() {
  return <OtpInput aria-label="Code" length={4} defaultValue="48" />
}

export function InputGroupThumb() {
  return (
    <Stack>
      <InputGroup>
        <InputGroupIcon><Search /></InputGroupIcon>
        <Input aria-label="Search" defaultValue="Weber" />
      </InputGroup>
      <InputGroup>
        <Input aria-label="Weight" defaultValue="68.5" />
        <InputGroupAddon>kg</InputGroupAddon>
      </InputGroup>
    </Stack>
  )
}

export function CheckboxThumb() {
  return (
    <div className="grid gap-2.5 text-body">
      <label className="flex items-center gap-2"><Checkbox defaultChecked /> Email reminders</label>
      <label className="flex items-center gap-2"><Checkbox checked="indeterminate" /> Some days</label>
      <label className="flex items-center gap-2"><Checkbox /> SMS reminders</label>
    </div>
  )
}

export function RadioGroupThumb() {
  return (
    <RadioGroup aria-label="Visit type" defaultValue="video">
      <label className="flex items-center gap-2 text-body"><RadioGroupItem value="clinic" /> Clinic visit</label>
      <label className="flex items-center gap-2 text-body"><RadioGroupItem value="video" /> Video call</label>
      <label className="flex items-center gap-2 text-body text-fg-muted"><RadioGroupItem value="home" disabled /> Home visit</label>
    </RadioGroup>
  )
}

export function SettingRowThumb() {
  return (
    <div className="grid w-64">
      <SettingRow title="Reminders" description="Email patients the day before.">
        <FieldControl><Switch defaultChecked /></FieldControl>
      </SettingRow>
      <SettingRow title="Daily summary" description="Email staff at 07:00.">
        <FieldControl><Switch /></FieldControl>
      </SettingRow>
    </div>
  )
}

export function SwitchThumb() {
  return (
    <div className="grid gap-3 text-body">
      <label className="flex items-center justify-between gap-6">Notifications <Switch defaultChecked /></label>
      <label className="flex items-center justify-between gap-6">Dark mode <Switch /></label>
      <label className="flex items-center justify-between gap-6 text-fg-muted">Locked <Switch disabled defaultChecked /></label>
    </div>
  )
}

export function SegmentedControlThumb() {
  return (
    <SegmentedControl aria-label="Calendar view" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}

export function ToggleGroupThumb() {
  return (
    <ToggleGroup aria-label="Opening days" defaultValue={['mon', 'tue', 'thu']}>
      {['Mon', 'Tue', 'Wed', 'Thu'].map((day) => (
        <ToggleGroupItem key={day} value={day.toLowerCase()}>{day}</ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function SelectThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}>Dr. Linh Nguyen <ChevronDown className="size-4 text-fg-muted" /></div>
      <div className="grid gap-0.5 rounded-md border border-border bg-surface p-1 text-body shadow-md">
        <span className="rounded-sm bg-primary-soft px-2 py-1 text-primary-soft-fg">Dr. Linh Nguyen</span>
        <span className="px-2 py-1">Dr. Minh Tran</span>
      </div>
    </Stack>
  )
}

export function SliderThumb() {
  return (
    <Stack className="gap-3">
      <div className="flex justify-between text-small font-medium"><span>Duration</span><span className="text-fg-muted">30 min</span></div>
      <Slider aria-label="Duration" defaultValue={[35]} />
    </Stack>
  )
}

export function ComboboxThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}><span className="text-fg-muted">Search by name…</span><Search className="size-4 text-fg-muted" /></div>
      <div className="grid gap-0.5 rounded-md border border-border bg-surface p-1 text-body shadow-md">
        <span className="px-2 py-0.5 text-caption font-medium uppercase tracking-wide text-fg-muted">Cardiology</span>
        <span className="rounded-sm bg-primary-soft px-2 py-1 text-primary-soft-fg">Dr. Sarah Klein</span>
      </div>
    </Stack>
  )
}

export function DatePickerThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}>20/11/2026 <CalendarDays className="size-4 text-fg-muted" /></div>
      <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2 text-small shadow-md">
        <ChevronLeft className="size-4 text-fg-muted" />
        <span className="font-medium">November 2026</span>
        <ChevronRight className="size-4 text-fg-muted" />
      </div>
    </Stack>
  )
}

export function DateRangePickerThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}>14 – 20 Nov 2026 <CalendarDays className="size-4 text-fg-muted" /></div>
      <div className="flex gap-1.5">
        <Badge dot={false}>Today</Badge>
        <Badge variant="primary" dot={false}>Last 7 days</Badge>
        <Badge dot={false}>This month</Badge>
      </div>
    </Stack>
  )
}

export function TimeFieldThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}>09:30</div>
      <div className={fakeTrigger}><span className="text-fg-muted">hh:mm</span></div>
    </Stack>
  )
}

export function TimePickerThumb() {
  return (
    <Stack>
      <div className={fakeTrigger}>10:00 <Clock className="size-4 text-fg-muted" /></div>
      <div className="grid grid-cols-3 gap-1.5 text-small">
        {['09:00', '09:15', '09:30', '09:45', '10:00', '10:15'].map((time) => (
          <span
            key={time}
            className={`rounded-md border px-2 py-1 text-center ${time === '10:00' ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border bg-surface'} ${time === '09:15' || time === '09:30' ? 'text-fg-muted line-through' : ''}`}
          >
            {time}
          </span>
        ))}
      </div>
    </Stack>
  )
}

export function CalendarThumb() {
  return (
    <div>
      <Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} selected={new Date(2026, 10, 20)} />
    </div>
  )
}

export function FileUploadThumb() {
  return (
    <Stack>
      <FileUpload label="Drop files or" hint="PDF up to 10 MB" accept=".pdf" onFiles={() => {}} />
      <FileList>
        <FileItem name="referral.pdf" state="uploading" progress={60} meta="1.2 MB" />
      </FileList>
    </Stack>
  )
}

export function StepperThumb() {
  return (
    <Stack className="w-64 gap-3.5">
      <Stepper steps={['Details', 'Insurance', 'Review']} current={1} />
    </Stack>
  )
}

export function ProgressThumb() {
  return (
    <Stack className="gap-3.5">
      <Progress aria-label="Upload" value={72} />
      <Progress aria-label="Sync" value={35} />
      <div className="flex items-center gap-2 text-small text-fg-muted"><Spinner /> Uploading</div>
    </Stack>
  )
}

export function FormValidationThumb() {
  return (
    <FieldGroup orientation="vertical" className="w-56">
      <Field error="Enter an email address." required>
        <FieldLabel>Email</FieldLabel>
        <FieldControl><Input /></FieldControl>
        <FieldMessage />
      </Field>
      <Button>Book appointment</Button>
    </FieldGroup>
  )
}

export function MultiSelectThumb() {
  const chip = 'inline-flex items-center gap-1 rounded-sm bg-surface-2 px-1.5 py-0.5 text-small'
  return (
    <Stack>
      <div className={`${fakeTrigger} h-auto py-1`}>
        <span className="flex flex-wrap gap-1">
          <span className={chip}>Shirts <X className="size-3 text-fg-muted" /></span>
          <span className={chip}>Linen <X className="size-3 text-fg-muted" /></span>
          <span className="text-small text-fg-muted">+2 more</span>
        </span>
        <ChevronDown className="size-4 text-fg-muted" />
      </div>
    </Stack>
  )
}


export function NumberInputThumb() {
  return (
    <div className="grid w-56 gap-3">
      <NumberInput aria-label="Price" decimals={2} unit="EUR" defaultValue={1234.5} locale="en-US" />
      <NumberInput aria-label="Seats" decimals={0} min={1} max={50} defaultValue={3} stepper />
    </div>
  )
}

export function SearchFieldThumb() {
  return (
    <div className="w-60">
      <SearchField aria-label="Search orders" defaultValue="ana" onSearch={() => {}} />
    </div>
  )
}
