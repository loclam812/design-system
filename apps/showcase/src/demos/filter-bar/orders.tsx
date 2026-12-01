import { FilterBar, FilterDateRange, type FilterDateRangeProps, FilterMultiSelect, FilterSelect } from 'design-system'
import { useState } from 'react'

const statuses = ['Pending', 'Shipped', 'Delivered'].map((name) => ({ value: name, label: name }))
const categories = ['Shoes', 'Bags', 'Accessories', 'Outdoor', 'Kids', 'Home', 'Beauty', 'Sports', 'Gifts'].map((name) => ({ value: name, label: name }))

export default function Orders() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<string | undefined>('Shipped')
  const [category, setCategory] = useState<string[]>([])
  const [date, setDate] = useState<FilterDateRangeProps['value']>()

  return (
    <div className="grid gap-3 p-4">
      <FilterBar
        searchLabel="Search orders"
        searchPlaceholder="Customer or order ID"
        searchValue={query}
        onSearchChange={setQuery}
        results={12}
        onClearAll={() => {
          setQuery('')
          setStatus(undefined)
          setCategory([])
          setDate(undefined)
        }}
      >
        <FilterSelect label="Status" options={statuses} value={status} onValueChange={setStatus} />
        <FilterMultiSelect label="Category" options={categories} value={category} onValueChange={setCategory} />
        <FilterDateRange label="Order date" value={date} onValueChange={setDate} />
      </FilterBar>
      <p className="text-small text-fg-muted">12 of 240 orders</p>
    </div>
  )
}
