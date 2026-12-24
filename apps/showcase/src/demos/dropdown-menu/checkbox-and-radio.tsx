import {
  Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from 'baseplate-ui'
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
        <DropdownMenuCheckboxItem disabled>Email</DropdownMenuCheckboxItem>
        <DropdownMenuItem disabled>Reset columns<DropdownMenuShortcut>⌘R</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Density</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spacious" disabled>Spacious</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
