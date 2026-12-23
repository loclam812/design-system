import { TimePicker, timeSlots } from 'baseplate-ui'

const slots = timeSlots('09:00', '09:45', 15)

export default function DisabledSelected() {
  return (
    <div className="w-72">
      <TimePicker slots={slots} disabledSlots={['09:00']} value="09:00" aria-label="Current appointment, locked" />
    </div>
  )
}
