/** The library's one focus look: a 2px ring and a soft glow around it. The hidden outline turns visible in forced-colors mode, where box shadows vanish. */
export const focusRing = 'focus-visible:outline-hidden forced-colors:focus-visible:outline-[Highlight] focus-visible:ring-2 focus-visible:ring-ring focus-visible:shadow-[0_0_0_7px_var(--glow)]'

/** The same ring drawn inside, for parts whose container clips anything outside (accordion rows, tabs, scroll areas). */
export const focusRingInset = 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:-outline-offset-2'

/** The same 2px mark as an outline inside, for a scrolling stage whose content would cover an inset ring. */
export const focusOutlineInset = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight]'

/** The ring on a wrapper whose own control is hidden, such as a drop zone around its file input. */
export const focusWithinRing = 'has-focus-visible:outline-hidden forced-colors:has-focus-visible:outline-[Highlight] has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:shadow-[0_0_0_7px_var(--glow)]'

/**
 * A field's open popup keeps the look on its trigger, so the field being edited stays marked, until a part inside the
 * popup shows keyboard focus (a search field, a calendar day): then that part carries the one mark on screen.
 * `:where()` keeps the condition at zero specificity, so an invalid field's danger ring still wins.
 */
export const openRing =
  '[:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:outline-hidden [:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:forced-colors:outline-[Highlight] [:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:ring-2 [:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:ring-ring [:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:shadow-[0_0_0_7px_var(--glow)]'
