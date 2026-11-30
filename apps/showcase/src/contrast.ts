import data from './generated/contrast.json'
import type { Mode, Tenant } from './theme'

export interface ContrastRow {
  tenant: Tenant
  mode: Exclude<Mode, 'auto'>
  pair: string
  ratio: number
  min: number
  pass: boolean
  use: string
}

export const contrastRows = data as ContrastRow[]

export function contrastSummary(rows: ContrastRow[] = contrastRows) {
  const passing = rows.filter((row) => row.pass).length
  const tightest = rows.reduce((a, b) => (b.ratio - b.min < a.ratio - a.min ? b : a))
  return { total: rows.length, passing, tightest }
}
