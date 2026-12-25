import { openRing } from '../../lib/focus.js'
import { controlFocusClasses, triggerHoverClasses } from '../input/control-classes.js'

export const selectTriggerClasses = [
  'flex h-control w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-start text-body text-fg',
  'transition-colors',
  triggerHoverClasses,
  controlFocusClasses,
  'data-[placeholder]:text-fg-muted data-[state=open]:border-primary aria-invalid:data-[state=open]:border-danger',
  openRing,
  'aria-invalid:data-[state=open]:ring-danger-ring aria-invalid:data-[state=open]:shadow-none',
  'cursor-pointer aria-busy:cursor-progress disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted',
  '[&>span]:truncate',
]
