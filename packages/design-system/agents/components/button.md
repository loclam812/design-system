# Button

Triggers an action. One primary per view; the rest secondary, outline or ghost.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/button/button.d.ts`.

Exports: `Button`.

- One primary button per view or area. Everything else is secondary, outline or ghost.
- Only the primary button carries the gradient; one per view.
- Danger only for actions that destroy data.
- Icon-only buttons need an accessible label and a tooltip.
- Loading keeps the button width and focus and ignores clicks, pointer presses and Enter, Space or ArrowDown (`aria-disabled`, not `disabled`), so it cannot be activated twice or open a menu it triggers.
- Defaults to `type="button"`; pass `type="submit"` for the form's submit button.
- A link (asChild) is never disabled or loading; render a Button without asChild for those states.
- `variant="link"` is a text action inside a sentence or beside a field label ("Forgot password?"). To go to another page, use Link. It takes the sentence's size; `size` and `iconOnly` do not change it. Its hit area is 24px high.
- The link variant never shows a spinner: `loading` only disables it. Confirm the action with a toast.
- In forced colors (Windows contrast themes) primary and danger buttons have a 2px border; secondary, outline and ghost 1px.
- In forced colors (Windows contrast themes) a disabled button is grey at full strength, and a `link` button is underlined at rest, so it reads as an action.
- Accessibility: A native `button`, so Tab reaches it and Enter or Space activates it; its text is its name, and an icon-only button needs an `aria-label`. While loading it stays focusable with `aria-busy` and `aria-disabled`, keeps its label as the name and hides the spinner from assistive tech.
