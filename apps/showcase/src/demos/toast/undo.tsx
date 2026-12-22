import { Button, toast } from 'baseplate-ui'

export default function Undo() {
  return (
    <Button
      variant="outline"
      onClick={() => toast('Order ORD-1021 archived', { action: { label: 'Undo', onClick: () => toast.success('Order restored') } })}
    >
      Archive order
    </Button>
  )
}
