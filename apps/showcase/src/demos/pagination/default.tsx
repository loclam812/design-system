import { Pagination } from 'design-system'
import { useState } from 'react'

export default function Default() {
  const [page, setPage] = useState(6)
  return <Pagination page={page} pageCount={12} onPageChange={setPage} showCount />
}
