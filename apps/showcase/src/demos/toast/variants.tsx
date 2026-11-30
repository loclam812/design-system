import { Button, toast } from 'design-system'

export default function Variants() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => toast.success('Appointment saved', { description: 'Anna Weber, Nov 24, 09:30' })}>Success</Button>
      <Button variant="secondary" onClick={() => toast.info('Reminder sent')}>Info</Button>
      <Button variant="secondary" onClick={() => toast.warning('Slot almost full')}>Warning</Button>
      <Button variant="secondary" onClick={() => toast.error('Reminder could not be sent')}>Error</Button>
    </div>
  )
}
