import { SearchField } from 'design-system'
import { useEffect, useState } from 'react'

const customers = ['Ana Weber', 'Jonas Keller', 'Lena Hahn', 'Mira Schulz', 'Sara Lind', 'Tom Berg']

export default function Basic() {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [shown, setShown] = useState(customers)

  useEffect(() => {
    setSearching(true)
    const timer = setTimeout(() => {
      setShown(customers.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase())))
      setSearching(false)
    }, 700)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="grid w-80 gap-3">
      <SearchField aria-label="Search customers" placeholder="Customer name" value={query} onSearch={setQuery} searching={searching} />
      <p className="text-small text-fg-muted">{shown.length ? shown.join(', ') : `No customers match "${query}"`}</p>
      <p className="text-caption text-fg-muted">Searches 300ms after you stop typing, or at once on Enter. Escape clears it.</p>
    </div>
  )
}
