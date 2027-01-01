# FormSection

Groups related fields with a title, and pins save actions in an ActionBar.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/form-section/form-section.d.ts`.

Exports: `ActionBar`, `FormSection`.

- Each section has a title and a short description on the left, fields on the right.
- Fields cap at 560px, two per row, one per row below 480px.
- Accessibility: a `group` named by its title heading (`h2` by default, `headingLevel` 2 to 4), with the description as plain text after it; it has no keys of its own.
- **ActionBar**: Save state on the left, Cancel and the primary action on the right; a multi-step flow puts Cancel in `leading`, before the save state. In FormLayout it sits under the scrolling sections; on its own it sticks to the bottom of the scrolling area.
- **ActionBar**: The primary button stays enabled. Clicking it shows the errors, as on the form validation page.
- **ActionBar**: Leaving with unsaved changes asks first, using the "Save changes?" AlertDialog.
- **ActionBar**: Words come in `labels` (formActions).
- **ActionBar**: Accessibility: a `group` named "Form actions" (`labels.formActions`); the save state is a `role="status"` live region, so "Unsaved changes" is announced as it changes; the actions are ordinary Tab stops.
