import { CheckCircle2, FileText, TriangleAlert, Upload, X } from 'lucide-react'
import { type ChangeEvent, type ComponentProps, type DragEvent, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing, focusWithinRing } from '../../lib/focus.js'
import { useLabels, useLocale } from '../../lib/language.js'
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

function formatSize(bytes: number, locale: string | undefined) {
  const short = (value: number) => new Intl.NumberFormat(locale ?? 'en', { maximumFractionDigits: 1, useGrouping: false }).format(value)
  if (bytes >= 1024 * 1024) return `${short(bytes / (1024 * 1024))} MB`
  if (bytes >= 1024) return `${short(bytes / 1024)} KB`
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
 * - In forced colors (Windows contrast themes) the drop zone keeps a focus outline.
 * - In forced colors (Windows contrast themes) a drop zone with a file over it has a solid 2px border; an invalid one has a dashed 2px border.
 * - In forced colors (Windows contrast themes) the upload and file icons take the text colour: done and failed are told by their shapes and words, not by hue.
 * - Accessibility: a real, visually hidden `input[type=file]` inside the `<label>` that is the drop zone, so Tab focuses it and Enter or Space opens the picker (dropping is a pointer extra, the picker is the keyboard path); it is named by the headline, described by `hint` and `aria-describedby`, and marks `aria-invalid` from `invalid` or Field; the upload icon is hidden.
 */
export function FileUpload({ label, accept, maxSize, hint, multiple = true, invalid, onFiles, labels, className, id, disabled, 'aria-describedby': describedBy, ...props }: FileUploadProps) {
  labels = useLabels('FileUpload', labels)
  const locale = useLocale(undefined)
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
      else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: labels?.largerThan?.(formatSize(maxSize, locale)) ?? `Larger than ${formatSize(maxSize, locale)}` })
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
        'has-[[aria-invalid=true]]:border-danger not-has-[:disabled]:hover:has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]:focus-visible]:ring-danger-ring has-[[aria-invalid=true]:focus-visible]:shadow-none',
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

const dropZoneInputs = (node: Element) => [...node.querySelectorAll<HTMLInputElement>('[data-slot=file-upload] input[type=file]')]

function focusAfterRemoval(item: HTMLElement) {
  if (!item.contains(document.activeElement)) return
  const all = [...item.parentElement!.children]
  const index = all.indexOf(item)
  const neighbour = [...all.slice(index + 1), ...all.slice(0, index).reverse()].find((other) => other.querySelector('button'))
  if (neighbour) return neighbour.querySelector('button')!.focus()
  const list = item.parentElement!
  const ancestors: Element[] = []
  for (let node: Element | null = list; node; node = node.parentElement) ancestors.push(node)
  // Picked now, while the list's position still says which of several drop zones is its own.
  const near = ancestors.map(dropZoneInputs).find((inputs) => inputs.length > 0)
  const own = near?.filter((input) => input.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1) ?? near?.[0]
  // After the commit: the drop zone may be mounted or enabled by the same update, and the list's wrappers may be gone.
  queueMicrotask(() => {
    // A focus trap (Sheet, Dialog) catches lost focus on its panel, which is one of these ancestors.
    if (!ancestors.includes(document.activeElement!)) return
    const scope = ancestors.find((node) => node.isConnected && dropZoneInputs(node).length > 0)
    if (!scope) return
    const inputs = dropZoneInputs(scope)
    const next = own && inputs.includes(own) ? own : inputs[0]!
    next.focus()
  })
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
 * - Removing the row that holds focus moves it to the next row's button, else the previous one's, else the input of the nearest drop zone on the page, preferring one before the list; the product only unmounts the row.
 * - Give each row a stable `key`: a changed key remounts the row and moves focus to another file.
 * - A removal confirmed in a dialog happens while the row does not hold focus: the product moves focus after the dialog closes.
 * - Words come in `labels` (uploading, cancelUpload, remove, done, failed). A finished or failed file also says so in text for screen readers.
 * - Accessibility: an `li` whose cancel or remove button is named for its file ("Cancel upload of x", "Remove x"); an uploading file shows a progress bar named "Uploading x"; a finished or failed file says "Done" or "Failed" in screen-reader text, so state is never colour or icon alone; file and state icons are hidden; removing the row that holds focus passes it to a neighbouring row's button or the drop zone.
 */
export function FileItem({ name, state, progress = 0, meta, error, onCancel, onRemove, labels, className, ...props }: FileItemProps) {
  labels = useLabels('FileItem', labels)
  const bodyRef = useRef<HTMLDivElement>(null)
  // The cleanup of a layout effect runs while the removed row is still in the document.
  useLayoutEffect(() => {
    const item = bodyRef.current!.parentElement!
    return () => focusAfterRemoval(item)
  }, [])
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
      <div ref={bodyRef} className="grid min-w-0 flex-1 gap-1.5">
        <div className="flex justify-between gap-2 text-body">
          <span className="truncate font-medium">{name}</span>
          {state !== 'uploading' && <span className="sr-only">{' '}{state === 'done' ? (labels?.done ?? 'Done') : (labels?.failed ?? 'Failed')}</span>}
          {meta && <span className="whitespace-nowrap text-caption tabular-nums text-fg-muted"><bdi>{meta}</bdi></span>}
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
