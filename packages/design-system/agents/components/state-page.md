# StatePage

A full-page message for not found, no access and unexpected errors.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/state-page/state-page.d.ts`.

Exports: `StatePage`.

- Say what happened, whether data is safe, and one way forward.
- Server errors show a reference code, so support can find the request.
- Error pages keep the AppShell around them, so navigation still works.
- One h1 per page: use `headingLevel={2}` when the state sits inside a region that already has the page h1.
- Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, followed by the code, description and actions in reading order; the icon is hidden from assistive tech; no live region; the heading has `tabIndex={-1}` and takes no focus by itself, so the page can focus it to announce a client-side route change.
