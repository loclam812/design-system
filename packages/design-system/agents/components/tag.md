# Tag

Short, user-defined labels on a record that people may remove or pick; one Tab stop with arrow keys.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/tag/tag.d.ts`.

Exports: `Tag`, `TagGroup`.

- Use tags for free labels; a status is a Badge, whose colour carries meaning. Tags are neutral and take no colours.
- `onRemove` makes tags removable; `selectionMode` lets people pick among many short labels (up to about 20). 2-7 fixed options in a toolbar are a ToggleGroup; filtering a list page by fields is a FilterBar.
- The group is one Tab stop: the arrow keys (← → swapped in right-to-left inside DirectionProvider), Home and End move between tags, Delete or Backspace removes the focused tag, and focus moves to the next tag, else the previous, else the empty text.
- Each removable tag has a × button named "Remove <label>", outside the Tab order with a 24px hit area, for touch, screen readers, switch and voice control. With `selectionMode` too, the × is for pointers only: give those people another way to remove.
- A removed tag fades out before `onRemove` runs; a tag added later fades in.
- Tags wrap; `maxRows` collapses them with "Show all (n)". Labels over 200px truncate and show the full text in a Tooltip.
- All words come in `labels` (remove, showAll, showLess, empty, loading).
- In forced colors (Windows contrast themes) a disabled tag is grey at full strength.
- Accessibility: Read-only tags are a `list` of `listitem`s with no focus; with `selectionMode` the group is a horizontal `listbox` (`aria-multiselectable` for several) of `option`s named by their text, with `aria-selected`; with only `onRemove` it stays a `list` of focusable `listitem`s; removable tags carry `aria-keyshortcuts="Delete"` and `aria-disabled` when disabled; when focusable it is one Tab stop, where ← → (swapped in right-to-left) Home End move, Space or Enter selects (with `selectionMode`), and Delete or Backspace removes and moves focus to the next tag, else the previous, else the empty text; with only `onRemove` the × is a `button` named by `labels.remove` with `tabindex="-1"`, and with `selectionMode` it is hidden from assistive tech, as an option may not contain a button; tags beyond `maxRows` are `aria-hidden`; loading is a `role="status"` text; the Tooltip of a truncated label is not linked as a description, so the label is read once.
