# Switch

Turns a setting on or off immediately.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/switch/switch.d.ts`.

Exports: `Switch`.

- Takes effect immediately, with no Save button.
- If the change waits for Save, use a Checkbox instead.
- While the change saves, set `loading`: the switch keeps focus but takes no input until it ends.
- Mirrors in right-to-left when wrapped in DirectionProvider: the thumb travels toward the end of the line.
- In forced colors (Windows contrast themes) an on switch fills its track; a disabled one is grey.
- In forced colors (Windows contrast themes) a disabled switch is at full strength.
- In forced colors (Windows contrast themes) an invalid track has a 2px border; a valid one has 1px.
- Accessibility: `role="switch"` with `aria-checked`, named by its label or `aria-label`; one Tab stop, and Space toggles it; `loading` sets `aria-busy` and `aria-disabled`, keeps focus, and ignores Space and clicks; the spinner is hidden from assistive tech; `disabled` takes it out of the Tab order.
