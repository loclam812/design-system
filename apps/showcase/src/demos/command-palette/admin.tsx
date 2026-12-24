import { CommandGroup, CommandItem, CommandLoading, CommandPalette, CommandPaletteTrigger, toast } from 'baseplate-ui'
import { FileText, LayoutDashboard, Plus, ShoppingCart, UserPlus, Users } from 'lucide-react'
import { useEffect, useState } from 'react'

const customers = ['Ana Weber', 'Jonas Keller', 'Mira Schulz', 'Tom Richter', 'Lena Fischer']

export default function Admin() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) return setFound([])
    setLoading(true)
    const timer = setTimeout(() => {
      setFound(customers.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase())))
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [query])

  const go = (target: string) => () => toast(`Opening ${target}`)

  return (
    <div className="w-80">
      <CommandPaletteTrigger onClick={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} onQueryChange={setQuery} loading={loading}>
        {!query && (
          <CommandGroup heading="Recent">
            <CommandItem value="recent-order-1031" icon={<FileText />} meta="Order" onSelect={go('order ORD-1031')}>ORD-1031 · Ana Weber</CommandItem>
            <CommandItem value="recent-customers" icon={<Users />} meta="Page" onSelect={go('Customers')}>Customers</CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading="Pages">
          <CommandItem value="dashboard" icon={<LayoutDashboard />} onSelect={go('Dashboard')}>Dashboard</CommandItem>
          <CommandItem value="orders" icon={<ShoppingCart />} onSelect={go('Orders')}>Orders</CommandItem>
          <CommandItem value="customers" icon={<Users />} onSelect={go('Customers')}>Customers</CommandItem>
        </CommandGroup>
        {query.trim() && (
          <CommandGroup heading="Customers" remote>
            {loading ? <CommandLoading /> : found.map((name) => (
              <CommandItem key={name} value={`customer-${name}`} icon={<Users />} meta="Customer" onSelect={go(name)}>{name}</CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading="Actions">
          <CommandItem value="create-order" icon={<Plus />} shortcut="⌘N" onSelect={go('a new order')}>Create order</CommandItem>
          <CommandItem value="invite-teammate" icon={<UserPlus />} onSelect={go('the invite form')}>Invite teammate</CommandItem>
          <CommandItem value="export-orders" icon={<FileText />} meta="Owner only" shortcut="⌘E" disabled>Export orders</CommandItem>
        </CommandGroup>
      </CommandPalette>
    </div>
  )
}
