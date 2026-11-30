import { Pagination } from 'design-system'
import { useState } from 'react'

export default function FewPages() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pageCount={4} onPageChange={setPage} />
}
