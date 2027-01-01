# ScrollArea

A bounded region that scrolls and stays keyboard reachable.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/scroll-area/scroll-area.d.ts`.

Exports: `ScrollArea`.

- A ScrollArea bounds a list inside a panel. The main page content never gets a second scrollbar.
- A scrollable region is focusable, so it scrolls with the keyboard; give it an accessible name.
- Set the height on the root (for example `className="max-h-42"`).
- In forced colors (Windows contrast themes) the scrollbar thumb stays visible.
- Accessibility: The viewport is a focusable `region` (a Tab stop, so the keyboard can scroll it) named by the required `aria-label` or `aria-labelledby`.
