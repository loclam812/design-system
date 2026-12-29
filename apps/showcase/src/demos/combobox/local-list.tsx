import { Combobox, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { useState } from 'react'

const rooms = [
  { value: 'room-101', label: 'Room 101', description: 'Ground floor' },
  { value: 'room-203', label: 'Room 203', description: 'Second floor' },
  { value: 'room-204', label: 'Room 204', description: 'Second floor' },
  { value: 'room-3', label: 'Room 3', description: 'Booked until 14:00', disabled: true },
  { value: 'lab-1', label: 'Lab 1', description: 'Basement' },
]

export default function LocalList() {
  const [value, setValue] = useState('room-204')
  return (
    <Field help="Optional. Type a place that is not listed, such as a home visit." className="w-72">
      <FieldLabel>Room</FieldLabel>
      <FieldControl>
        <Combobox options={rooms} value={value} onValueChange={setValue} clearable creatable placeholder="Choose a room" searchPlaceholder="Search rooms" />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}
