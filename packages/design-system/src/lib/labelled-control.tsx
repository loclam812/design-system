import { useId, type ReactNode } from 'react'
import { cn } from './cn.js'

interface LabelledControlProps {
  label: ReactNode
  description?: ReactNode
  describedBy?: string
  className?: string
  children: (describedBy: string | undefined) => ReactNode
}

export function LabelledControl({ label, description, describedBy, className, children }: LabelledControlProps) {
  const descriptionId = useId()
  const ids = [describedBy, description ? descriptionId : undefined].filter(Boolean).join(' ') || undefined
  return (
    <div data-slot="labelled-control" className={cn('group/labelled grid gap-0.5', className)}>
      <label className="flex cursor-pointer items-start gap-2.5 text-body has-disabled:cursor-not-allowed">
        <span className="mt-0.5 flex">{children(ids)}</span>
        <span className="group-has-disabled/labelled:opacity-50">{label}</span>
      </label>
      {description && <p id={descriptionId} className="ms-6.5 text-small text-fg-muted group-has-disabled/labelled:opacity-50">{description}</p>}
    </div>
  )
}
