import { Button, ButtonGroup } from 'design-system'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Navigation() {
  return (
    <ButtonGroup aria-label="Calendar navigation">
      <Button variant="outline" iconOnly aria-label="Previous week"><ChevronLeft /></Button>
      <Button variant="outline">Today</Button>
      <Button variant="outline" iconOnly aria-label="Next week"><ChevronRight /></Button>
    </ButtonGroup>
  )
}
