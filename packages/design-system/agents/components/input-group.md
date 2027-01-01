# InputGroup

An input with a leading icon, a unit, a clear button, or a password toggle.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/input-group/input-group.d.ts`.

Exports: `InputGroup`, `InputGroupAddon`, `InputGroupClear`, `InputGroupIcon`, `InputGroupPasswordToggle`.

- A leading icon says what the field is for (search, phone). It is never the only label.
- The clear button appears only when the field has a value.
- Units sit inside the field, on the right (kg, mmHg), so the number stays a plain number.
- The label names the unit too ("Weight (kg)"); the addon is visual only and hidden from assistive tech.
- Use either a clear button or a unit addon, not both: they share the right edge.
- After Clear, focus returns to the input.
- A character count shows when a limit exists; it replaces nothing and sits in the message slot.
- The password toggle goes only on password fields, after the library Input (a raw input does not react). Never start with the password revealed.
- The toggle keeps one label ("Show password"); its pressed state, not a changing name, says whether the password is visible.
- In forced colors (Windows contrast themes) icons take the text colour around them.
- In forced colors (Windows contrast themes) the show and hide button of a disabled password field is grey at full strength.
- Accessibility: The icon and unit addon are hidden from assistive tech, so the field's own label names it (with the unit); the clear button is named "Clear" and returns focus to the input; the password toggle keeps one name, exposes its state with `aria-pressed`, is disabled with its input and hides the password again on submit.
