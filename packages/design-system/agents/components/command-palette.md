# CommandPalette

Jump to a page, open a record or run an action by typing, from anywhere with ⌘K or Ctrl+K.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/command-palette/command-palette.d.ts`.

Exports: `CommandPalette`, `CommandPaletteTrigger`, `CommandGroup`, `CommandItem`, `CommandLoading`, `CommandError`.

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
