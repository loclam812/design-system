import { Card } from 'design-system'
import { Dialog } from 'radix-ui'

type Props = { open: boolean }

export function Violations({ open }: Props) {
  return (
    <Card className="p-4">
      <button type="button" className="text-[13px] bg-blue-500">{open ? 'Open' : 'Closed'}</button>
      <Dialog.Root />
    </Card>
  )
}
