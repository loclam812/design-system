import { Tag, TagGroup } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-4">
      <TagGroup aria-label="Read-only"><Tag id="a">Wholesale</Tag><Tag id="b">Newsletter</Tag><Tag id="c" disabled>Archived</Tag></TagGroup>
      <TagGroup aria-label="Loading tags" loading>{null}</TagGroup>
      <TagGroup aria-label="No tags">{null}</TagGroup>
    </div>
  )
}
