import { Combobox } from 'design-system'
import { useState } from 'react'

const options = [
  { value: 'becker', label: 'Dr. Lukas Becker', group: 'Internal medicine' },
  { value: 'nguyen', label: 'Dr. Linh Nguyen', group: 'Internal medicine' },
  { value: 'klein', label: 'Dr. Sarah Klein', group: 'Cardiology' },
  { value: 'tran', label: 'Dr. Minh Tran', group: 'Cardiology' },
]

export default function GroupedDoctors() {
  const [value, setValue] = useState<string>()
  return (
    <div className="grid w-72 gap-1.5">
      <span id="attending-label" className="text-small font-medium">Attending doctor</span>
      <Combobox
        aria-labelledby="attending-label"
        options={options}
        value={value}
        onValueChange={setValue}
        placeholder="Choose a doctor"
        searchPlaceholder="Search by name or specialty"
        emptyText="No doctor found"
      />
    </div>
  )
}
