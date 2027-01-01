# Tooltip

A short label for an icon-only control, shown on hover and focus.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/tooltip/tooltip.d.ts`.

Exports: `Tooltip`, `TooltipContent`, `TooltipProvider`, `TooltipTrigger`.

- Tooltip: a short label for an icon-only control. Shows on hover and on keyboard focus. Never holds buttons or links.
- Wrap the app (or the area) once in TooltipProvider; the open delay is 300ms.
- It fades in and leaves at once: the next Escape goes to the Dialog or the menu under it.
- In forced colors (Windows contrast themes) the tooltip has an edge.
- `container` shows the tooltip inside that element instead of `document.body`, for an element shown full screen, where anything outside it is not seen.
- Accessibility: `role="tooltip"`, linked to its trigger by `aria-describedby` while open; it opens on keyboard focus as well as on hover, and Escape closes it; it holds no focusable content, so the trigger needs its own accessible name.
