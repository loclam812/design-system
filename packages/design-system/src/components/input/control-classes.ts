import { focusRing } from '../../lib/focus.js'

/** The library's focus glow for text-entry and trigger controls. Pass it to `cn()`; do not mutate or override it per product. */
export const controlFocusClasses =
  `${focusRing} focus-visible:border-primary aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-ring aria-invalid:focus-visible:shadow-none`

/** A stronger border on hover for triggers (Select, Combobox, pickers). In :where() so invalid, focus and open borders still win. */
export const triggerHoverClasses = '[&:where(:enabled:hover)]:border-fg-muted'

/** For anything people type in: Safari on iPhone zooms the page into a field whose text is under 16px. */
export const touchTextClasses = 'pointer-coarse:text-base'
