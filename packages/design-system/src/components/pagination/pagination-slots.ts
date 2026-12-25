export type PaginationSlot = number | '…'

export function paginationSlots(page: number, total: number): PaginationSlot[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, '…', total]
  if (page >= total - 3) return [1, '…', ...Array.from({ length: 5 }, (_, i) => total - 4 + i)]
  return [1, '…', page - 1, page, page + 1, '…', total]
}
