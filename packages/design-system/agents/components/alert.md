# Alert

An inline message in info, success, warning or danger tone.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/alert/alert.d.ts`.

Exports: `Alert`, `AlertDescription`, `AlertTitle`.

- Inline and persistent, about the page or section it sits in. It never closes by itself.
- `onDismiss` adds a × for an alert people may hide (a tip, a notice they have read); never for one about a problem that still blocks work. After it, move focus to the next heading or control.
- Danger is for problems that block work, for example unsaved changes.
- Accessibility: A plain block with no role, read in page order; `live` makes it `role="alert"` (danger, warning) or `role="status"` (info, success), announced when it appears after load (`role="status"` reliably only when mounted empty and filled later, otherwise use Toast); the dismiss × is a button named by `dismissLabel` ("Dismiss"), a Tab stop that Enter or Space activates, and focus is not moved afterwards, so the page moves it; the icon is hidden from assistive tech.
