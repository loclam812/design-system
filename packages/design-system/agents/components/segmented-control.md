# SegmentedControl

Switches between 2 to 5 views of the same content, with one always active.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/segmented-control/segmented-control.d.ts`.

Exports: `SegmentedControl`, `SegmentedControlItem`.

- SegmentedControl switches between 2 to 5 views of the same content (Day / Week / Month). It acts at once, with no Save.
- More than 5 options, or a choice inside a form: use RadioGroup or Select.
- It always has one active item: pass `value` or `defaultValue` (required by the type); clicking the active item does nothing.
- In forced colors (Windows contrast themes) the active item is filled; when disabled it has a grey edge.
- In forced colors (Windows contrast themes) a disabled item is grey at full strength.
- Accessibility: a `radiogroup` of `radio` items, one always checked, named by the `aria-label` or `aria-labelledby` you pass; the group is one Tab stop, the arrow keys move focus between items, and Space or Enter selects the focused one at once; a disabled item is skipped; the sliding thumb is hidden from assistive tech.
