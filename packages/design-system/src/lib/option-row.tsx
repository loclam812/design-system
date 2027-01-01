import { cn } from './cn.js'

interface OptionRow {
  label: string
  description?: string
  disabled?: boolean
}

export const groupHeadingClasses = 'px-2 pb-0.5 pt-1.5 text-micro uppercase tracking-[.06em] text-fg-muted'

/** For a row whose text may take a second line. */
export const tallRowClasses = 'h-auto min-h-[calc(var(--spacing-control-sm)+2px)] py-1'

export const optionRowClasses = ({ description, disabled }: OptionRow) =>
  cn(
    description && tallRowClasses,
    disabled && 'cursor-not-allowed text-fg-muted forced-colors:text-[GrayText] forced-colors:[&_*]:text-[GrayText]',
  )

export function OptionText({ label, description }: OptionRow) {
  if (!description) return label
  return (
    <span className="grid min-w-0">
      <span>{label}</span>{' '}
      <span className="text-small text-fg-muted">{description}</span>
    </span>
  )
}
