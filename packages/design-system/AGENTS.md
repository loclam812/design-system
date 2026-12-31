# baseplate-ui — rules for agents

Build screens by composing these components and layouts. Never re-create them.

## Golden rules

- Compose, never re-create: if a component below exists, use it.
- No raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `progress` or `hr`, and no clickable `div` or `span`; use the library components.
- Colours, spacing, radius and type come from the theme tokens below, never arbitrary values or hex.
- One primary action per view.
- State is never carried by a fill or a shadow alone (forced colors removes both): a custom part gets a real border and `focusRing`, not a system colour.
- Signed-in pages render inside `AppShell`, whose main area is the `@container` the layouts respond to. The Auth layout sits outside it.
- Each page starts from a layout below.
- When no component fits, ask before building one.
- For right-to-left, set `dir` on `<html>` (a `lang` alone is not enough, and a nested `dir="ltr"` island still flips the `rtl:` icons) and wrap the app in `DirectionProvider` with the same value, so keys and chevrons mirror.

Tokens (Tailwind utilities, nothing else): colours `bg|text|border-{bg, surface, surface-2, surface-3, fg, fg-muted, border, border-strong, primary, primary-hover, primary-press, primary-hi, glow, primary-fg, primary-soft, primary-soft-fg, ring, danger, danger-hover, danger-fg, danger-soft, danger-soft-fg, danger-ring, success, success-soft, success-soft-fg, warning, warning-soft, warning-soft-fg, info, info-soft, info-soft-fg, heat-1, heat-2, heat-3, heat-4, heat-5, heat-3-fg, chart-1, chart-2, chart-3, chart-4, chart-5, chart-6, chart-7, chart-8, scrim}`; type `text-{display, h1, h2, body-lg, body, small, caption, micro}`; radius `rounded-{sm, md, lg}`; shadow `shadow-{sm, md, lg, primary}`; control height `h-{control-sm, control, control-lg}`; motion `duration-(--duration-{0, 50, 100, 150, 200, 250, 400})`, `ease-(--ease-{enter, exit, standard})`; spacing Tailwind default scale (`p-4`, `gap-2`), never `[...]` values.

## Check your work

Run the project's lint before finishing; fix every `baseplate-ui/*` error; treat `no-restyle` warnings as a sign a token or variant is missing.

Turn the lint on once per project. ESLint (`eslint.config.js`); for `.ts` and `.tsx` files, list `typescript-eslint`'s config before it so ESLint has a TypeScript parser:

```js
import baseplate from 'baseplate-ui/eslint'

export default [baseplate.configs.recommended]
```

oxlint (`.oxlintrc.json`), which also covers TypeScript 7 projects:

```json
{
  "jsPlugins": ["baseplate-ui/eslint"],
  "rules": {
    "baseplate-ui/no-raw-element": "error",
    "baseplate-ui/no-arbitrary-value": "error",
    "baseplate-ui/no-raw-color": "error",
    "baseplate-ui/no-direct-primitive": "error",
    "baseplate-ui/no-restyle": "warn"
  }
}
```

The class rules also read `cn`, `clsx`, `cva`, `twMerge` and `twJoin` calls and same-file `const` strings and maps used in `className` (`no-restyle`: only where they reach a component). Imports, parameters and `let` or `var` variables are not followed; moving classes there hides them without fixing them.

Default Tailwind type, radius and shadow steps that are not theme tokens (`text-2xl`, `rounded-xl`, `shadow-2xl`) are reported like arbitrary values.

In a `style` prop, literal font sizes, padding, margin, gap, radius and raw colours are reported too, and a library component takes no `style` at all (`no-restyle`). On other elements, values computed at run time pass.

A project allows extra classes on components with `'baseplate-ui/no-restyle': ['warn', { allow: ['text-fg-muted'] }]` (an entry ending in `-` matches by prefix). Brand differences belong in the theme inputs, not in `className`.

## Pick a layout

Before building a page, read its layout file (summary, rules and source to copy).

| Intent | Use when | Layout file |
| --- | --- | --- |
| Dashboard | Use when people start their day: key figures, what needs attention, and a way into each list. | `node_modules/baseplate-ui/agents/dashboard-page.md` |
| List page | Use when people scan, search and act on many records of one kind. | `node_modules/baseplate-ui/agents/list-page.md` |
| Detail page | Use when people read and act on one record, such as a customer or an order. | `node_modules/baseplate-ui/agents/detail-page.md` |
| Split view | Use when people work through many records one after another and act on each, such as a review queue or an inbox. | `node_modules/baseplate-ui/agents/split-page.md` |
| Form page | Use when people create or edit one record and save it in one step. | `node_modules/baseplate-ui/agents/form-page.md` |
| Multi-step flow | Use when people create one record in ordered steps: a later step depends on an earlier answer, a server check sits between steps, or the form passes about 12 fields. | `node_modules/baseplate-ui/agents/flow-page.md` |
| Settings page | Use when people tune preferences that take effect as soon as they change. | `node_modules/baseplate-ui/agents/settings-page.md` |
| State page | Use when a page cannot show its content: not found, forbidden, an error, or nothing yet. | `node_modules/baseplate-ui/agents/state-page.md` |
| Auth page | Use when people sign in, register or verify before they reach the app. | `node_modules/baseplate-ui/agents/auth-page.md` |

## Components

Props, sub-components and full rules are in the JSDoc of the `.d.ts` file named under each component, relative to `node_modules/baseplate-ui/`; the export list is `dist/index.d.ts`.

### Button

Triggers an action. One primary per view; the rest secondary, outline or ghost.

`dist/components/button/button.d.ts`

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

### ButtonGroup

Joins related buttons into one segmented bar, such as calendar navigation.

`dist/components/button/button.d.ts`

- Accessibility: a `group`; name it with `aria-label`. Each button keeps its own Tab stop and its own name.

### Field

Wires a label, control, help text and error message together, with the right ARIA.

`dist/components/field/field.d.ts`

- One message mode for every form: the slot under the control collapses to zero height when empty and grows open when a help or error message appears.
- Errors replace the help text in the same slot. The slot shows one message: error, else warning, else success, else validating, else help.
- A warning never blocks submit and never marks the field invalid; success only confirms a check the person waited for (an address verified), never every valid field.
- Keep error text to one line, about 50 characters.
- Validate on submit. After that, re-check the fields that show an error on every keystroke, so the error clears as soon as the input is fixed.
- On submit with errors, focus moves to the first invalid field. Long forms (taller than one screen) also get an error summary at the top that links to each field.
- Disabled means it cannot change right now; the help text says why.
- Spacing: 6px label to control, 6px control to message when one shows, 16px between fields.
- Accessibility: FieldLabel is a `<label for>` and FieldControl gives the control `id`, `aria-labelledby`, `aria-describedby` (the message), `aria-invalid` for an error only, `aria-required`, and `aria-busy` while validating or busy; the message slot is a polite live region, so an error, warning or success that appears is announced; the message icons are hidden.

### SettingRow

One setting that applies on change: title and description on the left, its control on the right.

`dist/components/setting-row/setting-row.d.ts`

- Wrap the one control in FieldControl; for a Select, wrap the SelectTrigger.
- Use it for settings that apply on change (Switch, SegmentedControl, ToggleGroup, Select). Fields that wait for a Save button belong in a Field inside a FormSection.
- Title says what the setting is, in a few words; description says what changes when it is on, in one sentence.
- Stack rows directly inside a FormSection; rows are divided by a line, and the last row has none.
- When the row is too narrow, the control wraps under the text.
- Set `loading` while a change saves; on failure put the control back and show `toast.error`.
- Accessibility: built on Field: the title is the control's `<label>` (a click on it toggles a Switch) and the description is its `aria-describedby`; `loading` sets `aria-busy` on the control and blocks input while it keeps focus, with the spinner hidden from assistive tech; `contextualHelp` sits outside the label.

### Label

The always-visible caption above a control, with a required marker.

`dist/components/label/label.d.ts`

- The label is always visible above the control. A placeholder is an example, never the label.
- Required fields carry a red *.
- Accessibility: a native `<label>` bound to its control, so it names the control and a click on it focuses the control; the required asterisk is hidden from assistive tech, so the control itself must carry `required` or `aria-required`.

### Input

Single-line text input and multi-line Textarea.

`dist/components/input/input.d.ts`

- Disabled means it cannot change right now; the field's help text says why.
- Every focusable part has the same focus: a 2px ring with a soft glow, drawn inside where an edge would clip the glow. It is the library's signature; do not override it per product. A custom focusable element takes `focusRing`.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A native `input` or `textarea`, so its role, keys and `disabled` or `readonly` states are the browser's; it needs a name from a Field label or `aria-label` (a placeholder is not a name); `aria-invalid` is passed through and turns the border red.

### SearchField

Narrows the list on the page by text: waits for typing to stop, searches at once on Enter, clears with Escape.

`dist/components/search-field/search-field.d.ts`

- Use it to narrow what the page shows. To go somewhere from suggestions, use the CommandPalette; to pick a value, a Combobox. On a list page with filters, FilterBar holds it.
- The search runs 300ms after typing stops and at once on Enter; a slow server sets `searching`, and the field never locks.
- The clear button and Escape empty a filled field and keep focus there; Escape on an empty field passes on, so a dialog around it closes.
- Name it with `aria-label` or a Field label ("Search orders"); a placeholder is only an example.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A native `type="search"` input (`role="searchbox"`), named by `aria-label` or a Field label; the clear button is named by `labels.clear` ("Clear search") and exists only while the field is filled; Enter searches at once, Escape empties a filled field and keeps focus in it, and on an empty field passes on to the dialog around it; IME composition is ignored; the search icon is hidden from assistive tech. `searching` swaps in a decorative Spinner and the result count is not announced, so the page announces both.

### NumberInput

An exact number in the person's own format: raw while typing, formatted on blur, stepped with the arrow keys.

`dist/components/number-input/number-input.d.ts`

- Use it for exact numbers: prices, quantities, measurements, days. For an approximate value, a Slider; for 2-5 fixed values, a SegmentedControl.
- Shown raw while focused and formatted in the locale on blur ("1.234,50"); it accepts the locale's decimal separator. Pass `decimals` for money (2) and whole numbers (0): blur and Enter round the value to them and reports it through `onValueChange` before `onValueCommit`, so the shown and submitted numbers agree.
- The value is a number, `null` when empty (never 0), or `NaN` when the text is not a number. What people typed stays; the Field shows the error on submit ("Enter a number", "Enter 1 to 365").
- ↑ ↓ step by `step`, Shift ten steps, and never pass `min` or `max`; the scroll wheel never changes the value.
- `stepper` adds − and + for counts with a small range, such as seats; never for prices or measurements.
- The unit or currency code goes in `unit`, after the number, and in the label ("Price (EUR)").
- In a setting that applies on change, save in `onValueCommit` (blur, Enter, + or −) when the value is valid; otherwise put the last saved value back and say why with `toast.error`, as SettingsLayout rules.
- Wrap it in FieldControl like any field; `name` submits the plain number.
- The words of − and + come in `labels` (decrease, increase).
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label`, exposing `aria-valuenow` (left out when empty or not a number), `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter commits; the `stepper` buttons are named by `labels` (Decrease, Increase), skipped by Tab and never take focus from the field, and disable at the limits; the unit is read only if it is in the label.

### OtpInput

A one-time code as separate digit boxes, with paste and keyboard navigation.

`dist/components/otp-input/otp-input.d.ts`

- Use it for a one-time code the user receives by email, SMS or an authenticator app.
- The digit count comes from the backend; never guess it.
- A paste of the full code fills every box, so never block it; a shorter paste fills from the focused box.
- Label the group ("Confirmation code") with a Field label or aria-label; each box is named "Digit n of N".
- Never submit automatically without a visible confirmation (a button or a progress state); `loading` is that state while the code is checked.
- A code reads left to right in every language, so in right-to-left the boxes keep that order and sit at the start of the line, and ← → follow the boxes.
- `id` lands on the first box, so a Field label's `htmlFor` focuses it; the group itself takes no `id`.
- Show a wrong or expired code as a Field error and focus the first box by focusing the group (`ref.current?.focus()`).
- In forced colors (Windows contrast themes) disabled boxes are grey.
- In forced colors (Windows contrast themes) an invalid code box has a 2px border; a valid one has 1px.
- Accessibility: A `group` (name it with a Field label or `aria-label`) of single-digit inputs, each named "Digit n of N"; ← → Home and End move between boxes, Backspace and Delete edit. `aria-invalid` and `aria-required` reach every box, not the group, and `aria-describedby` reaches the group and every box; while `loading` the group is `aria-busy` and the boxes keep focus.

### InputGroup

An input with a leading icon, a unit, a clear button, or a password toggle.

`dist/components/input-group/input-group.d.ts`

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

### Checkbox

A yes/no choice, with an indeterminate state for select-all lists.

`dist/components/checkbox/checkbox.d.ts`

- For independent options; each one can be on or off. A list of up to about 7; from 8, or when search helps, use MultiSelect.
- Indeterminate only on a parent "select all" when some children are checked.
- Pass `label` so the whole label is clickable, not only the box. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not toggle the box. With `label`, `className` styles the whole row (for example `col-span-full`); without it, the box. Without `label`, name the box with `aria-label` or wrap it in your own `<label>`.
- In forced colors (Windows contrast themes) a disabled box is grey at full strength.
- In forced colors (Windows contrast themes) an invalid box has a 2px border; a valid one has 1px.
- Accessibility: role `checkbox`; Tab reaches it and Space toggles it; the indeterminate state is exposed as `aria-checked="mixed"`; `aria-invalid` marks an error. `label` names it and `description` is linked with `aria-describedby`.

### RadioGroup

Pick exactly one option from a short, always-visible list.

`dist/components/radio-group/radio-group.d.ts`

- One choice from 2 to 5 options. More than 5: use Select.
- A disabled option says why, for example "fully booked".
- The group needs a name: inside Field it is labelled by the field label, otherwise pass `aria-label` or `aria-labelledby`.
- Accessibility: `role="radiogroup"` named by `aria-label`, `aria-labelledby` or the Field label; each item is a `radio` named by its `label` (a real `<label>`, so a click on it selects) and described by `description`; the arrow keys move focus and select, skipping disabled items.
- **RadioGroupItem**: Pass `label` so the whole label is clickable, not only the dot. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not select the item. With `label`, `className` styles the whole row; without it, the dot. Without `label`, name the item with `aria-label`.
- **RadioGroupItem**: In forced colors (Windows contrast themes) the chosen item shows a filled dot, grey when disabled; a disabled circle is not dimmed.
- **RadioGroupItem**: In forced colors (Windows contrast themes) an invalid circle has a 2px border; a valid one has 1px.

### Switch

Turns a setting on or off immediately.

`dist/components/switch/switch.d.ts`

- Takes effect immediately, with no Save button.
- If the change waits for Save, use a Checkbox instead.
- While the change saves, set `loading`: the switch keeps focus but takes no input until it ends.
- Mirrors in right-to-left when wrapped in DirectionProvider: the thumb travels toward the end of the line.
- In forced colors (Windows contrast themes) an on switch fills its track; a disabled one is grey.
- In forced colors (Windows contrast themes) a disabled switch is at full strength.
- In forced colors (Windows contrast themes) an invalid track has a 2px border; a valid one has 1px.
- Accessibility: `role="switch"` with `aria-checked`, named by its label or `aria-label`; one Tab stop, and Space toggles it; `loading` sets `aria-busy` and `aria-disabled`, keeps focus, and ignores Space and clicks; the spinner is hidden from assistive tech; `disabled` takes it out of the Tab order.

### SegmentedControl

Switches between 2 to 5 views of the same content, with one always active.

`dist/components/segmented-control/segmented-control.d.ts`

- SegmentedControl switches between 2 to 5 views of the same content (Day / Week / Month). It acts at once, with no Save.
- More than 5 options, or a choice inside a form: use RadioGroup or Select.
- It always has one active item: pass `value` or `defaultValue` (required by the type); clicking the active item does nothing.
- In forced colors (Windows contrast themes) the active item is filled; when disabled it has a grey edge.
- In forced colors (Windows contrast themes) a disabled item is grey at full strength.
- Accessibility: a `radiogroup` of `radio` items, one always checked, named by the `aria-label` or `aria-labelledby` you pass; the group is one Tab stop, the arrow keys move focus between items, and Space or Enter selects the focused one at once; a disabled item is skipped; the sliding thumb is hidden from assistive tech.

### ToggleGroup

A row of toggles where any number can be on, such as opening days.

`dist/components/segmented-control/segmented-control.d.ts`

- ToggleGroup turns several options on or off (opening days). Each button is independent.
- In forced colors (Windows contrast themes) a pressed button is filled; when disabled it has a grey edge.
- In forced colors (Windows contrast themes) a disabled button is grey at full strength.
- Accessibility: a `toolbar` (Radix renders `type="multiple"` as one) named by the `aria-label` you pass, of buttons each with `aria-pressed`; the group is one Tab stop, the arrow keys move focus between buttons, and Space or Enter toggles the focused one on its own.

### Select

Choose one option from a list that opens on demand.

`dist/components/select/select.d.ts`

- Select for more than 5 options, RadioGroup for fewer.
- The open list marks the current value with a check. Unavailable options stay in the list, disabled, with the reason.
- For an optional select pass `onClear` to the trigger and empty the value there (`''` shows the placeholder again): with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. A disabled, read-only or loading trigger has no ✕. Pass `onClear` always, not only while there is a value: the ✕ hides itself without one.
- The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Doctor".
- With `onClear` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
- In forced colors (Windows contrast themes) the ✕ takes the text colour.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline while the list is open.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an unavailable option is grey.
- In forced colors (Windows contrast themes) the separator between groups is drawn in the text colour.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
- Accessibility: A Radix `combobox` trigger opening a `listbox` of `option`s: Enter, Space or ↓ opens it, arrow keys move, Enter picks; disabled options stay listed and cannot be picked. `aria-invalid` and `aria-required` reach the trigger, which a Field label names. The ✕ is a button beside the trigger, named with the field, not in the tab order; Delete or Backspace on the trigger clear the value, and focus stays on the trigger.

### Slider

Pick a number or range by dragging, with keyboard steps.

`dist/components/slider/slider.d.ts`

- Slider only when an approximate value is fine, and the current value is always shown.
- A value that is not a plain number (a time) gets its words in `aria-valuetext`, so it is not read as "526"; a single thumb only.
- `marks` only point at places on the rail and are not buttons: list their names beside the slider, so keyboard and touch can reach them. Stretches that overlap are drawn on two levels; a third over the same time shares the upper one, so the list carries what the bar cannot. The slider then is one target, 24px high. Horizontal only.
- `keyStep` when a key should move further than the pointer's `step`, as on a time bar; `cancelOnEscape` when a drag acts on release (`onValueCommit`) and must be possible to give up.
- In forced colors (Windows contrast themes) marks are drawn in the text colour, and only height tells the current one.
- In forced colors (Windows contrast themes) the rail is outlined, the range is solid and a pressed thumb is filled; a disabled slider is grey at full strength.
- Accessibility: each thumb is a `slider` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, named by `thumbLabels`, `aria-label`, `aria-labelledby` or the Field label, and is its own Tab stop; the arrow keys change the value by `step`, or by `keyStep`, and Home and End jump to the ends; `id`, `aria-describedby`, `aria-invalid` and `aria-required` sit on the thumb.

### Combobox

A searchable select for long or grouped lists.

`dist/components/combobox/combobox.d.ts`

- Use when the list is long (more than about 10) or needs search. It holds one value; for several, use MultiSelect.
- Controlled: once `value` has held a string, `undefined` means no pick and shows the placeholder.
- Group headers for categories; ↑ ↓ and Enter work without a mouse, and ↓ on the closed field opens the list.
- After each change of the search the first match that can be picked is highlighted, else the first disabled one, and the list is at its top. The `Use` row is highlighted only when nothing matches.
- An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing.
- Set `clearable` only on an optional field: with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. The value becomes `''`, as in a field never filled. A disabled, read-only or loading field has no ✕.
- The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Supplier".
- Set `creatable` when the list may lack the answer: typed text that is no option's label or value, in any case, gets a last row `Use "<text>"`, so Enter still picks the best match first.
- For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
- Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Use` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them.
- Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text. A retry for the empty search shows no "Searching…" while it runs.
- In a server list give `valueLabel`, the text of the chosen record, as it is often not among `options`. A row picked here keeps its label while it is the value.
- In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
- In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
- With `clearable` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
- Words come in `labels` (clear, useValue, noResults, typeToSearch, searching, searchFailed, retry, results). `labels.noResults` receives the text that was searched and replaces `emptyText` once there is such a text.
- In forced colors (Windows contrast themes) the ✕ takes the text colour.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
- Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input named by `searchLabel` and a `listbox` of `option`s; focus goes to the search on open and back to the trigger on close; ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter picks it and Escape closes; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open; icons are hidden from assistive tech. The empty text is announced politely: it appears inside a `role="status"` that is already mounted. A disabled option has `aria-disabled`, stays in the arrow-key order and reads its reason with its label. The ✕ is a button named by `labels.clear` and the field, beside the trigger and not in the tab order; Delete or Backspace on the closed trigger clear the value, and focus stays on the trigger. In a server list stale rows are `aria-disabled` and the search names none of them; "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are in the same `role="status"`; Tab from the search reaches Retry, which puts focus back in the search.

### MultiSelect

Pick several values from a searchable list; the picks show as removable chips.

`dist/components/multi-select/multi-select.d.ts`

- Up to about 7 options: a Checkbox list (or a ToggleGroup for short labels in a row). From 8, or when search helps: MultiSelect. One value: Select or Combobox.
- Picks show as chips in the field: three, then "+N more". Each chip's × removes it without opening the list; Backspace on the field removes the last one.
- The list stays open while people pick; the search clears after each pick and picked options stay in place, checked. The footer shows the count and Clear.
- `max` disables the other options once it is reached and says so in the footer.
- Free text only with `creatable` (tags): an "Add "…"" row appears when nothing matches exactly. Without it, values come only from `options`.
- An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing. One that is already picked stays live, so it can be unchecked, and cannot be picked again. The rows that `max` disables are skipped.
- After each change of the search, a pick that empties it included, the list is at its top and the `Add` row is highlighted, else the first result that can be picked, else the first disabled one. A "Selected" row is never highlighted by itself: the arrow keys and the pointer reach it.
- Every picked value without a row in `options` (a created tag, a record outside the results) is listed first, checked, under "Selected", so it can be unchecked there. Give its text in `valueLabels`.
- For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied (a pick empties it) or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
- Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Add` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them. The "Selected" rows are picks, not results: they stay and can be unchecked. While "Searching…" or a failure shows, every pick is listed there.
- Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text.
- Words come in `labels` (remove, noResults, selectedOption, selected, more, upTo, add, clear, selectedGroup, resultsGroup, typeToSearch, searching, searchFailed, retry, results).
- In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
- In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
- Wrap it in FieldControl like any field; errors show under it (form validation rule).
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) each chip has an edge.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an option that cannot be picked is grey.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and option icons take the text colour around them, so they are grey where the text is grey.
- Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; the chip × is a pointer shortcut hidden from assistive tech, so keyboard users remove with Backspace on the closed trigger or by unpicking in the list; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input and a `listbox` whose options carry `aria-checked` and the hidden text "selected" (`labels.selectedOption`); ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter toggles it and the list stays open, Escape closes; focus goes to the search on open, back to the trigger on close and to the search after Clear; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open. A disabled option has `aria-disabled` unless it is picked (then it can be unchecked), stays in the arrow-key order and reads its reason with its label. Picks without a row are options of a group named by `labels.selectedGroup`. In a server list stale rows are `aria-disabled` and the search does not name them. "No results", "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are announced politely: they appear inside a `role="status"` that is already mounted; Tab from the search reaches Retry, which puts focus back in the search; the selected count is not announced.

### DatePicker

Type a date or pick it from a popover calendar.

`dist/components/date-picker/date-picker.d.ts`

- The date is typed or picked: a text field with a calendar button. Use `typed={false}`, a button that only opens the calendar, for a date nobody knows by heart, such as the next free delivery day.
- The week starts on Monday.
- The field accepts the locale's order of day, month and year with ".", "/", "-" or a space between them, one or two digits for day and month, two or four for the year, and digits alone ("24121984"). Spaces around a separator and one final dot are accepted, as in "24. 12. 1984.". A two-digit year is the one from 80 years back to 20 ahead of today, and a century earlier when that would be after `max`.
- Leaving the field or Enter rewrites a date in the locale's order with two-digit day and month and a four-digit year; any other text stays as typed. In controlled use, a typed date the product did not take over is replaced there by `value`, or emptied when `value` is `null`. Digits are Latin and the calendar Gregorian in every locale; other digits and calendars are not read.
- `onValueChange` runs on every keystroke that changes the reading, and on a pick: a `Date`, `null` when empty, or an invalid `Date` when the text is not a date. Check it with `dateProblem`, and in controlled use keep what you are given, the invalid `Date` included. With `typed={false}` it only ever reports a date.
- The component shows no error of its own, and a typed date can be wrong: every form with a typed date checks it on submit and puts its words in the `Field`. `dateProblem(date, { min, max, disabled })` takes the field's `min` and `max`, and its `calendarProps.disabled` as `disabled`, and returns `'invalid'` ("Enter a date like 24.12.1984"), `'min'` ("Choose a date from 01.01.2024"), `'max'` ("Choose a date up to 31.12.2024"), `'disabled'` ("Choose a day from Monday to Friday") or `undefined`. It says nothing about an empty field. Call it from client code: a Server Component or a server action cannot, and checks the submitted text itself.
- `min` and `max` close the days outside them and stop the month arrows there; `calendarProps.disabled` closes further days; `calendarProps.startMonth` and `endMonth` replace where the arrows stop. A closed day can still be typed, whichever of these closes it, and is reported: the product's check (`dateProblem`) refuses it and names the limit. `dateProblem` does not know `startMonth`, `endMonth` or `hidden`: use `min`, `max` and `disabled` for dates that are wrong. `min`, `max` and `labels` exist only on the typed field; with `typed={false}`, use `calendarProps`.
- The placeholder is the format ("dd.mm.yyyy"). Give it with an example in the Field's help text too ("Day.Month.Year, e.g. 24.12.1984"), because a placeholder disappears on the first key.
- Rendered on a server, pass `locale`, so the format shown is the one that is read. Without it the field has no text and no format until it has mounted in the browser.
- A field that is mounted again starts empty after text that was not a date, because an invalid `Date` cannot be turned back into text: reset it to `null` there.
- The value is a local calendar date (midnight in the user's time zone). Never serialise it with `toISOString()`, which shifts the day east of UTC; use `toLocalDateString(date)` (yyyy-MM-dd from local parts).
- Pass `name` to submit the value with a form: `yyyy-MM-dd` for a date, the text as typed when it is not a date, so a server refuses it, and an empty string when empty.
- Deleting the text clears the value. With `typed={false}`, clicking the selected day keeps it and there is no clear action: a product that needs one controls the picker and renders its own button that sets `value={null}`.
- Uncontrolled use: pass `defaultValue`. `value={undefined}` means uncontrolled.
- For dates far from today picked in the calendar, pass `calendarProps={{ captionLayout: 'dropdown', startMonth, endMonth }}`.
- In forced colors (Windows contrast themes) an invalid field or trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the calendar icon takes the text colour around it.
- In forced colors (Windows contrast themes) the open trigger of `typed={false}` keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the placeholder of `typed={false}` is in the disabled colour, so it does not read as a picked value.
- Accessibility: A text input named by its Field label or `aria-label`, followed by a button named "Open calendar" and then the name of the field, with `aria-haspopup="dialog"` and `aria-expanded`; the button or Alt+↓ in the input opens a dialog named like the field ("Choose a date" for a field without a name; both words in `labels`) with focus on the selected day, arrow keys move between days, and Esc or a pick closes it and returns focus to the input. With `typed={false}` the trigger is a `combobox` named by its Field label and reading the chosen date; Enter opens the dialog, named like the field (by `placeholder` for a field without a name), and closing returns focus to the trigger.

### DateRangePicker

Pick a start and end date, with quick presets.

`dist/components/date-range-picker/date-range-picker.d.ts`

- First click sets the start, second click the end. A click after that starts a new range.
- Presets cover the common ranges (today, last 7 days, this month) and sit to the left of the calendar.
- The input shows the range in words, and asks for the end date while it is missing.
- Values are local calendar dates; never serialise them with `toISOString()` (use `toLocalDateString`).
- Closing the popover after only the start click leaves `{ from }` as the value; treat a missing `to` as incomplete.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the preset that matches the range is filled.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the calendar icon takes the text colour of the trigger.
- Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label, and its text is the range in words; Enter or Space opens a popover, a `dialog` named like the trigger (the Field label, `aria-labelledby` or `aria-label`), else "Date range" (`labels.popup`), with focus in the calendar, and Escape closes it and returns focus to the trigger; presets are buttons whose `aria-pressed` marks the matching range; the calendar icon is hidden.

### TimePicker

Pick a time from a list of slots, some of which can be unavailable.

`dist/components/time-picker/time-picker.d.ts`

- Shows real slots, not a free clock. Booked slots are visible but disabled and struck through, so people see why a time is missing. For a free time, such as opening hours, a TimeField.
- Slot length comes from what is being booked (15 minutes in the demo).
- Times use 24-hour format, tabular figures.
- Arrow keys move between free slots (left and right by one, up and down by a row; ← → swap in right-to-left inside DirectionProvider), Home and End jump to the first and last free slot.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the chosen slot is filled; a booked chosen one has a grey edge.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the clock icon takes the text colour of the trigger.
- Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label; the popup is a `dialog` named like the trigger (the Field label, `aria-labelledby` or `aria-label`), else "Time" (`labels.popup`); opening puts focus on the selected slot, else the first free one; the slots are a `listbox` named "Time slots" (`labels.slots`) of `option` buttons with `aria-selected`, one Tab stop; the arrow keys, Home and End move between free slots; a booked slot is `disabled`, named "09:00 booked" (`labels.booked`) and struck through, so it is not colour alone; Escape closes and returns focus to the trigger; the clock icon is hidden.

### TimeField

A typed 24-hour time, for times that are not slots.

`dist/components/time-field/time-field.d.ts`

- Use it for a time that is not one of a set of slots, such as opening hours or a reminder; for bookable slots, a TimePicker.
- It accepts "9", "930", "0930", "9:30", "09.30" and "9 30", and writes `09:30` on blur and Enter; Enter still submits the form.
- The value is `HH:mm`, `null` when empty, or the text as typed when it is not a time: `isTime(value)` tells them apart. Keep in `value` whatever `onValueChange` reports, a text that is not a time included: on leaving the field or Enter, a typed time the product did not take over is replaced by `value`, or emptied when `value` is `null`. A new time or `null` in `value` replaces the text; a new text that is not a time is not shown.
- The Field's help text gives the format with an example ("24-hour, e.g. 09:30"), because the placeholder disappears on the first key; translate `placeholder` (`hh:mm` by default).
- What people typed stays; the Field shows the error on submit, in the product's words ("Enter a time like 09:30", "Choose a time from 08:00").
- ↑ ↓ move the time by `step` minutes (1 by default), Shift ten steps, and never pass `min`, `max`, 00:00 or 23:59; from an empty or unreadable field the first press writes `min`, else 00:00. A typed time outside `min` and `max` is reported as that time, so the product's check names the limit.
- Wrap it in FieldControl like any field; `name` submits `HH:mm`, the text as typed when it is not a time, or an empty string.
- Times use 24-hour format, tabular figures.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label` (the placeholder is not a name), exposing `aria-valuenow`, `aria-valuemin` and `aria-valuemax` in minutes after midnight (`aria-valuenow` is left out when empty or not a time) and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter writes the time out and submits the form; a disabled or read-only field does not step.

### Calendar

The month grid behind the date pickers, for single dates or ranges.

`dist/components/calendar/calendar.d.ts`

- The week starts on Monday.
- Pass a `locale` to localise month and weekday names; the week start stays Monday unless `weekStartsOn` is set.
- Selected values are local calendar dates (midnight in the user's time zone). Never serialise them with `toISOString()`; use `toLocalDateString` from date-picker.
- Inside DirectionProvider in right-to-left, the grid, the arrow keys and the month chevrons mirror.
- A month arrow that stops at `startMonth` or `endMonth` is faded and does not answer the pointer.
- Today has a dot under the number (light on a filled day, dark inside a range), the selected day a primary fill, and days outside the month are muted.
- In forced colors (Windows contrast themes) today keeps its dot, and the month and year dropdowns keep a focus outline.
- In forced colors (Windows contrast themes) selected days are filled, a range as one band; an unavailable selected day has a grey edge, which stays under keyboard focus.
- In forced colors (Windows contrast themes) an unavailable day is grey at full strength; a day outside the month keeps the text colour, since it can be picked.
- In forced colors (Windows contrast themes) the arrows take the text colour around them, and an arrow that stops is grey at full strength.
- Accessibility: A `grid` named by its month and year, each day a button named by its full date in the locale, with the visible number as a word ("Monday, October 26, 2026") so voice control can say it; the grid is one Tab stop, arrow keys move by day and week, Home moves to the start of the week and PageUp or PageDown to another month (arrows mirror in right-to-left); the previous and next month buttons are named and their chevrons are hidden from assistive tech.

### FileUpload

A drop zone with per-file progress rows for uploads.

`dist/components/file-upload/file-upload.d.ts`

- The drop zone also opens the file browser on click or keyboard.
- Allowed types and size limit are written before the user picks a file (use `hint`).
- Each file shows its own state: uploading with progress, done, or failed with the reason. A failed file never blocks the others.
- Uploading files can be cancelled; finished files can be removed.
- Pass `multiple={false}` for a single file; extra dropped files are rejected with "Only one file".
- Words come in `labels` (browse, onlyOneFile, typeNotAllowed, largerThan); `FileItem` takes its own `labels`.
- Presentational: the product owns the upload and feeds `FileItem` the state.
- In forced colors (Windows contrast themes) the drop zone keeps a focus outline.
- In forced colors (Windows contrast themes) a drop zone with a file over it has a solid 2px border; an invalid one has a dashed 2px border.
- In forced colors (Windows contrast themes) the upload and file icons take the text colour: done and failed are told by their shapes and words, not by hue.
- Accessibility: a real, visually hidden `input[type=file]` inside the `<label>` that is the drop zone, so Tab focuses it and Enter or Space opens the picker (dropping is a pointer extra, the picker is the keyboard path); it is named by the headline, described by `hint` and `aria-describedby`, and marks `aria-invalid` from `invalid` or Field; the upload icon is hidden.
- **FileItem**: Removing the row that holds focus moves it to the next row's button, else the previous one's, else the input of the nearest drop zone on the page, preferring one before the list; the product only unmounts the row.
- **FileItem**: Give each row a stable `key`: a changed key remounts the row and moves focus to another file.
- **FileItem**: A removal confirmed in a dialog happens while the row does not hold focus: the product moves focus after the dialog closes.
- **FileItem**: Words come in `labels` (uploading, cancelUpload, remove, done, failed). A finished or failed file also says so in text for screen readers.
- **FileItem**: Accessibility: an `li` whose cancel or remove button is named for its file ("Cancel upload of x", "Remove x"); an uploading file shows a progress bar named "Uploading x"; a finished or failed file says "Done" or "Failed" in screen-reader text, so state is never colour or icon alone; file and state icons are hidden; removing the row that holds focus passes it to a neighbouring row's button or the drop zone.

### Stepper

Where a person is in a flow of several screens: the full step list, or "Step n of N" in narrow columns.

`dist/components/stepper/stepper.d.ts`

- Use steps only when a later step depends on an earlier answer or a server check (an emailed code), or the form passes about 12 fields; otherwise one page of FormSections on FormLayout.
- `variant="list"` for 3 or more steps; `variant="compact"` for 2 steps and narrow columns such as the auth form.
- Put it above the step's heading. Back and Next are the step's own Buttons in its ActionBar (or under the form on the auth frame); Next validates the step, shows errors inline and focuses the first invalid field.
- After Next or Back, move focus to the new step's heading. A Stepper that stays mounted announces the step change; one that mounts with its step does not, so the focused heading carries the change.
- Only done steps can be chosen, through `onStepSelect`; values the person typed are kept when they go back.
- A server error on the last step shows an Alert above its fields and keeps every value.
- In another language, pass `labels` with its `nav`, `step` and `done` words (for example "Schritt 2 von 3"); never rebuild the text around it.
- In forced colors (Windows contrast themes) a done connector looks like an open one, so only the markers show which steps are done.
- In forced colors (Windows contrast themes) a done step is marked by its check in a ring.
- Accessibility: A `nav` named by `labels.nav` holding an ordered list; the current step has `aria-current="step"`, done steps are buttons named "<step>, done" only with `onStepSelect`, and upcoming steps are plain text. Markers and connectors are hidden; the compact bar is a progress named "Step n of N"; a polite live region announces a step change after the first render.

### Progress

A bar for known progress, plus a Spinner for unknown waits.

`dist/components/progress/progress.d.ts`

- Pass a value whenever the work can be measured (an upload, the steps of an import); `null` only while it cannot.
- Under reduced motion an unknown amount shows a still bar in the middle.
- In forced colors (Windows contrast themes) the bar has an outlined rail and a solid fill.
- Accessibility: `role="progressbar"` with `aria-valuemin` 0, `aria-valuemax` and `aria-valuenow` (clamped to that range); `null` leaves `aria-valuenow` out, which reads as indeterminate; name it with `aria-label` or `aria-labelledby` (what is progressing); no keys and no focus, and changes are not announced, so the result goes to a Toast or a `role="status"` text.
- **Spinner**: In forced colors (Windows contrast themes) the ring keeps its gap, so the turn can be seen.
- **Spinner**: Accessibility: Decorative: `aria-hidden`, no role and no live region, so the caller announces the wait (`aria-busy` on the control, or a `role="status"` text).

### Form validation

The form pattern: validate on submit, show errors inline, focus the first invalid field.

`dist/components/field/field.d.ts`

- One message mode for every form: the slot under the control collapses to zero height when empty and grows open when a help or error message appears.
- Errors replace the help text in the same slot. The slot shows one message: error, else warning, else success, else validating, else help.
- A warning never blocks submit and never marks the field invalid; success only confirms a check the person waited for (an address verified), never every valid field.
- Keep error text to one line, about 50 characters.
- Validate on submit. After that, re-check the fields that show an error on every keystroke, so the error clears as soon as the input is fixed.
- On submit with errors, focus moves to the first invalid field. Long forms (taller than one screen) also get an error summary at the top that links to each field.
- Disabled means it cannot change right now; the help text says why.
- Spacing: 6px label to control, 6px control to message when one shows, 16px between fields.
- Accessibility: FieldLabel is a `<label for>` and FieldControl gives the control `id`, `aria-labelledby`, `aria-describedby` (the message), `aria-invalid` for an error only, `aria-required`, and `aria-busy` while validating or busy; the message slot is a polite live region, so an error, warning or success that appears is announced; the message icons are hidden.

### Dialog

A modal window for forms and details. Esc, X and the scrim only close it.

`dist/components/dialog/dialog.d.ts`

- A plain Dialog (forms, details) always has an X. X, Esc and the scrim only close (the scrim not in `full`); they never send a request.
- Primary action on the right, everywhere in the library. Below 480px the buttons stack full width with the primary on top.
- Default focus never lands on a destructive button.
- Bold only the facts that decide the click: who, when, and what can't be undone. The rest stays muted.
- Long content scrolls inside DialogBody; the header and footer stay visible.
- In a window lower than 480px (400% zoom, a phone on its side) the header and footer scroll with the body, in every size.
- `size="xl"` (960px) only for content that needs the width, such as a picture or video beside a list; a form stays `sm` to `lg`.
- `size="full"` for a table or a document beside a form, in a task that returns to the same place on the page; a long form is a page.
- `full` is the window less 16px on every side and always fills the height, with the footer at the bottom when the body is short; below 760px it is the whole window. Its content and X keep clear of the safe areas (a notch) at every width. Put the growing content in DialogBody; a form around the body and footer takes `className="contents"`.
- A press on the scrim does not close a `full` dialog and leaves the focus where it was; X, Esc and the footer close it.
- One more layer may open on a `full` dialog: an AlertDialog or a small Dialog, never a Sheet.
- Closing a `full` dialog with unsaved work asks first with the "Save changes?" AlertDialog, opened by the product; when the work cannot be saved as it is (a flow not yet sent), it asks "Discard changes?" with Keep editing and Discard.
- For a decision that needs an answer (destructive or irreversible), use AlertDialog.
- Words come in `labels` (close).
- When Save sends a request, keep the dialog open until it ends: control `open`, set `loading` on Save and `disabled` on Cancel and the fields, and ignore `onOpenChange` while it runs. Close on success; on failure stay open and show the error.
- Accessibility: `role="dialog"` named by DialogTitle and described by DialogDescription, modal so Tab stays inside; focus moves into it on open and returns on close to what had it when the dialog opened, the trigger or any other control; when that is gone by then (a menu item, a removed row), send focus on with `onCloseAutoFocus` and `preventDefault()`; Escape, the X and the scrim close it (in `size="full"` the scrim does not); the X is an icon button named "Close" (`labels.close`) with its icon hidden.

### Lightbox

Look through a set of pictures and videos as large as the window allows, opened from a grid.

`dist/components/lightbox/lightbox.d.ts`

- For looking through pictures, and videos among them, opened from a grid of MediaThumbnails. Not for uploading, editing, reordering or selecting, and there is no strip of small pictures, slide show or full screen. It is built for up to about 240 pictures and four actions.
- The grid is the product's, not a piece: MediaThumbnails with `gap-3`, 2 per row, 3 from 480px and 4 from 760px of the container; one shape per group (1/1 when tall and wide mix). No pictures is an EmptyState.
- More than 24 pictures: show 24, then a "Show more" Button (outline) that brings 24, with "24 of 240" beside it. It shows `loading`, moves focus to the first new tile, and after a failure reads "Retry" under "Could not load more" and keeps the tiles.
- The product knows how many pictures the set has and their order (`total`), and passes the ones it has at their places. Next stops at the real ends; the place counts the whole set; a step past what is loaded shows as not fetched until the product brings it.
- Give each picture an address (`/record/7/pictures/3`) and make each thumbnail a link to it: opening adds a history entry and a step replaces it, so one Back closes, as the X and Escape do (they go to the grid's address when a link led there). Keep the open picture in state only where no lasting address exists, such as a message not sent yet.
- Every picture has a short `title` or an `alt`; a longer `text` is separate. `thumbnail` is a separate, uncropped small file, and `width` and `height` come with the data.
- The viewer covers the whole window. The empty space around the picture closes it, by mouse and by touch; a drag does not.
- The viewer is dark in light mode and in dark mode alike: it takes the dark tokens itself, so a product's own semantic tokens on `:root` do not reach it unless it also names `[data-slot="lightbox-root"]`. A Dialog that an action opens keeps the page's mode.
- Previous and next are round buttons at the middle of the window's start and end edges, and lie over the picture's edges where the window is narrow; under a video in a window below 760px they sit at the bottom corners, beside the place, clear of the player's buttons. They and the place, a pill at the bottom centre, show only with two or more pictures. A swipe steps too. There is no swipe down to close.
- "Full size" shows for a picture larger than the stage: a drag or the arrow keys scroll it, and a step brings back the fitted one. There is no free zoom. A picture is never stretched past its own size.
- A video is a VideoPlayer in `video`: it stands on the stage, at most 75% of the stage high, with its list beside it from 688px of the player's width. The player's own box plays and pauses, so beside a video only the padding around the player closes. Arrow keys on its sliders stay its own; a step or closing stops it, and stepping onto it does not start it. With the video in full screen the viewer does not step. A video being made or failed is a stop like any other.
- The caption is under the picture, on the viewer's backdrop. It keeps two lines (one under 400px high), so no picture jumps; "Show more" opens the rest over the stage.
- While a picture loads, its `thumbnail` stands in at the final size, and one neighbour each side is fetched ahead.
- A picture that fails says "Could not load this picture" with Retry. `status="removed"` says "No longer available" until the person steps or closes: keep it in the set while the viewer is open, and the viewer drops it from the count.
- Close and the actions are round icon buttons in the top end corner; below 480px, two or more, zoom included, are in a ⋯ menu. A Dialog that an action opens lies on top of the viewer.
- On closing, put focus on the thumbnail that opened it, by its picture and not the last one seen (Safari does not focus a clicked button), in `onCloseAutoFocus` after `preventDefault()`. When that thumbnail is gone or never opened the viewer (an address), use that picture's tile or its neighbour, else the heading above the grid. After an address past what the grid shows, the grid does not load further.
- It fades in, and slides for 200ms after a swipe; other steps are at once. The words come in `labels`.
- Accessibility: a modal `dialog` named by the picture's title, else its `alt`, else "Picture", with the place ("Reader on a table, 3 of 12"); focus starts on the viewer itself. A step keeps focus and is announced; "Loading" (after 300ms), a failure and a removal are polite status messages. ← and → step (mirrored right to left), Escape closes. A focused control that leaves or is disabled hands focus to the place. A picture is described once: its `alt` is silent when the title already says it.

### CommandPalette

Jump to a page, open a record or run an action by typing, from anywhere with ⌘K or Ctrl+K.

`dist/components/command-palette/command-palette.d.ts`

- Use it for going somewhere or running something. To pick a value for a form, use Combobox.
- Open it from the AppBar `search` slot with CommandPaletteTrigger; the shortcut also opens it unless the focused element already handled ⌘K (a rich text editor). Mount one palette per app; any other copy (a preview) sets `shortcut={false}`.
- Groups in this order: Recent, Pages, Records, Actions. With an empty query, show up to 5 Recent items and a few suggested Actions; give a group at most 8 items and let the list scroll.
- Records from a server go in a `remote` group, which the palette does not filter: fetch on `onQueryChange`, set `loading` while it runs, and show CommandLoading, then the items or a CommandError with Retry.
- Choosing an item closes the palette, then runs it. An action that needs a confirm or more input opens the product's AlertDialog or Dialog after the palette closes; there are no nested pages.
- A dialog opened from here has no Trigger of its own, and the command that opened it is gone: send focus back with `onCloseAutoFocus` (after `preventDefault()`) on its content.
- Below 640px the palette fills the width at the top of the screen, with Cancel.
- A `shortcut` on an item is a hint only; the product binds the key itself.
- Words come in `labels` (tryAnother, cancel, noResults).
- In forced colors (Windows contrast themes) the highlighted command has a Highlight outline inside.
- In forced colors (Windows contrast themes) a disabled command is grey.
- In forced colors (Windows contrast themes) the text of the trigger is grey, like a placeholder.
- In forced colors (Windows contrast themes) icons take the text colour around them, a product's own icon colour included.
- Accessibility: A modal dialog named by `label` (a visually hidden title); focus lands in the search field on open; Esc closes it and focus returns to where it was, unless a dialog the chosen item opened has taken it, or the item moved it from an effect or a timeout; `autoFocus` and a `focus()` call directly in `onSelect` are pulled back, because focus is still trapped then. The trigger is named by its visible text and names its shortcut with `aria-keyshortcuts`, the ⌘K hint hidden from assistive tech; arrow keys and typing move the highlight, which the search names through `aria-activedescendant`, and Enter runs the item. Loading and error rows of a remote group are `status` text; Retry works with Enter or Space and puts focus back in the search field.
- **CommandError**: Words come in `labels` (retry).

### AlertDialog

A modal that needs an answer: destructive or irreversible decisions.

`dist/components/alert-dialog/alert-dialog.d.ts`

- Needs an answer: the scrim does nothing, Esc cancels. X, Esc and the scrim never send a request.
- The X is off by default; its name comes in `labels` (close). Turn it on (`showClose`) when both buttons act (Discard / Save): the X is then the only way out that sends nothing. Leave it off when the secondary button only closes ("Keep subscription" already closes). When both buttons act, make both AlertDialogAction (Discard as `variant="outline"`) and mark the safe one with `autoFocus`.
- Primary action on the right. Below 480px the buttons stack full width with the primary on top.
- Default focus is Cancel (Radix default), or the AlertDialogAction marked `autoFocus`. Never on a destructive button: an accidental Enter must never destroy data. In a save dialog the focus belongs on Save, not Discard.
- Bold only the facts that decide the click, with AlertDialogFacts inside AlertDialogDescription: who, when, and what can't be undone.
- One button only acknowledges. If the user need not stop, use a toast instead.
- When the action sends a request, keep the dialog open until it ends: control `open`, call `event.preventDefault()` in the action's `onClick` (it closes the dialog otherwise), set `loading` on it and `disabled` on Cancel, and ignore `onOpenChange` while it runs. Close on success; on failure stay open and show the error.
- Accessibility: role `alertdialog` named by AlertDialogTitle and described by AlertDialogDescription; focus is trapped inside, lands on Cancel (or the `autoFocus` action) on open and returns on close to what had it when the dialog opened, the trigger or any other control (when that is gone by then, such as a menu item or a removed row, send it on with `onCloseAutoFocus` and `preventDefault()`); Esc cancels and the scrim does nothing; the optional X is named from `labels`.

### Sheet

A side panel for a record or a filter set, without leaving the page.

`dist/components/sheet/sheet.d.ts`

- For the details or edit form of one item from a list. The list stays visible on wide screens.
- Opens from the right, 400px wide (640px for long forms), full width below 480px.
- `size="xl"` is for two things side by side (a preview and its details), not for a long form: 960px from 760px of window width, never wider than the window less 48px, the whole window below 760px. Its content keeps clear of the safe areas (a notch) at every width.
- In a window lower than 480px (400% zoom, a phone on its side) the header and footer scroll with the body, in every size.
- Always has an X (in SheetHeader), named from SheetHeader's `labels` (close). Primary action on the right in the footer.
- Closing with unsaved changes asks first, using the "Save changes?" AlertDialog, which the product opens; an `xl` sheet most of all. When the work cannot be saved as it is (a flow not yet sent), it asks "Discard changes?" with Keep editing and Discard.
- A sheet or dialog opened without its own Trigger returns focus by itself. When the control that opened it is gone by then (a menu item, a removed row), send focus on with `onCloseAutoFocus` and `preventDefault()` on its content.
- One level only. A sheet never opens another sheet.
- Accessibility: A modal `dialog` named by SheetTitle; focus is trapped inside and returns on close to what had it when the sheet opened, the trigger or any other control; Esc, a scrim click and the X (named from `labels`) close it.

### Popover

A small floating panel anchored to a trigger, for details and quick actions.

`dist/components/popover/popover.d.ts`

- Popover: interactive content. Opens on click and closes on Esc or a click outside.
- Accessibility: A Radix `dialog` opened by its trigger (`aria-expanded`); focus moves into the content on open, and Esc or a click outside closes it and returns focus to the trigger. Name the content with `aria-label` or `aria-labelledby`.

### Tooltip

A short label for an icon-only control, shown on hover and focus.

`dist/components/tooltip/tooltip.d.ts`

- Tooltip: a short label for an icon-only control. Shows on hover and on keyboard focus. Never holds buttons or links.
- Wrap the app (or the area) once in TooltipProvider; the open delay is 300ms.
- It fades in and leaves at once: the next Escape goes to the Dialog or the menu under it.
- In forced colors (Windows contrast themes) the tooltip has an edge.
- `container` shows the tooltip inside that element instead of `document.body`, for an element shown full screen, where anything outside it is not seen.
- Accessibility: `role="tooltip"`, linked to its trigger by `aria-describedby` while open; it opens on keyboard focus as well as on hover, and Escape closes it; it holds no focusable content, so the trigger needs its own accessible name.

### ContextualHelp

A ? after a field label or setting title that opens a short explanation, with at most one link.

`dist/components/contextual-help/contextual-help.d.ts`

- Use it for an explanation people need now and then: what a value means, how it is counted, where to change it. One line everyone needs is the Field's help text; a label for an icon-only control is a Tooltip.
- Put it in FieldLabel's or SettingRow's `contextualHelp`, so it sits after the label, outside the `<label>`: the field keeps its own name and a label click still focuses the field.
- It opens on click, Enter or Space, never on hover. Focus moves into the panel; Escape returns it to the button; Tab out of the panel closes it.
- The panel holds a `title`, one to three sentences and at most one Link; no controls, images or lists. It is at most 280px wide and stays 16px inside the viewport.
- It stays enabled when its field is disabled, so it can say why. Opening one closes any other.
- Words come in `labels` (trigger).
- Accessibility: an icon button named "About <label>" (`labels.trigger`) opens a popover dialog named by its `title`; Enter, Space or a click opens it, focus moves into the panel, Escape returns focus to the button, and Tab or Shift+Tab out of the panel closes it and continues from the button; the ? icon is hidden; it stays enabled when its field is disabled.

### DropdownMenu

A menu of actions or view options opened from a button.

`dist/components/dropdown-menu/dropdown-menu.d.ts`

- For actions, and for a setting that takes effect at once (playback speed, caption language): radio or checkbox items that show the present choice. A value that a form saves is a Select.
- `container` opens the menu inside that element instead of `document.body`, for an element shown full screen, where anything outside it is not seen.
- The destructive item comes last, after a separator, in red (`variant="danger"`). It opens a confirm dialog.
- A dialog opened from a menu item has no Trigger of its own, and the item is gone when it closes, so the dialog cannot return focus by itself: keep a ref on the menu button and focus it in `onCloseAutoFocus` on the dialog content (after `preventDefault()`).
- Row actions: leave out an action that does not apply to the row, rather than disabling it, since keyboard users skip disabled items without knowing why. When no action applies, leave out the menu button.
- In forced colors (Windows contrast themes) the highlighted item, the destructive one too, has a Highlight outline inside.
- In forced colors (Windows contrast themes) the separator is drawn in the text colour and the destructive item loses its red, so its words and its place after the separator must tell it.
- In forced colors (Windows contrast themes) a disabled item is grey.
- In forced colors (Windows contrast themes) icons take the text colour of their item, a product's own icon colour included.
- Accessibility: Radix `menu` opened from its trigger button: Enter opens, arrow keys move, Enter selects, Esc closes and returns focus to the trigger; checkbox items are `menuitemcheckbox`. Name an icon-only trigger with `aria-label`.

### Toaster

Short, non-blocking feedback after an action. Mount one Toaster, call toast().

`dist/components/toast/toast.d.ts`

- Confirms an action the user just took; it never asks for a response.
- Closes by itself after about 4 seconds. A problem the user must act on is an Alert or a dialog.
- A toast with an `action` (Undo) stays until people act or close it.
- Bottom right, at most 3 stacked.
- While a BottomNav shows, toasts rise above it, so neither is hidden. A product that passes its own `offset` or `mobileOffset` adds `var(--bottom-nav-height, 0px)` to its bottom value.
- Render one Toaster near the app root; call `toast.success('Saved')` from anywhere.
- In forced colors (Windows contrast themes) icons take the text colour: the tone is told by the icon shape and the words, not by hue.
- Accessibility: Sonner renders one `region` named "Notifications" that is a polite live region (`aria-live="polite"`), so each toast is announced without taking focus; Alt+T moves focus into it; a toast with an `action` has real buttons (the action and a close button named "Close toast") and stays until used; the status icons are hidden from assistive tech, and the words carry the meaning, not the colour.

### BottomNav

The main destinations in a bar at the bottom of a phone.

`dist/components/bottom-nav/bottom-nav.d.ts`

- For 3 or more main destinations on a phone, with or without a sidebar. With 1 or 2 leave `bottomNav` out: the menu button and the drawer stay. With no destinations, or a list that failed to load, leave it out too.
- Up to 5 destinations are all BottomNavItems; from 6, four BottomNavItems and a BottomNavMore. Never more cells, and the bar never scrolls sideways.
- Navigation only: no action such as "New" in the bar.
- Labels are one word chosen for the bar; one that still does not fit breaks onto a second line, never truncates. Set the page's `lang`, so it breaks at a hyphen; a capitalised English word may not, so put a soft hyphen in it (`Appoint&shy;ments` in JSX text).
- It shows while the shell is narrower than 640px and at least 400px high, on every page, form pages too: a form's ActionBar sits on top of it. It does not hide while people scroll.
- The on-screen keyboard covers the bar; do not set `interactive-widget=resizes-content` on the page.
- With `viewport-fit=cover`, the bar pads the bottom safe area and AppShell the other three.
- With 3 to 5 destinations no drawer is left on a phone, so what SideNavFooter holds must also be in a user menu.
- `loading` only when the destinations depend on rights loaded later.
- Words come in `labels` (main, loading).
- Accessibility: A `nav` named "Main" (`labels.main`) of links after `main` in the reading order, as it looks; each is a Tab stop and arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
- **BottomNavItem**: One per main destination, the same destinations as the drawer's SideNavItems, with an outlined icon and a short label. The item of the current section is `active`; a page outside the sections marks none.
- **BottomNavItem**: Pass `asChild` with the router's link so navigation stays client-side. A tap on the current one is the same link again; the product may scroll `main` to the top.
- **BottomNavItem**: The current one has a soft pill behind its icon and a 2px `primary` line on the bar's upper edge; hover and press do not change it. The icon stays outlined.
- **BottomNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+", on the icon's corner. The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **BottomNavItem**: In forced colors (Windows contrast themes) the current destination has no pill; its line is Highlight.
- **BottomNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **BottomNavItem**: Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a pill so it does not rest on hue; the icon is hidden from assistive tech, and the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").
- **BottomNavMore**: From 6 destinations, after four BottomNavItems; the product chooses the four.
- **BottomNavMore**: When the current destination is one it hides, pass its label as `current`: More takes the mark and says so in its name ("More, current: Team").
- **BottomNavMore**: `count` is the sum of the counts it hides, a number up to 9, then "9+", named "7 waiting" (`labels.count`).
- **BottomNavMore**: Words come in `labels` (more, current, count).
- **BottomNavMore**: Accessibility: A button named "More" (`labels.more`) with `aria-expanded`, plus the hidden current destination and count; it opens the modal drawer, and focus returns to it when the drawer closes.

### TopNav

The main destinations in the app bar, for a product without a sidebar.

`dist/components/top-nav/top-nav.d.ts`

- For 3 to 6 main sections of one or two words, one level only, text without icons, no submenus. With more, or with a sidebar, use SideNav; views inside a page are Tabs.
- Put it in AppBar `nav` of an AppShell with `sidebar={false}`. Below the shell's `topNavFrom` it gives way to the menu button and the drawer.
- Labels never truncate or wrap. A row that is still too wide (enlarged text) scrolls sideways, with the current destination in view.
- A section with nothing in it stays and explains itself in the page; one a person has no right to open is left out. No disabled destination.
- Destinations are normally known at once; `loading` only when they depend on rights loaded later.
- Words come in `labels` (main, loading).
- Accessibility: A `nav` named "Main" (`labels.main`) of links, each a Tab stop in order; arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
- **TopNavItem**: One per main section, a word or two, the same destinations as the drawer's SideNavItems. The item of the current section is `active`; a page outside the sections marks none.
- **TopNavItem**: Pass `asChild` with the router's link so navigation stays client-side.
- **TopNavItem**: The current one has the sidebar's soft fill and a 2px `primary` line on the bar's lower edge; hover and press do not change it.
- **TopNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **TopNavItem**: In forced colors (Windows contrast themes) the current destination has no fill; its line is Highlight.
- **TopNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **TopNavItem**: Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a fill so it does not rest on hue; the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").

### Tabs

Switches between views of one object without leaving the page.

`dist/components/tabs/tabs.d.ts`

- Switch between views of the same object. Never for the steps of a flow.
- ← → move between tabs; Tab moves into the panel.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the tab, so nothing clips or covers it.
- In forced colors (Windows contrast themes) only the active tab is underlined (in the disabled colour when it is disabled), over a line under the whole list.
- In forced colors (Windows contrast themes) a disabled tab is grey at full strength.
- Accessibility: Radix `tablist`, `tab` and `tabpanel`; the list is one Tab stop, ← → move between tabs (disabled ones are skipped) and Tab moves into the panel; the active tab has `aria-selected`.

### Link

Goes to another page, record or site: underlined inside a sentence, marked when it opens a new tab.

`dist/components/link/link.d.ts`

- Use Link to go somewhere. An action shown as text (Forgot password? that opens a form, Clear) is a Button with `variant="link"`.
- Inside a sentence, set `inline`: it stays underlined and shows a visited colour. A standalone link on its own line ("Open the orders") underlines on hover.
- `target="_blank"` adds an ↗ icon, a note for screen readers and `rel="noopener noreferrer"`. Open a new tab only for another site.
- A link is never disabled: when the destination is not available, show plain text instead.
- For client-side routing, pass the router's link as the child with `asChild`.
- Accessibility: A native `a` named by its text; a link with `target="_blank"` (not with `asChild`) adds a hidden "(opens in a new tab)" note (from `labels`) and hides the ↗ icon from assistive tech.

### Breadcrumb

Shows where a page sits in the hierarchy and links back up.

`dist/components/breadcrumb/breadcrumb.d.ts`

- Shows where the page sits in the hierarchy. The last item is the current page and is not a link.
- Hidden on top-level pages.
- `className` styles the inner list; other props go to the nav.
- Words come in `labels` (breadcrumb).
- Accessibility: a `nav` landmark named "Breadcrumb" (`labels.breadcrumb`) around an ordered list; the last item is `aria-current="page"` and not a link; each link is a Tab stop followed with Enter; the `/` separators are CSS content, not DOM text.

### Pagination

Moves through long lists page by page, collapsing distant pages.

`dist/components/pagination/pagination.d.ts`

- Always 7 slots, so Next never moves under the cursor while you click through.
- The last page shows the total; "10 11 12" would only take space.
- "…" always hides 2 or more pages; a single hidden page is shown as its number.
- Expects 1 <= page <= pageCount.
- In right-to-left (inside DirectionProvider) the previous and next chevrons mirror.
- Words come in `labels` (navigation, previousPage, nextPage, page, count).
- Focus stays on the clicked control after re-render; if that control becomes disabled or goes away, focus moves to the current page. A page that arrives after focus moved to another control leaves it there.
- In forced colors (Windows contrast themes) the current page is filled.
- Accessibility: a `nav` named "Pagination" (`labels.navigation`) of buttons named "Previous page", "Next page" and "Page n", each a Tab stop; the current page is `aria-current="page"`; an unavailable Previous or Next is `disabled`; the "…" gaps are hidden; focus stays on the clicked control after a page change, or moves to the current page when that control becomes disabled; the page count (`showCount`) is a polite live region, so a page change is announced.

### NotificationCenter

A bell in the app bar with the unread count, opening a panel of notifications that link to their records.

`dist/components/notification-center/notification-center.d.ts`

- Put it in AppBar `actions`, before the user menu. One per app.
- The counter shows up to 9, then "9+"; the bell's name carries the exact number ("Notifications, 12 unread"). Only a page of notifications is loaded, so pass `unreadCount` with the server's exact total; without it the bell counts the unread items passed in.
- Opening the panel marks nothing; opening an item marks it read (in `onOpen`); Mark all as read clears the rest.
- Each item is one sentence with the person first in `<strong>`, and links to its record. No menu per item.
- Newest first under day headings, with times like Timeline. Pass about 20, then `onShowOlder`.
- Loading, error and "You're all caught up" are built in. New notifications update the counter; this piece shows no toast.
- Words come in `labels` (bell, unread, markAllRead, loading, error, retry, emptyTitle, emptyDescription, showOlder).
- In forced colors (Windows contrast themes) the unread dot is drawn in the text colour.
- In forced colors (Windows contrast themes) the bell count has an edge in place of its fill.
- Accessibility: The bell is a button named "Notifications, N unread" with the exact count (the badge is hidden); the panel is a `dialog` labelled by its heading. Focus moves to the first notification on open and back to the bell on Esc; unread items start with hidden "Unread:" text; loading and error are `status` text.

### DescriptionList

Label and value pairs for detail pages, and the key figures of a dashboard with their change and a link.

`dist/components/description-list/description-list.d.ts`

- Label and value pairs for a detail page, such as a customer's email, plan and phone, or an order's date, total and status.
- Pick 1 to 4 columns by how many pairs fit; the list collapses itself on narrow widths (inline: below 760px and 480px; stacked: below 686px, 480px and 290px).
- A phone number or code goes in a `<bdi>`, so right-to-left keeps its order.
- Keep labels short nouns; the value is the data, not a sentence. Long values such as emails wrap.
- `layout="inline"` (default) puts the label left and the value right. `layout="stacked"` puts a small label above a large value, for key figures such as totals or readings; add `unit`, which follows the value in small text, joined to it so the two stay on one line wherever the figure fits.
- Key figures on a dashboard are stacked items in one Card, 2 to 6 of them; `columns={4}` when wide.
- `change` holds the amount and the period only ("3 from last week", never "3 more"); `trend` draws the arrow and is read as "up" or "down". `tone` says whether the change is good or bad: it picks the colour, never the direction, and is read as "better" or "worse". Leave `tone` out when the change is neither.
- Words come in `labels` on DescriptionItem (up, down, better, worse), each holding its own punctuation and spacing.
- `action` is one link to the list behind the figure, such as `<Link href="/queue">Open the queue</Link>`.
- `chart` holds a Sparkline under the value: the figure's shape over time, never a second number.
- In forced colors (Windows contrast themes) `tone` has no colour, so "better" or "worse" is shown after the change, which makes the line longer.
- Accessibility: A native `dl` with a `dt` and a `dd` per item, grouped in `div`s, so a screen reader reads each term with its definition; the trend arrow is hidden and replaced by the words "up" or "down", and `tone` adds "better" or "worse" (all from `labels`), so colour never carries the change alone; it takes no focus of its own, and an `action` link is the caller's.

### Charts

Sparkline, BarChart, LineChart and HeatMap: the shape of a figure, a comparison, a trend and where a quantity gathers, readable by keyboard and as a table.

`dist/components/chart/chart.d.ts`

- **LineChart**: Use it for change over time, up to 4 series. More: fold into "Other" or split into small multiples. Never two y-axes.
- **LineChart**: One series uses the brand colour and needs no legend. Two to four take the chart palette in order, with a legend and, from 480px wide, a label at each line's end; colour follows the series, never its rank.
- **LineChart**: In forced colors (Windows contrast themes) hues are given up: lines and text take the text colour, the grid is grey, and each of two to four series has its own dash pattern, shown in the legend and tooltip too.
- **LineChart**: Missing values are `null`: the line breaks there instead of dropping to zero.
- **LineChart**: Hover, a tap or ← → reads every series at a point, and a tap keeps it until a tap outside; Chart | Table shows the data as a table. Loading, error with `onRetry`, and empty are built in.
- **LineChart**: In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
- **LineChart**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, legend, noData, view, lineSummary).
- **LineChart**: Accessibility: The plot is a focusable `group` named by a summary of the series; ← → ↑ ↓, Home and End step through the points and Esc clears, reading every series at the point in a polite live region. Chart | Table shows the same data as a table; the legend is a labelled list; loading and error are `status` text.
- **BarChart**: Use it to compare up to about 12 categories or buckets; fold the rest into "Other". Part of a whole is a bar too, never a pie. To show how much of a whole each share is, stack Meters; a BarChart answers which is largest.
- **BarChart**: Bars start at zero; each row ends with its value. Sort by value unless the order means something (days, steps).
- **BarChart**: One series, in the brand colour. Hover, a tap or ← → reads a bar, and a tap keeps it until a tap outside; Chart | Table shows the data as a table.
- **BarChart**: In forced colors (Windows contrast themes) bars take the text colour, the zero line is grey and the row being read gets a Highlight outline.
- **BarChart**: Loading, error with `onRetry`, and empty are built in.
- **BarChart**: In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
- **BarChart**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, barSummary).
- **BarChart**: Accessibility: The plot is a focusable `group` named by the title and a summary; ← → ↑ ↓, Home and End step through the bars and Esc clears. The bar reached is read from a polite live region and as the group's description. Chart | Table shows the same data as a table; loading and error are `status` text.
- **HeatMap**: Use it for up to 7 rows by 24 columns of values of zero or more, already grouped into cells, to see at a glance where a quantity gathers. For a trend use a LineChart, to compare up to about 12 amounts a BarChart. There is no scale around a midpoint such as more or less than planned: show two maps or a Table.
- **HeatMap**: Five steps of the brand hue, darker is more in light mode and lighter is more in dark mode. They cannot be told apart from a status colour: with a red brand a map can read as an alarm. The palest step is only about 1.3 to 1.5:1 on the card, so the readout and the table carry the values.
- **HeatMap**: Equal steps from zero to a round number. `max` fixes the top, and the legend then ends in "more" when a value lies beyond. Without it one value far above the rest leaves the map nearly all pale: fix the top where that can happen. Whole numbers below 5 get one step each.
- **HeatMap**: Zero is a small dot and no data (`null`) a slanted line; the legend shows both and a sentence counts the missing cells. When every value is zero the grid stays and the legend says so; when every value is missing the empty state shows.
- **HeatMap**: In forced colors (Windows contrast themes) a block rises a fifth of the cell with each step, printed values stand without blocks, and the cell being read gets a Highlight edge.
- **HeatMap**: Over a `drawing` the cells and the legend are half see-through and no values are printed; a line in the drawing can make a cell look further along than its step.
- **HeatMap**: A `drawing` is a line drawing in SVG shapes, drawn in the theme's colours, at most 430px high; photos are not supported.
- **HeatMap**: At most 24 columns. All stay on screen at 320px, about 7px a cell with long row names, so a tap can hit the neighbour; slide to the right cell or open the table. A cell is at most 72px wide and 28px high, 24px below 480px.
- **HeatMap**: Hover, a tap or a sideways slide, or the keys read one cell; a vertical swipe scrolls. A cell does nothing on click.
- **HeatMap**: `printValues` prints short numbers in every cell, and none at all when the longest does not fit; so they go when the map narrows.
- **HeatMap**: Two `maps` share rows, columns, scale, legend and Tab stop, side by side from 760px; they load and fail together, so one failed load hides both.
- **HeatMap**: Long row names are cut at 30% of the width and column names are thinned: put names on rows, and put what differs first in a name.
- **HeatMap**: The legend is always under the grid and cannot be clicked.
- **HeatMap**: Numbers are short in the legend and cells, and full in the readout and the table. Pass `formatValue` or `unit` for a unit.
- **HeatMap**: In right-to-left the rows, columns, legend and drawing stay left to right; the title, switch, sentence and the order of two maps follow the page.
- **HeatMap**: Chart | Table shows every value as text; the longer side runs down and the first column stays in place. Two maps give two tables.
- **HeatMap**: Loading, error with `onRetry`, and empty are built in.
- **HeatMap**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, legend, noData, more, allZero, missingCells, heatSummary).
- **HeatMap**: Accessibility: the grid is one focusable `group` named by the title, the highest and lowest cell and the number without data. Tab starts at the highest cell; arrows move, Home and End go to the row's ends, Ctrl+Home and Ctrl+End to the first and last cell, Esc clears. The cell reached is read from a polite live region and as the group's description. A screen reader in browse mode keeps the arrow keys: its user opens the table view, which holds every value.
- **Sparkline**: Put it under a key figure (DescriptionItem `chart`); the figure and its change text carry the numbers, the sparkline only the shape.
- **Sparkline**: One series, in the brand colour. `label` names the figure for screen readers.
- **Sparkline**: In forced colors (Windows contrast themes) the line takes the text colour.
- **Sparkline**: Words come in `chartLabels` (sparklineSummary).
- **Sparkline**: Accessibility: `role="img"` named by a spoken summary of the shape (`label`, first and last value, high and low); the numbers themselves live in the figure beside it.

### Table

Dense rows with sorting, selection and a bulk-action toolbar.

`dist/components/table/table.d.ts`

- Presentation only. Sorting, filtering and data loading stay in each product; the table shows the sort direction and the selection.
- Selecting rows swaps the toolbar for bulk actions in the same slot (TableToolbar), so the table never moves.
- The header stays visible while the body scrolls (`stickyHeader` with `maxHeight`).
- Row actions sit in the last column behind a ⋯ menu.
- After a row is removed, the page moves focus to the next row's first control, else the previous row's, else the TableEmpty action or the table region; the menu or dialog trigger it would return to left with the row.
- Amounts, counts and other numbers: `numeric` on the TableHead and on its TableCells, so the column and its header align right.
- Filters above the table: a FilterBar in ListLayout's `toolbar`; it folds its filters into "Filters (n)" below 480px.
- The wrapper scrolls, so it is a focusable region that needs an accessible name (`aria-label` or `aria-labelledby`).
- While the data loads, TableLoading fills the body with skeleton rows, so the headers stay.
- No results after a search or filter: a TableEmpty row holding an EmptyState, so the headers stay. Nothing yet (first use): an EmptyState in place of the table.
- Row selection is the first column: TableSelectHead and TableSelectCell. The product keeps the selection; filtering to zero rows clears it.
- A row that holds more (an order's line items) opens a TableDetailRow under it with a TableExpandCell; the detail spans every column. Child rows in the same columns (a tree table) are not supported.
- In forced colors (Windows contrast themes) a selected row shows a Highlight bar at its start.
- Accessibility: the wrapper is a focusable `region` named by `aria-label` or `aria-labelledby`, so Tab reaches it and the arrow keys scroll it, and the `table` inside has the same name; headers are `th scope="col"`, a sortable one holds a button and sets `aria-sort`; a selected row sets `aria-selected`; the select checkboxes are named ("Select all rows", "Select <row>"); the expand button names its row and sets `aria-expanded` and `aria-controls`, and a closed detail row is `hidden`; TableLoading adds a `role="status"` text; TableToolbar announces the selected count in a polite live region; sort and chevron icons are hidden.
- **TableToolbar**: Words come in `labels` (selected: the count shown while rows are selected).
- **TableToolbar**: In forced colors (Windows contrast themes) the toolbar band has an edge.

### FilterBar

Narrows a list: a search, filters that show their value and a ×, and Clear all; folds into a Sheet when narrow.

`dist/components/filter-bar/filter-bar.d.ts`

- Put it alone in ListLayout's `toolbar`, or above a SplitLayout list. For a search with no filters, use a SearchField.
- Filters apply at once; the search waits about 300ms after typing stops. A slow server shows the table loading; the bar never waits or locks.
- An active filter's trigger shows its value ("Status: Shipped", "Category: Shoes +1") and a × that removes it; focus returns to the trigger. Clear all removes every filter and the search, then focuses the search.
- Three kinds: FilterSelect (one of), FilterMultiSelect (any of) and FilterDateRange. A filter list gets a search from 8 options.
- Keep the values in the URL (search params) so a reload or a shared link shows the same list; the bar is controlled.
- The count stays in ListLayout's `summary`; pass `results` for the Sheet's "Show n results". No match: a TableEmpty with Clear filters, which also focuses the search through `searchRef`: the button goes away with the empty state.
- A filter whose options come from a server takes `loading`, and `error` with `onRetry`.
- In the Sheet, a FilterSelect with 8 options or more is a Combobox with a ✕ that takes it back to `allLabel`, named "Clear" and the filter's label.
- In forced colors (Windows contrast themes) that ✕ takes the text colour.
- Words come in `labels` (filters, clearAll, close, showResults); each filter takes its own `labels` (remove, search, loading, error, retry, noResults, selected, selectedOption, selectedGroup, clear, chooseEndDate).
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) icons take the text colour around them.
- Accessibility: the search is a `searchbox` named by `searchLabel`; each filter is a button that opens a popover (a `dialog` named by the filter's label) and carries its value in its name ("Status: Shipped"), followed by a button named "Remove <label> filter" that returns focus to that trigger; opening one focuses its search, or its list of options (named by the filter) when it has none, so ↑ ↓ and Enter pick; in a filter without a search, Tab moves only between the list and Clear and never leaves the popover; Escape closes a popover; picked options are `aria-checked` and add "selected" for screen readers; loading and error rows are `role="status"`; Clear all moves focus to the search, or to the first filter or "Filters (n)" when there is none; below 480px the filters fold into a "Filters (n)" button that opens a Sheet dialog.

### Timeline

What happened to one record, who did it and when: newest first, grouped by day.

`dist/components/timeline/timeline.d.ts`

- Use it for the history of one record (an order, a customer, a ticket). For an audit log people sort and filter, use a Table. Conversations with replies are not a timeline.
- Newest first, always; the timeline sorts what it is given. Day headings say Today, Yesterday, then the date; each event shows its time of day.
- Each event is one sentence in `title`, with the person who did it first in `<strong>`; a system event names no person. Add `change` (from → to), `badge` (the status it set) or `note`, never more than one.
- Notes show three lines, then Show more.
- Pass about 20 events, then `onShowOlder` appends the next page; set `showingOlder` while it loads and `olderError` when it fails. Focus moves to the first older event once it loads, unless focus has left the timeline.
- Loading, error and empty are built in (`loading`, `error` with `onRetry`, no events); do not wrap it in another EmptyState.
- Words come in `labels` (loading, error, retry, emptyTitle, emptyDescription, showOlder, olderError, showMore, showLess).
- In forced colors (Windows contrast themes) the connectors are drawn in the text colour and a note block has an edge.
- In forced colors (Windows contrast themes) event icons take the text colour around them.
- Accessibility: An `ol` named by `aria-label` or `aria-labelledby`, of day groups, each with a nested `ol` of events; an event is an `article` with a `time` element (`dateTime`), and its marker is hidden from assistive tech; a long note's Show more is a button with `aria-expanded` and `aria-controls`; Show older is `loading` while it fetches and, when it brings events, focus moves to the first new one so it survives the button leaving, unless focus has left the timeline; loading, error and a failed older page are `role="status"`, and the error has a Retry button.

### CommentThread

A conversation about one record: oldest first, one level of replies, edit and delete, and a composer.

`dist/components/comment-thread/comment-thread.d.ts`

- Use it for people talking about one record (a ticket, a customer, an order). For what happened to the record, use a Timeline; the two can sit side by side.
- Oldest first, the composer at the bottom; pass the latest page and `onShowEarlier` for older ones.
- One level of replies, two shown, then "Show n more replies".
- Times are absolute, like Timeline ("Today 14:05"); never "2 min ago".
- Plain text with line breaks; no mentions yet.
- Words come in `labels` (you, sending, retry, loading, emptyTitle, showEarlier, …).
- Only my comments get Edit and Delete. An edit marks the comment "(edited)"; a deleted comment with replies stays as "Comment deleted", without one it is removed.
- Show a sent comment at once with `status: 'sending'`; on failure set `status: 'failed'`, which offers Retry and Delete. Never drop what people typed.
- Keep the comment's `id` when the server confirms it: a changed id remounts the comment, so focus, an open reply and its draft are lost.
- ⌘/Ctrl + Enter sends, Enter adds a line. Loading, error and empty are built in; do not wrap it in another EmptyState.
- Accessibility: Comments are an `ol` named by `aria-label` or `aria-labelledby`, each an `article` with the author and a `time`, replies in a nested list, avatars hidden from assistive tech; the composer is a textarea named "Write a comment", "Reply to <name>" or the edit label (all from `labels`), where ⌘/Ctrl + Enter sends and Escape cancels a reply or edit; focus moves into the box when a reply or edit opens, back to the Reply link or actions button when it closes, and to the composer after a send or a confirmed or cancelled delete; when a pressed button leaves, focus moves to a comment ("Show n more replies": the first reply it showed; Retry: that comment; the last Show earlier: the first comment), unless it has moved elsewhere; delete and discard ask in an `alertdialog`; loading and error are `role="status"`. A failed send is announced politely: the sending text and the "Not sent" text share one `role="status"`; a sent comment is not announced.

### List

A short stack of items to open, act on or pick: one Tab stop, arrow keys, and → into each ⋯ menu.

`dist/components/list/list.d.ts`

- Use it for items with a title and a little detail. Many columns, sorting or bulk actions are a Table; the split view's queue is a SplitList.
- One mode per list: display, navigable (items with `href`, or with `asChild` and the router's link as the child), or selectable (`selectionMode`). An item may carry one ⋯ `actions` menu; selectable items carry none.
- The list is one Tab stop: ↑ ↓, Home and End move between items; → moves into the ⋯ menu and ← back (swapped in right-to-left inside DirectionProvider). Enter opens; Space picks (Enter too in single mode).
- A row that opens something ends in an arrow, unless it has a ⋯ menu there.
- Several picks show a checkbox look and the whole row toggles; a single pick shows a fill and a check.
- Pass about 20 items, then `onShowMore`; set `showingMore` while it loads. Focus moves to the first new item once it loads, unless it has moved on. A removed item fades out and focus moves to the next item, else the previous, else the empty state. A row that loses its link or ⋯ menu while it has focus keeps the focus.
- Loading shows skeleton rows; with no items it shows `empty` (an EmptyState).
- It lays out by its own width (an `@container`), so give it a width: inside a shrink-to-fit parent (a centred grid cell) it would collapse.
- A List of videos or images: rows are links (every item needs an address, one that opens in a Dialog too) with a MediaThumbnail, 16/9 or 1/1 and never 9/16, as `leading`; set `loadingThumbnail` to that shape. The thumbnail keeps its own mark and size.
- In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
- In forced colors (Windows contrast themes) icons, the leading one included, take the text colour of their row.
- Accessibility: A list with selectable rows, links or actions is one Tab stop; ↑ ↓, Home and End move between rows; a static list has no Tab stop. A selectable list is a `listbox` named by `aria-label` or `aria-labelledby`, of `option`s with `aria-selected` (`aria-multiselectable` for several), and Space picks. The ⋯ menu button is named by `actionsLabel`; ← → move into and out of it. Show more is `loading` while it fetches and, when it brings items, focus moves to the first new one so it survives the button leaving (to the last item when the last page is empty), unless focus has left the list or sits on a row. Loading is `status` text.

### MediaThumbnail

The still picture of a video or an image, with its length, that opens it or says why it cannot.

`dist/components/media-thumbnail/media-thumbnail.d.ts`

- Use it for the picture of a video or image: in a grid with a title, or as the `leading` of a ListItem. It is not a player (that is VideoPlayer), a media card or a grid: List and plain layout do those, and Lightbox is what a grid of pictures opens into.
- The play mark and the short text share one solid plate at the bottom start. Under 120px wide, or where the text does not fit on one line, only the mark shows, so also say the length in the meta text. Text is never cut.
- The product gives the length as finished text ("8 min 46 s").
- Use one shape for a whole group: 16/9 for wide media, 1/1 when tall and wide mix, 9/16 only in a grid of tall media, and a List is 16/9 or 1/1. The picture is cropped from the centre.
- Alone in a wide space it keeps its shape and stops at about 430px high. Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 240px wide.
- While the picture loads the box already works; it pulses after 300ms. A failed and a missing picture look the same and the media still opens; there is no Retry for a picture. A new `src` is tried again; for the same address, give a new `key`.
- Media that is being made, failed to be made or removed is not a target: an icon, and words from 120px (below that, say them in the meta text). A removed one never shows the old picture.
- Failed to be made: give the reason in the meta text and put a Retry Button beside it (in a List, in the row's ⋯ menu), only when it can be retried. After Retry, call `focus()` on the thumbnail's `ref`.
- Picture and title are one target. Meta text and other actions go outside; a Card around it is only a frame, with the thumbnail within its padding.
- Hover and press show a 2px primary edge and plate, with no zoom or movement.
- A long title takes two lines, then is cut.
- The status words are English; replace them with `labels`.
- A change of status is silent; use a Toast when the person should hear of it.
- Loading items are Skeletons of the same shape with one "Loading" status; a failed request is a status text with Retry; none is an EmptyState.
- In forced colors (Windows contrast themes) the box keeps its border and the plate gets an edge.
- Accessibility: The target is one link or button named by `label`: its purpose, the title word for word and the spoken length ("Play video: Setting up the reader, 8 minutes 46 seconds"). The picture is silent; a lone picture with no title is described in `label`. Media that cannot be opened is no Tab stop; its box is a group named by the title and the status words, and keeps focus when the status changes under it.

### VideoPlayer

One video to watch, stop, replay and jump through by named moments, with captions, speed and full screen.

`dist/components/video-player/video-player.d.ts`

- For one video in a page or a Dialog (`size="xl"`). Not for live streams, playlists, advertisements, protected content, uploading or editing. A still picture that opens a video is a MediaThumbnail.
- The product gives the title, the sources, the poster, the markers (name, start, maybe end) and the captions with their language names. Captions, a transcript and a described version (WCAG 1.2.2, 1.2.3, 1.2.5) are the product's to make.
- The controls are the library's own and sit under the picture, always there. In full screen they are over it and go after 3 seconds while playing, until a key, a move or a tap; they stay while the menu or the moments are open.
- Every button stays at 320px, 10 seconds back and forward too; below 480px the times move to the ends of the seek bar and there is no volume bar.
- Seek bar: marks over the rail are not buttons; the list carries the names, and the bubble names the mark under the pointer. A press lands where it is pressed; dragging moves the video on release, and Escape gives the drag up.
- The moments are a list of the player's own buttons, beside the video from 900px (688px on a Lightbox's stage) and else below it, 5 and a half rows high. The playing row is the marker that started last and is not over. A marker plays from its start, also while paused or ended.
- The list scrolls along until the person scrolls it; "Follow the video" turns that on again. Nothing is read aloud as markers pass; only "Loading" and errors are.
- The video is shown whole, never cropped, at most 75% of the window high; `--video-max-height` on an ancestor gives another limit, such as 75% of a viewer's stage.
- Streams that the browser cannot play need the product's library, attached through `videoRef`.
- Two errors: "The connection was lost" when it fails after the video was ready, else "This video cannot be played", both with Try again. Add `errorReason`, set `canRetry={false}` where trying cannot help, or `status="removed"`.
- It never starts on page load. `autoPlay` only right after the press that opened it; when the browser refuses, the video waits for Play.
- Keys work while focus is in the player and its menu is closed: k (and Space on the seek bar) play or pause, m sound, c captions, f full screen, j and l 10 seconds, Ctrl (Option on a Mac) with ← → previous and next marker, ← → on the seek bar 5 seconds (1 under a minute), with Shift ten times that.
- Speed (0.5 to 2 times) and caption language are radio items in one menu and act at once.
- Captions are drawn by the browser in its own look. The CC button turns on the language chosen last, else the page's, else the first.
- Before Play only the length is fetched.
- A press on the picture plays or pauses and moves focus to the player; in full screen a tap only shows or hides the controls.
- On an iPhone the full screen button opens the browser's own player, without marks and list.
- Right-to-left: the seek bar, the times and the back, play and forward buttons stay left to right; the rest mirrors.
- In full screen a Moments button opens the list as a panel beside the picture.
- Left out on purpose: seek pictures, the downloaded part, frame steps, remembering or sharing a place, one player pausing another.
- In forced colors (Windows contrast themes) the playing row has a Highlight bar at its start, and the plates get an edge.
- Accessibility: a `group` named by `title`; every control is a button with a name and a tooltip; the seek bar is a `slider` whose value is spoken as a time; the moments are a list of buttons, one Tab stop, where ↑ ↓ Home End move and the playing one has `aria-current`; "Loading" and errors are `role="status"`; full screen keeps the hidden controls in the accessibility tree.

### Meter

A share of a known whole, as a number and a bar, with good or bad news in words.

`dist/components/meter/meter.d.ts`

- A measurement that stays and may go down. Work that is running and ends is a Progress.
- The value is the percentage of `max`, on a scale from 0; `detail` is the amount behind it ("33 of 64"). A figure with no known maximum, or one that must be large, is a DescriptionItem; there is one size.
- Good or bad news is `verdict`: an icon and words. The fill keeps the brand colour, and the component holds no thresholds.
- Unknown (`value={null}`) or nothing to measure against (`max={0}`): a dash, a dashed line and the `reason` ("Not enough data", "No slots today"). Never pass 0 for unknown.
- A value that is not reliable: pass it with a `reason` ("Only 2 orders"). The number stays, muted, with no bar and no verdict.
- Stack any number of meters under one Card title or heading, all on 0 to 100%. Use a BarChart only to ask which is largest.
- Below 200px the value moves under the label; only a word wider than the column breaks. Set `lang` so it breaks with a hyphen.
- Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 112px wide.
- The text says "<1%", ">99%" or ">100%" where rounding would say none or all; a fill, or a gap, that exists is at least 6px wide. Past `max` the bar stops at full and the text does not.
- The rail is faint, as in Progress and Slider; the text carries the value.
- One meter may leave `label` out where a title or column heading names it: point `aria-labelledby` at it. In a stack every meter has a label.
- While loading set `loading`, with one `role="status"` text per Card. One request fills a stack: on failure show one message with one Retry; where only some failed, those are unknown with the reason "Could not load".
- The fixed word is English; replace it with `labels`, and format the percentage with `locale`.
- In forced colors (Windows contrast themes) the rail is outlined with a `CanvasText` fill, unknown is a dashed line and a verdict keeps its icon and words.
- Accessibility: With a bar the whole piece is one `role="meter"` named by its label (or `aria-labelledby`), whose spoken value is the percentage, amount and verdict; `aria-valuenow` is held between 0 and `max`, so put no link or button inside. Without a bar, and while loading, it is plain text and the dash is hidden. No focus, and changes are not announced.

### TreeView

Things that nest, to open, act on or pick: one Tab stop, arrow keys, children loaded on demand, and checks that cascade.

`dist/components/tree-view/tree-view.d.ts`

- Use it for a hierarchy of any depth. One level of sections is an Accordion; one level of items is a List.
- Pass the whole shape in `items`; an item with `hasChildren` and no `children` loads them on demand: opening it calls `onLoadChildren`, a loading row shows until the children arrive, and `error` shows a row with Retry.
- The tree is one Tab stop: ↑ ↓, Home and End move between visible items, skipping disabled ones; → opens a parent or moves to its first child; ← closes a parent or moves to the parent. Enter runs `onAction` (and selects in single mode); Space picks. In right-to-left (inside DirectionProvider) → and ← swap and the chevron mirrors.
- `selectionMode="multiple"` checks a parent with all its children; a parent shows checked, partly checked or unchecked from its children. A disabled item keeps its state.
- Opening turns the chevron and fades the children in; closing is instant.
- Each level indents 16px, 12px below 480px of the tree's own width (an `@container`, so give it a width). Long labels truncate and show the full label in a Tooltip.
- All words come in `labels` (loading, error, retry, expand, collapse). No drag and drop.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the row, so nothing clips or covers it.
- In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
- In forced colors (Windows contrast themes) icons take the text colour of their row, a product's own icon colour included.
- Accessibility: `role="tree"` of `treeitem`s with `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` on parents, `aria-selected` (single) or `aria-checked` with `mixed` (multiple), and `aria-disabled`; name the tree with `aria-label` or `aria-labelledby` (required); one Tab stop, keys as above; the chevron, check box and icon are hidden from assistive tech; a loading row is a disabled treeitem, also announced by a polite `role="status"` beside the tree, and an error row is focusable with Retry on Enter; a truncated label also shows in a Tooltip on focus, which is not linked as a description, so the label is read once.

### Card

Groups one object and its actions on a raised surface.

`dist/components/card/card.d.ts`

- One card groups one object.
- A card that contains buttons is not clickable as a whole.
- Accessibility: a plain container with no role or landmark of its own; CardTitle is a heading (`h3` by default, `headingLevel` 2 to 4) that names the card in the page outline; the card is not focusable or clickable as a whole, so each action inside is its own Tab stop.

### Tag

Short, user-defined labels on a record that people may remove or pick; one Tab stop with arrow keys.

`dist/components/tag/tag.d.ts`

- Use tags for free labels; a status is a Badge, whose colour carries meaning. Tags are neutral and take no colours.
- `onRemove` makes tags removable; `selectionMode` lets people pick among many short labels (up to about 20). 2-7 fixed options in a toolbar are a ToggleGroup; filtering a list page by fields is a FilterBar.
- The group is one Tab stop: the arrow keys (← → swapped in right-to-left inside DirectionProvider), Home and End move between tags, Delete or Backspace removes the focused tag, and focus moves to the next tag, else the previous, else the empty text.
- Each removable tag has a × button named "Remove <label>", outside the Tab order with a 24px hit area, for touch, screen readers, switch and voice control. With `selectionMode` too, the × is for pointers only: give those people another way to remove.
- A removed tag fades out before `onRemove` runs; a tag added later fades in.
- Tags wrap; `maxRows` collapses them with "Show all (n)". Labels over 200px truncate and show the full text in a Tooltip.
- All words come in `labels` (remove, showAll, showLess, empty, loading).
- In forced colors (Windows contrast themes) a disabled tag is grey at full strength.
- Accessibility: Read-only tags are a `list` of `listitem`s with no focus; with `selectionMode` the group is a horizontal `listbox` (`aria-multiselectable` for several) of `option`s named by their text, with `aria-selected`; with only `onRemove` it stays a `list` of focusable `listitem`s; removable tags carry `aria-keyshortcuts="Delete"` and `aria-disabled` when disabled; when focusable it is one Tab stop, where ← → (swapped in right-to-left) Home End move, Space or Enter selects (with `selectionMode`), and Delete or Backspace removes and moves focus to the next tag, else the previous, else the empty text; with only `onRemove` the × is a `button` named by `labels.remove` with `tabindex="-1"`, and with `selectionMode` it is hidden from assistive tech, as an option may not contain a button; tags beyond `maxRows` are `aria-hidden`; loading is a `role="status"` text; the Tooltip of a truncated label is not linked as a description, so the label is read once.

### Badge

A compact status label with a semantic colour and a dot.

`dist/components/badge/badge.d.ts`

- Badge color follows status meaning: the same status has the same color in every product.
- In forced colors (Windows contrast themes) a badge has an edge and no tone colour, so its words alone tell the status.
- Accessibility: Static text with no role of its own, so the status is read from its words, never from colour alone; the dot is hidden from assistive tech.

### Avatar

A person as initials or an image, in sizes, tones and stacked groups.

`dist/components/avatar/avatar.d.ts`

- Avatars show 2 initials.
- A group shows at most 3, then a count.
- Accessibility: Static, no role of its own; a fallback name longer than its initials shows hidden initials and reads the full name to screen readers; an AvatarImage names the avatar through its own `alt`. In an AvatarGroup the "+N" badge is hidden text and reads "N more" (from `labels`).
- **AvatarGroup**: Words come in `labels` (more: the name of the "+N" overflow badge).

### Alert

An inline message in info, success, warning or danger tone.

`dist/components/alert/alert.d.ts`

- Inline and persistent, about the page or section it sits in. It never closes by itself.
- `onDismiss` adds a × for an alert people may hide (a tip, a notice they have read); never for one about a problem that still blocks work. After it, move focus to the next heading or control.
- Danger is for problems that block work, for example unsaved changes.
- Accessibility: A plain block with no role, read in page order; `live` makes it `role="alert"` (danger, warning) or `role="status"` (info, success), announced when it appears after load (`role="status"` reliably only when mounted empty and filled later, otherwise use Toast); the dismiss × is a button named by `dismissLabel` ("Dismiss"), a Tab stop that Enter or Space activates, and focus is not moved afterwards, so the page moves it; the icon is hidden from assistive tech.

### EmptyState

Explains an empty list and offers the next step.

`dist/components/empty-state/empty-state.d.ts`

- Say what is empty and why, then offer the one action that fills it.
- First use: a primary action. No results: offer to clear the search or filters, and move focus to the search, because the button goes away. No permission: say who can grant it, with no button.
- One icon, no illustration on data screens.
- Accessibility: Static content with no role or live region: the title is an `h3` by default (`headingLevel` 2 to 4), so match it to the heading above; the icon is hidden from assistive tech; the action is the caller's button or link and the only Tab stop.

### Accordion

Collapsible sections for secondary detail.

`dist/components/accordion/accordion.d.ts`

- For long, secondary content the user opens when needed.
- Information people must not miss (a safety warning, a contract term) starts open and is never hidden behind a closed section: use `type="multiple"` and list it in `defaultValue`.
- Several sections can be open at once: use `type="multiple"`.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the title, so nothing clips or covers it.
- In forced colors (Windows contrast themes) a disabled title is grey at full strength.
- In forced colors (Windows contrast themes) the chevron takes the text colour of its title.
- Accessibility: each title is a button inside a heading, with `aria-expanded` and `aria-controls`, and its open panel is a region named by the title; Tab reaches each title, Enter and Space open or close it, and the arrow keys, Home and End move focus between titles, skipping disabled ones; focus stays on the title; the chevron is hidden from assistive tech.

### Separator

A thin horizontal or vertical divider between related content.

`dist/components/separator/separator.d.ts`

- Use a separator only when spacing alone cannot split the groups.
- Decorative by default. Pass `decorative={false}` when it divides regions a screen reader should know about.
- In forced colors (Windows contrast themes) the line is drawn in the text colour.
- Accessibility: Decorative by default (`role="none"`, hidden from assistive tech); with `decorative={false}` it is `role="separator"`, with `aria-orientation` when vertical; no keys and no focus.

### ScrollArea

A bounded region that scrolls and stays keyboard reachable.

`dist/components/scroll-area/scroll-area.d.ts`

- A ScrollArea bounds a list inside a panel. The main page content never gets a second scrollbar.
- A scrollable region is focusable, so it scrolls with the keyboard; give it an accessible name.
- Set the height on the root (for example `className="max-h-42"`).
- In forced colors (Windows contrast themes) the scrollbar thumb stays visible.
- Accessibility: The viewport is a focusable `region` (a Tab stop, so the keyboard can scroll it) named by the required `aria-label` or `aria-labelledby`.

### Skeleton

A placeholder with the shape of content that is still loading.

`dist/components/skeleton/skeleton.d.ts`

- Skeleton when the layout is known (lists, cards). Spinner for actions or unknown layout.
- Show after about 300ms, so fast loads do not flash.
- The animation stops under reduced motion.
- In forced colors (Windows contrast themes) a skeleton is an outlined box; with reduced motion the outline is its only mark.
- Accessibility: Decorative: `aria-hidden`, no role, no focus and no announcement, so the loading region around it carries `aria-busy` or a `role="status"` text; the pulse stops under reduced motion.

### AuthLayout

The sign-in frame: a brand panel beside the form column, with a header for the screen title.

`dist/components/auth-layout/auth-layout.d.ts`

- The frame for sign-in, register and password screens: a brand panel on the left, the form column on the right.
- `logo` is an icon, shown in a tile; `brand` is the product name and names the panel for assistive technology. `headline` and `description` say what the product is for; `stat` is one key figure with its label; `footer` is one small line such as hosting or compliance.
- Put an AuthHeader first in the form column, then the form.
- In forced colors (Windows contrast themes) the brand panel has an edge.
- Accessibility: the brand panel is an `aside` named by the brand text and is removed from assistive tech below 760px along with its content; the logo tile and the dot pattern are hidden; the form column is the `main` landmark (to show AuthLayout inside a page that has its own `main`, wrap it in EmbeddedScreen); AuthHeader's title is the page `h1`, so the screen has one heading to name it.
- **AuthHeader**: The title of an auth screen, with one muted sentence below it.
- **AuthHeader**: The title is the page `<h1>` by default; use `headingLevel` only when the page already has one.

### AppShell

The application frame: side navigation, app bar and a responsive drawer.

`dist/components/app-shell/app-shell.d.ts`

- Sidebar 220px for the main sections, one level only. Second-level navigation is Tabs inside the page.
- A product with 3 to 6 main sections of one or two words may do without the sidebar: pass `sidebar={false}`, put a TopNav and the brand in AppBar, and keep `nav` as the SideNav of the drawer, the same destinations with icons. With more than 6, keep the sidebar.
- Without a sidebar, the whole row or the menu button and drawer, never a More menu: `topNavFrom` is 1024 (the default), 768 for up to 3 short labels (or 1 or 2 destinations), or 1280 for long labels or search beside 6. Check it once in the longest language, with its counts.
- One set of main destinations is on screen at a time, whichever piece shows it, and it is always named "Main".
- No destinations, or a list that failed to load: pass `nav={null}` and leave out AppBar `nav`, so there is no menu button, no empty sidebar and no empty `nav`; when it failed, an Alert with Retry inside the page. While the list loads, `<TopNav loading />` in the bar and Skeleton rows with a "Loading" status in `nav`.
- While a page opens, the old destination stays marked and the page stays; after 150ms show a progress line with a "Loading page" status and set `aria-busy` on the content. When the page arrives, mark it and move focus to its heading; when it fails, a StatePage in the shell with the destination asked for marked. A page outside the destinations marks none.
- When the drawer is open and the shell becomes wide enough for the sidebar or the row, it closes. Focus that would be lost goes to the current destination in the piece that now shows, else the first one; without a sidebar, when only the menu button shows, to it.
- App bar 56px with global search and the user menu: the `search` slot holds a CommandPaletteTrigger that opens the CommandPalette (also on ⌘K / Ctrl+K).
- The shell fills the screen (`h-dvh`) and never grows with its content: the sidebar and the page scroll on their own, and the app bar stays put. Inside a frame or preview, pass `h-full` (or another fixed height) in `className`.
- The page scrolls inside `main`, not the window, so scroll restoration and `scrollTo` target the `[data-slot=app-shell-main]` element. A FormLayout page scrolls its own `[data-slot=form-layout-body]` instead.
- Page padding 24px, 16px below 640px. Below 640px (below `topNavFrom` without a sidebar) the navigation is a drawer behind the menu button.
- Tables use the full width; forms and reading content cap at about 720px.
- Error pages keep the AppShell around them, so navigation still works.
- For phones, `bottomNav` takes a BottomNav, with or without a sidebar: a row under `main` that replaces the menu button while the shell is narrower than 640px and at least 400px high. Lower than that (zoom, a phone held sideways) the menu button and drawer are back, on every page. Optional; without it the menu button stays on phones.
- With `bottomNav` the shell needs a height of its own (the default `h-dvh`, or a fixed one), because it also queries its height.
- With `viewport-fit=cover` the shell pads the top and side safe areas and the BottomNav the bottom one.
- Words come in `labels` (skipToContent, navigation: the drawer's title, close: its X).
- Accessibility: The first Tab stop is a link, hidden until it has focus and named by `labels.skipToContent`, that moves focus past the navigation to the page (left out inside EmbeddedScreen), so a product adds none of its own. The sidebar is an `aside` around a SideNav (`nav` named by `labels.main`), the app bar is the `header` (banner) and the page is `main` (to show AppShell inside a page that has its own `main`, wrap it in EmbeddedScreen); the current SideNavItem has `aria-current="page"`; below 640px the menu button (named by `labels.openNavigation`, `aria-expanded`) opens the sidebar as a modal drawer named by `labels.navigation` that traps focus, closes with Escape, its close button or a chosen link, and returns focus to the menu button (when the shell changes size instead, focus that would be lost goes to the current item of the BottomNav (or its More), sidebar or TopNav, else the first, or to the menu button when only that shows); without a sidebar the menu button shows below `topNavFrom`; the menu icon is hidden from assistive tech.
- **SideNav**: Words come in `labels` (main).
- **SideNavItem**: One item per main section, with an icon. The item of the current section is `active`.
- **SideNavItem**: Pass `asChild` with the router's link so navigation stays client-side.
- **SideNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **SideNavItem**: In forced colors (Windows contrast themes) the current item shows a Highlight bar at its start.
- **SideNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **AppBar**: 56px high. Slots: menu button (automatic), brand, TopNav (`nav`), search, right actions.
- **AppBar**: The menu button opens the AppShell drawer and only appears below 640px; without a sidebar, below the shell's `topNavFrom`. While the shell's BottomNav shows, it is gone.
- **AppBar**: `brand` is a link about 140px wide that opens the first destination, or a home page of its own on which nothing is marked. Below 640px show only its mark (about 28px) and keep its name for assistive tech.
- **AppBar**: Beside a TopNav, search is an icon button that opens the CommandPalette, not a field. Controls after the destinations are those that hold everywhere: a scope switch, a language switch, the bell and the user.
- **AppBar**: At 320px the scope, the bell and the user menu stay, the scope truncates, and "Language" moves into the user menu, where it opens a Dialog with a RadioGroup.
- **AppBar**: Words come in `labels` (openNavigation).

### Page

Page padding and a header with breadcrumb, meta, secondary and primary actions.

`dist/components/page/page.d.ts`

- Padding 24px, 16px below 640px; 24px between the header and the content, on every page. In an app without AppShell, where a wrapper already pads the page, set `flush` so the content lines up with the rest; ListLayout, DetailLayout, SettingsLayout and DashboardLayout take it too.
- Accessibility: A plain `div` with no role; the `main` landmark comes from AppShell.
- **PageHeader**: Title is the list name or the object name. The description or meta line sits under it.
- **PageHeader**: One primary action, on the right. Secondary actions sit to its left and fold into ⋯ below 640px.
- **PageHeader**: Below 480px the actions take a full row and the primary action stretches to the right edge, so the edges line up.
- **PageHeader**: Breadcrumb only on pages below the top level.
- **PageHeader**: One h1 per page: use `headingLevel={2}` when the header sits inside a region that already has the page h1.
- **PageHeader**: 24px from the header to the content, on every page.
- **PageHeader**: Words come in `labels` (moreActions).
- **PageHeader**: Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, with `tabIndex={-1}` so the page can focus it after a route change; the `breadcrumb` comes before it in reading order; secondary actions are outline buttons, and below 640px a button named by `labels.moreActions` (icon hidden) opens a menu of them with the menu's arrow keys, Escape and focus return; the primary action is the caller's.

### Page layouts

Ready frames for a dashboard, a list page, a form page, a detail page and a settings page, plus main and side columns.

`dist/components/page-layout/page-layout.d.ts`

- **ListLayout**: Put a FilterBar alone in `toolbar` when the list has filters; a search with no filters is a SearchField that grows up to 320px. Below 480px the FilterBar folds its filters into "Filters (n)".
- **ListLayout**: Children are the Table. When a search or filter matches nothing, keep the Table and put a TableEmpty in its body; an EmptyState replaces the Table only when there is nothing yet (first use).
- **ListLayout**: Show `summary` and `pagination` only when there are rows; leave them out for an empty result.
- **ListLayout**: Accessibility: The layouts are plain structure with no landmark or role of their own (AppShell supplies `main`); the page title comes from the header's heading. FormLayout renders a native `form`, which is a landmark only when named with `aria-label`; its action bar is a group named "Form actions".
- **FormLayout**: Children are FormSections; the frame stacks them 24px apart in a column up to 768px wide.
- **FormLayout**: `actions` holds Cancel (`type="button"`) and one submit button; validation runs in JS, so the form sets `noValidate`.
- **FormLayout**: The frame fills its parent's height: the sections scroll above the ActionBar, which stays outside the scrolling area, so it never moves while the page scrolls or bounces. Make it the only child of a parent with a height, such as AppShell's main; put banners inside it, above the sections.
- **FormLayout**: A flow of several steps passes its Stepper in `stepper`, never among the children, so it always sits between the header and the step.
- **FormLayout**: In a flow, `leading` holds Cancel on every step (far left), and `actions` holds Back from step 2 and Next or the final Create (right). Cancel with nothing typed leaves the flow; with anything typed it asks "Discard …?" in an AlertDialog first, and so does in-app navigation (a router blocker such as react-router `useBlocker`). Closing the tab with anything typed gets the browser's own prompt (`beforeunload`).
- **FormLayout**: After the final step, go to the record the flow created, with a success toast, and move focus to its heading. The current step lives in state, not the URL, while the values live in memory.
- **DetailLayout**: Children are Tabs, with one Card, one Table or PageColumns per tab body; a record with one part skips the Tabs.
- **DetailLayout**: Safety-critical information goes in `alerts`, above the tabs, never inside one. At most two Alerts; they stack 16px apart.
- **DetailLayout**: Keep the record identifiers that lists show in the header meta, and always give a breadcrumb back to the list.
- **DetailLayout**: While loading, show Skeletons in the shape of the header and two cards, with a `role="status"` text for screen readers; not found, forbidden and errors render a StatePage instead of the frame.
- **PageColumns**: Use it for a detail tab with a summary, or the Card widgets of a dashboard: the main content in children, short facts in `aside`.
- **PageColumns**: A Table needs 560px, more than the main column has below about 1060px: put a Table in the full row, never in a column.
- **PageColumns**: Below 768px the columns stack with the main column first.
- **PageColumns**: Each column stacks its Cards 16px apart.
- **SettingsLayout**: Each change applies at once and is confirmed with a toast; there is no form and no Save button. A failed save puts the control back and shows `toast.error` with the reason.
- **SettingsLayout**: Up to four groups: one FormSection each, on one page. From five groups: Tabs as children, each TabsContent holding FormSections with no extra heading, and the selected tab kept in the URL.
- **SettingsLayout**: Each row is a SettingRow with one control in FieldControl; a control the person may not change is disabled, and its description says why.
- **SettingsLayout**: Keep destructive or irreversible actions off the settings page.
- **DashboardLayout**: `stats` is one Card with `<DescriptionList layout="stacked">` of 2 to 6 figures; each figure may carry a `change` with its `tone` and one `action` link to its list.
- **DashboardLayout**: Children are the widgets, each a Card with a title: a Table widget takes the full row; Card widgets without a Table sit side by side in PageColumns.
- **DashboardLayout**: A widget that fails shows its message and a Retry button inside its own Card; the rest of the page stays. Only when everything fails does a StatePage replace the frame.
- **DashboardLayout**: A widget with nothing to show holds an EmptyState with one way forward, never a blank Card.
- **DashboardLayout**: A figure's shape over time is a Sparkline in its DescriptionItem `chart`; a trend widget is a LineChart, a comparison a BarChart, each in its own Card.

### SplitLayout

A review queue beside the open record: a list pane and a detail pane that scroll on their own, one pane on narrow screens.

`dist/components/split-layout/split-layout.d.ts`

- Use it when people work through many records one after another and act on each (a review queue, an inbox). To find one record, use ListLayout and a detail page.
- The page h1 sits outside both panes (visually hidden with `sr-only` when the list title repeats it), so it stays when one pane shows; the list title is an h2 and the record title an h2.
- `list` holds a SplitList of SplitListItems, links that put the record in the URL; `listHeader` holds the title with the count and a search. The list pane is 320px wide; the detail takes the rest.
- `children` is the open record, or an EmptyState ("Choose an item to review it") when none is open; never open the first row by itself. With an empty queue, render no children: the list then takes the full width with its own EmptyState.
- The page moves focus, not the component: after choosing a row, focus the record heading; after Back (below 768px), focus the open row, which stays marked. The list is one Tab stop; the arrow keys, Home and End move between rows.
- With a filter on, the next record comes from the rows shown; when the open record is outside the filter, say so above it; when no row matches, show an EmptyState with Clear filter, which moves focus to the search.
- Below 768px one pane shows: the list, or the record when `detailOpen`. Pass the "Back to …" link in `back`, for example `<Link href="#inbox">Back to inbox</Link>`; the frame shows it only then.
- An action that removes the record from the list opens the next one, moves focus to its heading and shows a toast; after the last one, the list shows its EmptyState.
- The record pane reads and acts; editing opens a Dialog or the form page, so moving to another row never loses input.
- In forced colors (Windows contrast themes) the open SplitListItem shows a Highlight bar at its start.
- Accessibility: The list pane is a `section` (region) named by `listLabel`; SplitList is a `ul` of links, one Tab stop (the open row, else the first), where ↑ ↓ Home End move between rows and the open row has `aria-current="page"`; below 768px the pane that is not shown is `display: none`, so it leaves the tab order and the accessibility tree; the component does not move focus to the record heading or back to the row, the page does.
- **SplitListItem**: One title, one meta line and at most one Badge; the title truncates, never wraps the row taller.
- **SplitListItem**: Mark the open record with `current`; keep the row a link so every record has a URL.

### FormSection

Groups related fields with a title, and pins save actions in an ActionBar.

`dist/components/form-section/form-section.d.ts`

- Each section has a title and a short description on the left, fields on the right.
- Fields cap at 560px, two per row, one per row below 480px.
- Accessibility: a `group` named by its title heading (`h2` by default, `headingLevel` 2 to 4), with the description as plain text after it; it has no keys of its own.
- **ActionBar**: Save state on the left, Cancel and the primary action on the right; a multi-step flow puts Cancel in `leading`, before the save state. In FormLayout it sits under the scrolling sections; on its own it sticks to the bottom of the scrolling area.
- **ActionBar**: The primary button stays enabled. Clicking it shows the errors, as on the form validation page.
- **ActionBar**: Leaving with unsaved changes asks first, using the "Save changes?" AlertDialog.
- **ActionBar**: Words come in `labels` (formActions).
- **ActionBar**: Accessibility: a `group` named "Form actions" (`labels.formActions`); the save state is a `role="status"` live region, so "Unsaved changes" is announced as it changes; the actions are ordinary Tab stops.

### StatePage

A full-page message for not found, no access and unexpected errors.

`dist/components/state-page/state-page.d.ts`

- Say what happened, whether data is safe, and one way forward.
- Server errors show a reference code, so support can find the request.
- Error pages keep the AppShell around them, so navigation still works.
- One h1 per page: use `headingLevel={2}` when the state sits inside a region that already has the page h1.
- Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, followed by the code, description and actions in reading order; the icon is hidden from assistive tech; no live region; the heading has `tabIndex={-1}` and takes no focus by itself, so the page can focus it to announce a client-side route change.
