import { Card } from 'baseplate-ui'
import Today from './today'

export default function Phone() {
  return (
    <Card className="h-full w-80 max-w-full overflow-hidden">
      <Today />
    </Card>
  )
}
