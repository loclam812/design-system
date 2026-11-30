import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { Field, FieldLabel, FieldMessage, type FieldProps } from '../field/field.js'

export interface SettingRowProps extends Omit<FieldProps, 'title' | 'help' | 'error' | 'required'> {
  title: ReactNode
  description?: ReactNode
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
 */
export function SettingRow({ title, description, className, children, ...props }: SettingRowProps) {
  return (
    <Field
      data-slot="setting-row"
      help={description}
      className={cn(
        'col-span-full flex-row flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border py-3.5 first:pt-0 last:border-b-0',
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
        <FieldLabel>{title}</FieldLabel>
        {description ? <FieldMessage /> : null}
      </div>
      {children}
    </Field>
  )
}
