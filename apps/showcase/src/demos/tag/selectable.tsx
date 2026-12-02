import { Tag, TagGroup } from 'design-system'
import { useState } from 'react'

const skills = ['React', 'TypeScript', 'Design systems', 'Accessibility', 'Testing', 'Data', 'Writing']

export default function Selectable() {
  const [picked, setPicked] = useState(['React', 'Accessibility'])
  return (
    <div className="grid max-w-md gap-3">
      <TagGroup aria-label="Skills" selectionMode="multiple" selected={picked} onSelectedChange={setPicked}>
        {skills.map((skill) => <Tag key={skill} id={skill}>{skill}</Tag>)}
      </TagGroup>
      <p className="text-small text-fg-muted">{picked.length} selected: {picked.join(', ') || 'none'}</p>
    </div>
  )
}
