# Dialog

A modal window for forms and details. Esc, X and the scrim only close it.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/dialog/dialog.d.ts`.

Exports: `Dialog`, `DialogBody`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogTitle`, `DialogTrigger`.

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
