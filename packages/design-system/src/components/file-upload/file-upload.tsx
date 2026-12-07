import { CheckCircle2, FileText, TriangleAlert, Upload, X } from 'lucide-react'
import { type ChangeEvent, type ComponentProps, type DragEvent, useId, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing, focusWithinRing } from '../../lib/focus.js'
import { Progress } from '../progress/progress.js'

export interface RejectedFile {
  file: File
  reason: string
}

export interface FileUploadLabels {
  browse?: string
  onlyOneFile?: string
  typeNotAllowed?: string
  largerThan?: (size: string) => string
}

export interface FileUploadProps extends Omit<ComponentProps<'input'>, 'type' | 'onChange'> {
  /** Drop zone headline; the input is named "<label> browse". */
  label: string
  /** Allowed types, same syntax as the native `accept` attribute. */
  accept?: string
  /** Maximum size of one file, in bytes. */
  maxSize?: number
  /** Written under the headline, before the user picks a file. */
  hint?: string
  /** Allow several files at once, by picker and by drop. Defaults to true. */
  multiple?: boolean
  /** Shows the danger border. `aria-invalid` on the input (for example from Field) does the same. */
  invalid?: boolean
  onFiles: (accepted: File[], rejected: RejectedFile[]) => void
  labels?: FileUploadLabels
}

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${+(bytes / (1024 * 1024)).toFixed(1)} MB`
  if (bytes >= 1024) return `${+(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

function matchesAccept(file: File, accept: string) {
  return accept.split(',').some((raw) => {
    const token = raw.trim().toLowerCase()
    if (!token) return false
    if (token === '*/*' || token === '*') return true
    if (token.startsWith('.')) return file.name.toLowerCase().endsWith(token)
    if (token.endsWith('/*')) return file.type.toLowerCase().startsWith(token.slice(0, -1))
    return file.type.toLowerCase() === token
  })
}

/**
 * Rules:
 * - The drop zone also opens the file browser on click or keyboard.
 * - Allowed types and size limit are written before the user picks a file (use `hint`).
 * - Each file shows its own state: uploading with progress, done, or failed with the reason. A failed file never blocks the others.
 * - Uploading files can be cancelled; finished files can be removed.
 * - Pass `multiple={false}` for a single file; extra dropped files are rejected with "Only one file".
 * - Words come in `labels` (browse, onlyOneFile, typeNotAllowed, largerThan); `FileItem` takes its own `labels`.
 * - Presentational: the product owns the upload and feeds `FileItem` the state.
 * - Accessibility: a real, visually hidden `input[type=file]` inside the `<label>` that is the drop zone, so Tab focuses it and Enter or Space opens the picker (dropping is a pointer extra, the picker is the keyboard path); it is named by the headline, described by `hint` and `aria-describedby`, and marks `aria-invalid` from `invalid` or Field; the upload icon is hidden.
 */
export function FileUpload({ label, accept, maxSize, hint, multiple = true, invalid, onFiles, labels, className, id, disabled, 'aria-describedby': describedBy, ...props }: FileUploadProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = useId()
  const titleId = useId()
  const [dragOver, setDragOver] = useState(false)

  function handle(files: File[]) {
    const accepted: File[] = []
    const rejected: RejectedFile[] = []
    for (const [index, file] of files.entries()) {
      if (!multiple && index > 0) rejected.push({ file, reason: labels?.onlyOneFile ?? 'Only one file' })
      else if (accept && !matchesAccept(file, accept)) rejected.push({ file, reason: labels?.typeNotAllowed ?? 'Type not allowed' })
      else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: labels?.largerThan?.(formatSize(maxSize)) ?? `Larger than ${formatSize(maxSize)}` })
      else accepted.push(file)
    }
    onFiles(accepted, rejected)
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    handle(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragOver(false)
    const files = Array.from(event.dataTransfer.files)
    if (!disabled && files.length > 0) handle(files)
  }

  return (
    <label
      data-slot="file-upload"
      data-drag-over={dragOver || undefined}
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false)
      }}
      onDrop={onDrop}
      className={cn(
        'grid w-full cursor-pointer justify-items-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-border-strong bg-surface-2 px-4 py-6 text-center transition-colors',
        'not-has-[:disabled]:hover:border-primary not-has-[:disabled]:hover:bg-primary-soft data-[drag-over]:border-primary data-[drag-over]:bg-primary-soft',
        focusWithinRing,
        'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50',
        invalid && 'border-danger',
        'has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]:focus-visible]:ring-danger-ring has-[[aria-invalid=true]:focus-visible]:shadow-none',
        className,
      )}
    >
      <Upload className="size-6 text-fg-muted" aria-hidden />
      <span id={titleId} className="text-body">
        <b className="font-medium">{label}</b> <span className="font-medium text-primary underline">{labels?.browse ?? 'browse'}</span>
      </span>
      {hint && <small id={hintId} className="text-caption text-fg-muted">{hint}</small>}
      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={accept}
        disabled={disabled}
        multiple={multiple}
        aria-labelledby={titleId}
        aria-invalid={invalid || props['aria-invalid']}
        aria-describedby={[hint && hintId, describedBy].filter(Boolean).join(' ') || undefined}
        onChange={onChange}
        {...props}
      />
    </label>
  )
}

export function FileList({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="file-list" className={cn('m-0 grid w-full list-none gap-2 p-0', className)} {...props} />
}

export interface FileItemLabels {
  uploading?: (name: string) => string
  cancelUpload?: (name: string) => string
  remove?: (name: string) => string
  /** Read by screen readers after the name of a finished file. */
  done?: string
  /** Read by screen readers after the name of a failed file. */
  failed?: string
}

export interface FileItemProps extends Omit<ComponentProps<'li'>, 'children'> {
  name: string
  state: 'uploading' | 'done' | 'error'
  /** 0 to 100, for the uploading state. */
  progress?: number
  /** Size or other detail shown next to the name. */
  meta?: string
  /** Failure reason, for the error state. */
  error?: string
  onCancel?: () => void
  onRemove?: () => void
  labels?: FileItemLabels
}

/**
 * Rules:
 * - Words come in `labels` (uploading, cancelUpload, remove, done, failed). A finished or failed file also says so in text for screen readers.
 * - Accessibility: an `li` whose cancel or remove button is named for its file ("Cancel upload of x", "Remove x"); an uploading file shows a progress bar named "Uploading x"; a finished or failed file says "Done" or "Failed" in screen-reader text, so state is never colour or icon alone; file and state icons are hidden.
 */
export function FileItem({ name, state, progress = 0, meta, error, onCancel, onRemove, labels, className, ...props }: FileItemProps) {
  const Icon = state === 'done' ? CheckCircle2 : state === 'error' ? TriangleAlert : FileText
  const iconColor = state === 'done' ? 'text-success' : state === 'error' ? 'text-danger' : 'text-fg-muted'
  const action =
    state === 'uploading'
      ? onCancel && { label: labels?.cancelUpload?.(name) ?? `Cancel upload of ${name}`, onClick: onCancel }
      : onRemove && { label: labels?.remove?.(name) ?? `Remove ${name}`, onClick: onRemove }
  return (
    <li
      data-slot="file-item"
      data-state={state}
      className={cn(
        'flex items-center gap-3 rounded-md border bg-surface px-3 py-2.5',
        state === 'error' ? 'border-danger' : 'border-border',
        className,
      )}
      {...props}
    >
      <Icon className={cn('size-5 shrink-0', iconColor)} aria-hidden />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <div className="flex justify-between gap-2 text-body">
          <span className="truncate font-medium">{name}</span>
          {state !== 'uploading' && <span className="sr-only">{' '}{state === 'done' ? (labels?.done ?? 'Done') : (labels?.failed ?? 'Failed')}</span>}
          {meta && <span className="whitespace-nowrap text-caption tabular-nums text-fg-muted">{meta}</span>}
        </div>
        {state === 'uploading' && <Progress aria-label={labels?.uploading?.(name) ?? `Uploading ${name}`} value={progress} />}
        {state === 'error' && error && <span className="text-caption text-danger-soft-fg">{error}</span>}
      </div>
      {action && (
        <button
          type="button"
          aria-label={action.label}
          onClick={action.onClick}
          className={cn('inline-grid size-control-sm shrink-0 cursor-pointer place-content-center rounded-md text-fg-muted hover:bg-surface-2', focusRing)}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </li>
  )
}
