# Sheet

A side panel for a record or a filter set, without leaving the page.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/sheet/sheet.d.ts`.

Exports: `Sheet`, `SheetBody`, `SheetClose`, `SheetContent`, `SheetDescription`, `SheetFooter`, `SheetHeader`, `SheetTitle`, `SheetTrigger`.

- For the details or edit form of one item from a list. The list stays visible on wide screens.
- Opens from the right, 400px wide (640px for long forms), full width below 480px.
- `size="xl"` is for two things side by side (a preview and its details), not for a long form: 960px from 760px of window width, never wider than the window less 48px, the whole window below 760px. Its content keeps clear of the safe areas (a notch) at every width.
- In a window lower than 480px (400% zoom, a phone on its side) the header and footer scroll with the body, in every size.
- Always has an X (in SheetHeader), named from SheetHeader's `labels` (close). Primary action on the right in the footer.
- Closing with unsaved changes asks first, using the "Save changes?" AlertDialog, which the product opens; an `xl` sheet most of all. When the work cannot be saved as it is (a flow not yet sent), it asks "Discard changes?" with Keep editing and Discard.
- A sheet or dialog opened without its own Trigger returns focus by itself. When the control that opened it is gone by then (a menu item, a removed row), send focus on with `onCloseAutoFocus` and `preventDefault()` on its content.
- One level only. A sheet never opens another sheet.
- Accessibility: A modal `dialog` named by SheetTitle; focus is trapped inside and returns on close to what had it when the sheet opened, the trigger or any other control; Esc, a scrim click and the X (named from `labels`) close it.
