import type { ReactNode } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { cn } from '../../lib/cn.js'
import { Field, FieldLabel, FieldMessage, type FieldProps } from '../field/field.js'
import { Spinner } from '../spinner/spinner.js'

export interface SettingRowProps extends Omit<FieldProps, 'title' | 'help' | 'error' | 'required' | 'busy'> {
  title: ReactNode
  description?: ReactNode
  /** The change is saving: a spinner shows and the control keeps focus but takes no input until it ends. */
  loading?: boolean
  /** A ContextualHelp after the title, outside its label. */
  contextualHelp?: ReactNode
}

/**
 * One setting: a title and description on the left, its control on the right. Built on Field, so the title
 * names the control and the description describes it.
 *
 * Rules:
 * - Wrap the one control in FieldControl; for a Select, wrap the SelectTrigger.
 * - Use it for settings that apply on change (Switch, SegmentedControl, ToggleGroup, Select). Fields that wait for a Save button belong in a Field inside a FormSection.
 * - Title says what the setting is, in a few words; description says what changes when it is on, in one sentence.
 * - Stack rows directly inside a FormSection; rows are divided by a line, and the last row has none.
 * - When the row is too narrow, the control wraps under the text.
 * - Set `loading` while a change saves; on failure put the control back and show `toast.error`.
 * - Accessibility: built on Field: the title is the control's `<label>` (a click on it toggles a Switch) and the description is its `aria-describedby`; `loading` sets `aria-busy` on the control and blocks input while it keeps focus, with the spinner hidden from assistive tech; `contextualHelp` sits outside the label.
 */
export function SettingRow({ title, description, loading, contextualHelp, className, children, ...props }: SettingRowProps) {
  const { onClickCapture, onPointerDownCapture, onKeyDownCapture } = blockWhile(loading)
  return (
    <Field
      busy={loading}
      data-slot="setting-row"
      help={description}
      className={cn(
        'col-span-full flex-row flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border py-3.5 first:pt-0 last:border-b-0',
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
        <FieldLabel contextualHelp={contextualHelp}>{title}</FieldLabel>
        {description ? <FieldMessage /> : null}
      </div>
      <div className="flex items-center gap-2" onClickCapture={onClickCapture} onPointerDownCapture={onPointerDownCapture} onKeyDownCapture={onKeyDownCapture}>
        {loading && <Spinner className="text-fg-muted" />}
        {children}
      </div>
    </Field>
  )
}
