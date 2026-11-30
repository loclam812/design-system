import { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'design-system'

const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const

export default function Variants() {
  return (
    <Table aria-label="Button variants">
      <TableHeader>
        <TableRow>
          <TableHead>Variant</TableHead>
          <TableHead>Default</TableHead>
          <TableHead>Disabled</TableHead>
          <TableHead>Loading</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => (
          <TableRow key={variant}>
            <TableCell><code className="font-mono text-caption text-fg-muted">{variant}</code></TableCell>
            <TableCell><Button variant={variant}>Save</Button></TableCell>
            <TableCell><Button variant={variant} disabled>Save</Button></TableCell>
            <TableCell><Button variant={variant} loading>Saving</Button></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
