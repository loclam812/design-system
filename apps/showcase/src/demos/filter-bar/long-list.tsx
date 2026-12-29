import { FilterBar, FilterSelect } from 'baseplate-ui'
import { useState } from 'react'

const owners = ['Ana Weber', 'Jonas Keller', 'Lena Hahn', 'Mira Schulz', 'Sara Lind', 'Tom Berg', 'Omar Haddad', 'Sofia Rossi', 'Felix Neumann', 'Clara Winter'].map((name) => ({ value: name, label: name }))

export default function LongList() {
  const [owner, setOwner] = useState<string | undefined>('Lena Hahn')
  return (
    <div className="p-4">
      <FilterBar onClearAll={() => setOwner(undefined)}>
        <FilterSelect label="Owner" options={owners} value={owner} onValueChange={setOwner} />
      </FilterBar>
    </div>
  )
}
