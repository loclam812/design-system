# Progress

A bar for known progress, plus a Spinner for unknown waits.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/progress/progress.d.ts`.

Exports: `Progress`, `Spinner`.

- Pass a value whenever the work can be measured (an upload, the steps of an import); `null` only while it cannot.
- Under reduced motion an unknown amount shows a still bar in the middle.
- In forced colors (Windows contrast themes) the bar has an outlined rail and a solid fill.
- Accessibility: `role="progressbar"` with `aria-valuemin` 0, `aria-valuemax` and `aria-valuenow` (clamped to that range); `null` leaves `aria-valuenow` out, which reads as indeterminate; name it with `aria-label` or `aria-labelledby` (what is progressing); no keys and no focus, and changes are not announced, so the result goes to a Toast or a `role="status"` text.
- **Spinner**: In forced colors (Windows contrast themes) the ring keeps its gap, so the turn can be seen.
- **Spinner**: Accessibility: Decorative: `aria-hidden`, no role and no live region, so the caller announces the wait (`aria-busy` on the control, or a `role="status"` text).
