import { Badge, focusRing } from 'design-system'
import { Link } from 'react-router'
import { componentsUsed } from '../catalog/components-used'

export function BuiltFrom({ files }: { files: { source: string }[] }) {
  const entries = componentsUsed(files)
  return (
    <section aria-labelledby="built-from" className="grid content-start gap-3">
      <h2 id="built-from" className="font-display text-[16px] font-semibold">Built from</h2>
      <ul className="flex list-none flex-wrap gap-1.5 p-0">
        {entries.map((entry) => (
          <li key={entry.slug}>
            <Link to={`/components/${entry.slug}`} className={`inline-flex rounded-sm ${focusRing}`}>
              <Badge dot={false} className="font-mono hover:bg-primary-soft hover:text-primary-soft-fg">{entry.name}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
