# Label

The always-visible caption above a control, with a required marker.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/label/label.d.ts`.

Exports: `Label`.

- The label is always visible above the control. A placeholder is an example, never the label.
- Required fields carry a red *.
- Accessibility: a native `<label>` bound to its control, so it names the control and a click on it focuses the control; the required asterisk is hidden from assistive tech, so the control itself must carry `required` or `aria-required`.
