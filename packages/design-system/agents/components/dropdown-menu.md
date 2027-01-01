# DropdownMenu

A menu of actions or view options opened from a button.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/dropdown-menu/dropdown-menu.d.ts`.

Exports: `DropdownMenu`, `DropdownMenuCheckboxItem`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuTrigger`.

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
