# Stepper

Where a person is in a flow of several screens: the full step list, or "Step n of N" in narrow columns.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/stepper/stepper.d.ts`.

Exports: `Stepper`.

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
