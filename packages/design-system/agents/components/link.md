# Link

Goes to another page, record or site: underlined inside a sentence, marked when it opens a new tab.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/link/link.d.ts`.

Exports: `Link`.

- Use Link to go somewhere. An action shown as text (Forgot password? that opens a form, Clear) is a Button with `variant="link"`.
- Inside a sentence, set `inline`: it stays underlined and shows a visited colour. A standalone link on its own line ("Open the orders") underlines on hover.
- `target="_blank"` adds an ↗ icon, a note for screen readers and `rel="noopener noreferrer"`. Open a new tab only for another site.
- A link is never disabled: when the destination is not available, show plain text instead.
- For client-side routing, pass the router's link as the child with `asChild`.
- Accessibility: A native `a` named by its text; a link with `target="_blank"` (not with `asChild`) adds a hidden "(opens in a new tab)" note (from `labels`) and hides the ↗ icon from assistive tech.
