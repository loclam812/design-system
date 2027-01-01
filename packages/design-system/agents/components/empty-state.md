# EmptyState

Explains an empty list and offers the next step.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/empty-state/empty-state.d.ts`.

Exports: `EmptyState`.

- Say what is empty and why, then offer the one action that fills it.
- First use: a primary action. No results: offer to clear the search or filters, and move focus to the search, because the button goes away. No permission: say who can grant it, with no button.
- One icon, no illustration on data screens.
- Accessibility: Static content with no role or live region: the title is an `h3` by default (`headingLevel` 2 to 4), so match it to the heading above; the icon is hidden from assistive tech; the action is the caller's button or link and the only Tab stop.
