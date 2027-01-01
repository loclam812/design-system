# Field

Wires a label, control, help text and error message together, with the right ARIA.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/field/field.d.ts`.

Exports: `Field`, `FieldControl`, `FieldGroup`, `FieldLabel`, `FieldMessage`.

- One message mode for every form: the slot under the control collapses to zero height when empty and grows open when a help or error message appears.
- Errors replace the help text in the same slot. The slot shows one message: error, else warning, else success, else validating, else help.
- A warning never blocks submit and never marks the field invalid; success only confirms a check the person waited for (an address verified), never every valid field.
- Keep error text to one line, about 50 characters.
- Validate on submit. After that, re-check the fields that show an error on every keystroke, so the error clears as soon as the input is fixed.
- On submit with errors, focus moves to the first invalid field. Long forms (taller than one screen) also get an error summary at the top that links to each field.
- Disabled means it cannot change right now; the help text says why.
- Spacing: 6px label to control, 6px control to message when one shows, 16px between fields.
- Accessibility: FieldLabel is a `<label for>` and FieldControl gives the control `id`, `aria-labelledby`, `aria-describedby` (the message), `aria-invalid` for an error only, `aria-required`, and `aria-busy` while validating or busy; the message slot is a polite live region, so an error, warning or success that appears is announced; the message icons are hidden.
