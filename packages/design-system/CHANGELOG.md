# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version (0.4 to 0.5) may break existing
code and a patch (0.4.0 to 0.4.1) does not. Every entry under "Breaking" says what to change.

A change to `theme.css` can move screens that do not use a component, so it is listed too.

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
