import { CommandError, CommandGroup, CommandItem, CommandLoading, CommandPalette, CommandPaletteTrigger } from 'design-system'
import { LayoutDashboard, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function RemoteError() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) return
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(timer)
  }, [query, attempt])

  return (
    <div className="w-80">
      <CommandPaletteTrigger placeholder="Search, then see the failed records" onClick={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} onQueryChange={setQuery} loading={loading} shortcut={false}>
        <CommandGroup heading="Pages">
          <CommandItem value="dashboard" icon={<LayoutDashboard />}>Dashboard</CommandItem>
          <CommandItem value="orders" icon={<ShoppingCart />}>Orders</CommandItem>
        </CommandGroup>
        {query.trim() && (
          <CommandGroup heading="Records" remote>
            {loading ? <CommandLoading /> : <CommandError onRetry={() => setAttempt((n) => n + 1)}>Could not search records.</CommandError>}
          </CommandGroup>
        )}
      </CommandPalette>
    </div>
  )
}
