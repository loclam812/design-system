# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version (0.4 to 0.5) may break existing
code and a patch (0.4.0 to 0.4.1) does not. Every entry under "Breaking" says what to change.

A change to `theme.css` can move screens that do not use a component, so it is listed too.

## 0.5.1

### Changed

- `NumberInput` with `decimals` rounds the value on blur and on Enter (12.345 becomes 12.35) and reports it through
  `onValueChange` before `onValueCommit`. The field showed the rounded number but kept and submitted the unrounded one.
  This also applies to a value the product passed in: focusing and leaving the field rounds it. Set `decimals` to the
  precision you store.
- A removable `Tag` has a × button named "Remove <label>", outside the Tab order, so touch, screen-reader, switch and
  voice-control users can remove it. With `selectionMode` the × stays for pointers only.

### Fixed

- `Button` with `asChild` passes `onClick`, `onPointerDown` and `onKeyDown` to its child. They were dropped, also the ones
  a `SheetClose`, `TooltipTrigger` or `DropdownMenuTrigger` around it adds.
- A `FilterBar` filter without a search (fewer than 8 options) works from the keyboard: opening it focuses the list of
  options, so ↑ ↓ and Enter pick. Tab stays inside that popover and Escape leaves it.
- Closing `CommandPalette` returns focus to where it was; it went to the page body.
- A toast's action, cancel and close buttons look like buttons and carry the focus ring.
- `Pagination` no longer takes focus when the page changes after focus moved to another control.
- `TreeView`, `TagGroup`, `List`, `Timeline` and `CommentThread` keep their arrow keys and focus handling when they are
  given a `ref`, also an undefined one from a wrapper; `TreeView` also when given `onKeyDown` or `onFocus`, and `TagGroup`
  when given `onKeyDown`.
- `TagGroup` calls the latest `onRemove`, so two quick removals no longer bring the first tag back.
- `List`, `Timeline` and `CommentThread` put `aria-labelledby` on the list itself; it went to a wrapper, which left a
  selectable list unnamed.
- Focus no longer falls to the page body when the control that holds it leaves: removing or cancelling a file in
  `FileList`, Show more in `List`, and Show more replies, Retry and Show earlier comments in `CommentThread`.
- `Timeline` no longer moves focus to the first older event when focus has left the timeline while the page loaded.
- `TagGroup` no longer moves focus to its empty text when the last tag leaves after focus moved to another control.
- In a `Sheet` or `Dialog`, removing the last file of a `FileList` moves focus to the drop zone; it stayed on the panel.

### Documentation

- The rules for `DropdownMenu`, `CommandPalette`, `Sheet`, `Dialog` and `AlertDialog` say that a dialog opened without its own
  Trigger sends focus back with `onCloseAutoFocus`, and the rules for `Table` say where focus goes after a row is removed.

## 0.5.0

### Added

- `flush` on Page, ListLayout, DetailLayout, SettingsLayout and DashboardLayout removes their padding, for an app without
  AppShell whose own wrapper already pads the page.

### Changed

- A `ListItem` that opens something (`href` or `asChild`) ends in an arrow, unless it has a ⋯ menu. Remove an arrow you
  passed in `trailing` yourself.
- A `ListItem` description takes up to two lines; it was cut at one.

### Fixed

- On narrow screens the trailing content of a `ListItem` lines up under the title, whatever the size of the leading icon.

## 0.4.0

The first version on npm.

### Breaking

- The package is `baseplate-ui`; it was `design-system`, installed from a file. Replace the name in imports
  (`from 'baseplate-ui'`), CSS (`@import "baseplate-ui/theme.css"`), the lint config (`baseplate-ui/eslint`, rules
  `baseplate-ui/no-raw-element` and so on) and the path to `AGENTS.md`.

### Added

- `ListItem` takes a router's link as its child with `asChild`.
- `EmbeddedScreen`, for showing an AppShell or AuthLayout inside a page that has its own `main`.
- The lint plugin accepts ESLint 9.

### Changed

- A `ListItem` title takes up to two lines; it was cut at one.

### Fixed

- Combobox, MultiSelect and CommandPalette tell screen readers the option that Enter picks while people type.
- List keeps keyboard focus when an item is removed on a slow device.
- TreeView and Tag no longer read a truncated label twice, and Table has an accessible name.
