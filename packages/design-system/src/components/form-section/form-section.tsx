import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'

export interface FormSectionProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  description?: ReactNode
}

/**
 * Stacks below 760px and goes to one field per row below 480px, by the nearest `@container`.
 * A field that needs the full row takes `className="col-span-full"`.
 *
 * Rules:
 * - Each section has a title and a short description on the left, fields on the right.
 * - Fields cap at 560px, two per row, one per row below 480px.
 */
export function FormSection({ title, description, className, children, ...props }: FormSectionProps) {
  const titleId = useId()
  return (
    <div
      data-slot="form-section"
      role="group"
      aria-labelledby={titleId}
      className={cn(
        'grid grid-cols-[220px_minmax(0,1fr)] gap-x-8 gap-y-4 border-t border-border pt-6 first:border-t-0 first:pt-0 @max-[760px]:grid-cols-1',
        className,
      )}
      {...props}
    >
      <div data-slot="form-section-intro">
        <h2 id={titleId} className="text-body font-semibold">{title}</h2>
        {description && <p className="mt-1 text-small text-fg-muted">{description}</p>}
      </div>
      <div data-slot="form-section-fields" className="grid max-w-[560px] grid-cols-2 gap-4 has-[>[data-slot=setting-row]]:gap-y-0 @max-[480px]:grid-cols-1">
        {children}
      </div>
    </div>
  )
}

export interface ActionBarProps extends ComponentProps<'div'> {
  /** Save state on the left, for example "Unsaved changes". */
  status?: ReactNode
}

/**
 * Rules:
 * - Save state on the left, Cancel and the primary action on the right; a multi-step flow moves Cancel to the far left with `className="order-first"`. In FormLayout it sits under the scrolling sections; on its own it sticks to the bottom of the scrolling area.
 * - The primary button stays enabled. Clicking it shows the errors, as on the form validation page.
 * - Leaving with unsaved changes asks first, using the "Save changes?" AlertDialog.
 */
export function ActionBar({ status, className, children, ...props }: ActionBarProps) {
  return (
    <div
      data-slot="action-bar"
      role="group"
      aria-label="Form actions"
      className={cn('sticky bottom-0 z-[2] flex items-center gap-2 border-t border-border bg-surface px-6 py-3 @max-[640px]:px-4', className)}
      {...props}
    >
      <span role="status" className="mr-auto text-small text-fg-muted">{status}</span>
      {children}
    </div>
  )
}
