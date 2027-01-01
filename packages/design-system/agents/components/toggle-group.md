# ToggleGroup

A row of toggles where any number can be on, such as opening days.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/segmented-control/segmented-control.d.ts`.

Exports: `ToggleGroup`, `ToggleGroupItem`.

- ToggleGroup turns several options on or off (opening days). Each button is independent.
- In forced colors (Windows contrast themes) a pressed button is filled; when disabled it has a grey edge.
- In forced colors (Windows contrast themes) a disabled button is grey at full strength.
- Accessibility: a `toolbar` (Radix renders `type="multiple"` as one) named by the `aria-label` you pass, of buttons each with `aria-pressed`; the group is one Tab stop, the arrow keys move focus between buttons, and Space or Enter toggles the focused one on its own.
