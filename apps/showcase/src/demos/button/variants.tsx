import { Button } from 'design-system'

const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const

export default function Variants() {
  return (
    <table className="border-collapse">
      <thead>
        <tr className="text-caption uppercase tracking-wide text-fg-muted">
          <th />
          <th className="pb-2.5 pr-3 text-left">Default</th>
          <th className="pb-2.5 pr-3 text-left">Disabled</th>
          <th className="pb-2.5 pr-3 text-left">Loading</th>
        </tr>
      </thead>
      <tbody>
        {variants.map((variant) => (
          <tr key={variant}>
            <td className="pr-5 font-mono text-caption text-fg-muted">{variant}</td>
            <td className="py-1.5 pr-3"><Button variant={variant}>Save</Button></td>
            <td className="py-1.5 pr-3"><Button variant={variant} disabled>Save</Button></td>
            <td className="py-1.5 pr-3"><Button variant={variant} loading>Saving</Button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
