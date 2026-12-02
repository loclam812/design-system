import { Avatar, AvatarFallback, List, ListItem } from 'design-system'
import { useState } from 'react'

const people = [
  { id: 'anna', name: 'Anna Hahn', role: 'Admin' },
  { id: 'chidi', name: 'Chidi Okafor', role: 'Doctor' },
  { id: 'ingrid', name: 'Ingrid Lindqvist', role: 'Doctor' },
  { id: 'marta', name: 'Marta Kowalski', role: 'Reception' },
]

export default function Selectable() {
  const [picked, setPicked] = useState(['anna'])
  const [repeat, setRepeat] = useState(['weekly'])
  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-surface">
        <List aria-label="People to notify" selectionMode="multiple" selected={picked} onSelectedChange={setPicked}>
          {people.map((person) => (
            <ListItem key={person.id} id={person.id} leading={<Avatar size="sm"><AvatarFallback>{person.name}</AvatarFallback></Avatar>} title={person.name} description={person.role} />
          ))}
        </List>
      </div>
      <div className="rounded-lg border border-border bg-surface">
        <List aria-label="Repeat" selectionMode="single" selected={repeat} onSelectedChange={setRepeat}>
          <ListItem id="weekly" title="Weekly" description="Every Monday" />
          <ListItem id="monthly" title="Monthly" description="First Monday of the month" />
          <ListItem id="quarterly" title="Quarterly" description="Not on your plan" disabled />
        </List>
      </div>
    </div>
  )
}
