# OtpInput

A one-time code as separate digit boxes, with paste and keyboard navigation.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/otp-input/otp-input.d.ts`.

Exports: `OtpInput`.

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
