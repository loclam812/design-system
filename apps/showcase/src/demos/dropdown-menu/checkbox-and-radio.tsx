import {
  Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from 'design-system'
import { useState } from 'react'

export default function CheckboxAndRadio() {
  const [doctor, setDoctor] = useState(true)
  const [phone, setPhone] = useState(false)
  const [density, setDensity] = useState('comfortable')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">View</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={doctor} onCheckedChange={setDoctor}>Doctor</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={phone} onCheckedChange={setPhone}>Phone</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Density</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
