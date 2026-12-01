import { FilterBar, FilterMultiSelect } from 'design-system'
import { useEffect, useState } from 'react'

const names = ['Ana Weber', 'Jonas Keller', 'Lena Hahn', 'Mira Schulz', 'Sara Lind', 'Tom Berg']

export default function ServerOptions() {
  const [owners, setOwners] = useState<string[]>([])
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading')

  useEffect(() => {
    const timer = setTimeout(() => setState(attempt === 0 ? 'error' : 'ready'), 1200)
    return () => clearTimeout(timer)
  }, [attempt])

  return (
    <div className="p-4">
      <FilterBar onClearAll={() => setOwners([])}>
        <FilterMultiSelect
          label="Owner"
          options={state === 'ready' ? names.map((name) => ({ value: name, label: name })) : []}
          value={owners}
          onValueChange={setOwners}
          loading={state === 'loading'}
          error={state === 'error'}
          onRetry={() => {
            setState('loading')
            setAttempt(attempt + 1)
          }}
        />
      </FilterBar>
    </div>
  )
}
