# AlertDialog

A modal that needs an answer: destructive or irreversible decisions.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/alert-dialog/alert-dialog.d.ts`.

Exports: `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFacts`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogTrigger`.

- Needs an answer: the scrim does nothing, Esc cancels. X, Esc and the scrim never send a request.
- The X is off by default; its name comes in `labels` (close). Turn it on (`showClose`) when both buttons act (Discard / Save): the X is then the only way out that sends nothing. Leave it off when the secondary button only closes ("Keep subscription" already closes). When both buttons act, make both AlertDialogAction (Discard as `variant="outline"`) and mark the safe one with `autoFocus`.
- Primary action on the right. Below 480px the buttons stack full width with the primary on top.
- Default focus is Cancel (Radix default), or the AlertDialogAction marked `autoFocus`. Never on a destructive button: an accidental Enter must never destroy data. In a save dialog the focus belongs on Save, not Discard.
- Bold only the facts that decide the click, with AlertDialogFacts inside AlertDialogDescription: who, when, and what can't be undone.
- One button only acknowledges. If the user need not stop, use a toast instead.
- When the action sends a request, keep the dialog open until it ends: control `open`, call `event.preventDefault()` in the action's `onClick` (it closes the dialog otherwise), set `loading` on it and `disabled` on Cancel, and ignore `onOpenChange` while it runs. Close on success; on failure stay open and show the error.
- Accessibility: role `alertdialog` named by AlertDialogTitle and described by AlertDialogDescription; focus is trapped inside, lands on Cancel (or the `autoFocus` action) on open and returns on close to what had it when the dialog opened, the trigger or any other control (when that is gone by then, such as a menu item or a removed row, send it on with `onCloseAutoFocus` and `preventDefault()`); Esc cancels and the scrim does nothing; the optional X is named from `labels`.
