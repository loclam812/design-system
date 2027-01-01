# Slider

Pick a number or range by dragging, with keyboard steps.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/slider/slider.d.ts`.

Exports: `Slider`.

- Slider only when an approximate value is fine, and the current value is always shown.
- A value that is not a plain number (a time) gets its words in `aria-valuetext`, so it is not read as "526"; a single thumb only.
- `marks` only point at places on the rail and are not buttons: list their names beside the slider, so keyboard and touch can reach them. Stretches that overlap are drawn on two levels; a third over the same time shares the upper one, so the list carries what the bar cannot. The slider then is one target, 24px high. Horizontal only.
- `keyStep` when a key should move further than the pointer's `step`, as on a time bar; `cancelOnEscape` when a drag acts on release (`onValueCommit`) and must be possible to give up.
- In forced colors (Windows contrast themes) marks are drawn in the text colour, and only height tells the current one.
- In forced colors (Windows contrast themes) the rail is outlined, the range is solid and a pressed thumb is filled; a disabled slider is grey at full strength.
- Accessibility: each thumb is a `slider` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, named by `thumbLabels`, `aria-label`, `aria-labelledby` or the Field label, and is its own Tab stop; the arrow keys change the value by `step`, or by `keyStep`, and Home and End jump to the ends; `id`, `aria-describedby`, `aria-invalid` and `aria-required` sit on the thumb.
