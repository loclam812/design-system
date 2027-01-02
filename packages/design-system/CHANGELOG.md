# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version (0.4 to 0.5) may break existing
code and a patch (0.4.0 to 0.4.1) does not. Every entry under "Breaking" says what to change.

A change to `theme.css` can move screens that do not use a component, so it is listed too.

## 0.16.0

### Added

- `LanguageProvider` sets the language of the whole app once: the words of every component, dates, times, numbers and the
  calendars. `german` is the first language, with the formal "Sie". What a component is given itself (`labels`,
  `placeholder`, `locale`) still wins, and without a provider everything stays English.
- `Language` and `LanguageWords` are the types for a language of your own.

### Changed

- `DateRangePicker` and `FilterDateRange` write both ends of a range the same way in every language, in German
  "5. Okt. – 9. Okt. 2026" instead of "5. Okt. – 09.10.2026". English ranges are unchanged.
- The name of a `Toaster`'s region and of its close button can be translated.

## 0.15.0

`CommandPalette`, `Combobox`, `MultiSelect` and the lists of `FilterBar` no longer use `cmdk`, and the package does not
install it any more. They hold the library's own list, with the same keys, the same matching and the same look.

### Breaking

- The DOM has no `cmdk-*` attributes. A style or a test that looks for `[cmdk-item]`, `[cmdk-input]`, `[cmdk-list]`,
  `[cmdk-group]` or `[cmdk-group-heading]` finds them as the roles `option`, `combobox` and `listbox`, and as
  `data-slot` `command-group` and `command-heading`.
- `CommandItem` and `CommandGroup` take the props of a `div` and their own. `asChild`, `forceMount` and the `value` of a
  `CommandGroup`, which came from `cmdk`, are gone: a `remote` group is never filtered.
- A project that imports `cmdk` itself has to install it itself.

### Fixed

- After a search is emptied, a `CommandPalette` and a searched filter show their rows in the given order again. They kept
  the order of the last search.
- The rows of a `remote` group stay in the order the product gives them. A search could move them.
- People can go on typing in a `MultiSelect` after a press on a row: the focus stays in the search. It went to the list, and
  the keys did nothing.
- A disabled command is sorted with the others by how well it matches. It stood first in its group.
- The same search always gives the same order. Rows that match equally well kept the order of the search before it.
- The list scrolls to the highlighted row also when a search brings its group back. It could be highlighted out of view.
- Enter held down on a `FilterBar` filter opens it and no longer picks its first option.

## 0.14.1

### Added

- `FilterDateRange` takes `calendarProps`, as the date pickers do: its calendar could not be shown in another language.
  Its `labels`, and those of `FilterMultiSelect`, take `placeholder`, the words an empty filter shows in the sheet.
- `Table` has a rule for a row that opens a record: one `Link`, on the cell that names the record, and no click on the
  rest of the row. The list layout does this now; a page copied from it needs the `Link` around the order number.

### Fixed

- `Calendar` reads out "Today" and "selected" in the language of a `locale` from `react-day-picker/locale`. They stayed
  in English.
- A `Link` in a selected `Table` row is darker, so it keeps enough contrast on the fill. With some brand colours it was
  just under 4.5:1.
- The checkbox of `TableSelectHead` stands above the ones in the rows; it was 6px to the side.
- The list of a `Combobox`, `MultiSelect` or `CommandPalette` is named like its search field. It was named "Suggestions" in
  every language. A test that looks for that name needs the new one.

## 0.14.0

### Breaking

- The lint rule `no-restyle` is an error in the recommended config; it was a warning. If it fails your lint, use a
  variant or a token, or allow a class with `'baseplate-ui/no-restyle': ['error', { allow: ['text-fg-muted'] }]`. To keep
  the warning while you clean up, set the rule to `'warn'` after the recommended config. An oxlint config lists its
  rules itself: change `"warn"` to `"error"` there.
- `AGENTS.md` is a short guide, 12 KB instead of 148 KB: the golden rules, the tokens, the layout picker and a list of the
  components. The rules of each component moved to `agents/components/<name>.md`, which an agent reads when it needs them.
  A project that points its agent at `AGENTS.md` changes nothing. A tool that cannot open other files, and only gets the
  text of `AGENTS.md`, no longer sees the component rules: give it the files of the components you use.

### Changed

- When a part is missing and the product cannot wait, the README and `AGENTS.md` now allow a stand-in in
  `src/stand-ins/`, built from the library's tokens and parts, with the issue named at the top of the file.
- The README lists all nine layouts; it listed six.

## 0.13.3

### Added

- `FilterBar` takes `searchRef`, a ref to its search field. "Clear filters" in an empty state goes away when it is
  pressed, and keyboard focus was lost with it: clear, then call `searchRef.current?.focus()`. The list and split
  layouts do this now; a page copied from one of them needs the same two lines.

### Fixed

- `CommandPaletteTrigger`: "Ctrl K" stays on one line beside a long placeholder.

## 0.13.2

### Added

- `dateProblem(date, { min, max, disabled })`: why a form should refuse what a typed `DatePicker` reported. It returns
  `'invalid'` for a text that is not a date, `'min'`, `'max'` or `'disabled'` for a day the calendar closes, and
  `undefined` for an allowed date and an empty field. It compares whole days, as the calendar does. The field still
  shows no error of its own: a form checks on submit and puts its own words in the `Field`.
  `disabled` is the field's `calendarProps.disabled`. Call it from client code: a server action cannot.

## 0.13.1

### Added

- `Combobox` `labels.noResults`: the words of the empty list, given the text that was searched, as in `MultiSelect`. It
  replaces `emptyText` once something was searched.

### Fixed

- ↓ on a closed `MultiSelect` opens the list, and its list is at the top after each change of the search text, a pick
  that empties it included, as in `Combobox`.
- In the narrow-screen sheet, the search of a `FilterSelect` with eight or more options words its empty list with the
  filter's `labels.noResults`; it said "No results" in English whatever the labels. Without labels it now reads
  `No results for "zz"` instead of `No results`, as in the popup: a test that looks for the old words needs the new ones.
- `Slider`: a release right after a move commits where the pointer was let go. On a busy device `onValueCommit` got an
  older place, so a `VideoPlayer` time bar could seek short of the release. Each pointer move is now drawn at once, so an
  `onValueChange` that is slow to draw is felt during the drag.

## 0.13.0

Typed dates and times, lists that search a server, and two larger overlay sizes. The decisions are in the
`design-graph.md` of `combobox`, `date-picker` and `dialog`.

### Breaking

`DatePicker` is a typed field by default. For the field as it was, pass `typed={false}`.

- The field is a text input with a calendar button after it, not a button with `role="combobox"`. Other DOM props and
  `ref` reach the `input`, `className` the wrapper, whose `data-slot` is `date-picker` (there is no
  `date-picker-trigger`). Enter or a press on the field no longer opens the calendar: the button or Alt+↓ does, and the
  field has one more Tab stop. In tests, find it with `getByRole('textbox', ...)`.
- `onValueChange` also receives `null` for an empty field and an invalid `Date` for a text that is not a date. Check for
  both, `if (date && !Number.isNaN(date.getTime()))`, and in controlled use keep in `value` what you are given.
- A day closed with `calendarProps.disabled`, `startMonth` or `endMonth` can be typed and is reported: check it in the
  form, or pass `typed={false}`. The same holds for the new `min` and `max`.
- With `name`, a form receives the text as typed when it is not a date, where it used to receive `yyyy-MM-dd` or
  nothing: refuse it on the server. Enter in the field submits the form.
- The placeholder is the format (`dd.mm.yyyy`) and no longer names the popup, which is named like the field. Drop a
  "Pick a date" `placeholder`.
- `formatDate` applies only with `typed={false}`: add `typed={false}` or drop `formatDate`.
- `DatePickerProps` is a union type: an `interface X extends DatePickerProps` becomes
  `interface X extends TypedDatePickerProps` or `CalendarDatePickerProps`.

### Added

- `DatePicker` takes a typed date. It reads the locale's order with ".", "/", "-" or a space, short forms and digits
  alone, and writes two-digit days and months and a four-digit year on blur and Enter. `min` and `max` limit the
  calendar; a typed date outside them is still reported, for the form's own check. The button is named "Open calendar"
  and the field, the popup like the field; the words are in `labels` (`openCalendar`, and `calendar` for a field
  without a name). Rendered on a server, pass `locale`, so the format shown is the one that is read; without it the text
  and the format appear after mount.
- `TimeField`: a typed 24-hour time for times that are not slots, such as opening hours, with `step`, `min` and `max`
  for the arrow keys. `isTime` tells a time from a text that could not be read, and a Server Component or a server
  action can call it.
- `Combobox` and `MultiSelect` search a server list: `onQueryChange` (300ms after typing stops) and `resultsFor`. Rows
  that no longer answer the text are grey and cannot be picked, then "Searching…"; a late answer to an old query changes
  nothing; `error` and `onRetry` for a failed search. `valueLabel` and `valueLabels` give the text of chosen values that
  are not among `options`. New words in `labels`.
- `Combobox` and `MultiSelect` options take a second line (`description`) and `disabled`. A disabled option stays
  reachable with the arrow keys so its reason is read; in `MultiSelect` one that is already picked can still be
  unchecked.
- `Combobox` `clearable` and `SelectTrigger` `onClear`: a ✕ in the field, named "Clear" and the field, and Delete or
  Backspace on the field. With it the trigger sits in a wrapper that follows a plain width class or `flex-1` given to
  the trigger; a responsive or a percentage width goes on an element around the field.
- `Combobox` `creatable`: a `Use "<text>"` row takes a text that is not in the list.
- `Dialog` `size="full"`: the window less 16px, always the full height, and the whole window below 760px, clear of the
  safe areas. A press on the scrim does not close it and does not move the focus.
- `Sheet` `size="xl"`: 960px, never wider than the window less 48px, and the whole window below 760px.
- `labels.popup` on `TimePicker` and `DateRangePicker`, and `labels.selectedGroup` on the filters of a `FilterBar`.

### Changed

- The calendar popup of a `DatePicker` with `typed={false}` is named like its field; `placeholder` names it only when
  the field has no name.
- In a window lower than 480px, such as a page at 400% zoom, the header and footer of every `Dialog` and `Sheet`
  scroll with the body.
- ↓ on a closed `Combobox` opens the list, and its list is at the top after each change of the search text.
- `baseplate-ui/eslint`: `no-raw-element` points `<input type="time">` to `TimeField`.

### Fixed

- `Calendar`: the month arrow that stops at `startMonth` or `endMonth` is faded (grey at full strength in forced
  colors) and no longer answers the pointer.
- A `MultiSelect` pick that is not among `options`, such as a created tag, is listed under "Selected" and can be
  unchecked there.
- In the narrow-screen sheet a `FilterSelect` with eight or more options can go back to "All", and its search is named
  after the filter.
- The popups of `TimePicker`, `DateRangePicker` and the `FilterBar` filters have an accessible name.
- `toLocalDateString` writes four digits for a year before 1000.

## 0.12.0

Three new pieces: a video player with named moments, a heat map, and a viewer for a set of pictures. Their decisions are
in the `design-graph.md` of `video-player`, `heat-map` and `lightbox`.

### Added

- `VideoPlayer`: one video with the library's own controls under the picture: play, a seek bar with named moments and
  stretches, sound, captions, speed and full screen, and a list of the moments beside or under the video. The product
  brings the source, the poster, the markers and the captions, and a streaming library where the browser needs one.
- `HeatMap`: a grid of cells in five steps of the brand hue, with a legend, the exact value on hover, focus and tap, a
  table view, an optional line drawing under the cells, and two maps on one scale. New tokens `--heat-1` to `--heat-5`
  and `--heat-3-fg`.
- `Lightbox`: a set of pictures opened large over the page, with previous and next, a button for fitted or full size, a
  caption, actions, and a `VideoPlayer` for a video among the pictures. It is dark in light mode and in dark mode alike,
  with round controls that float over it: `theme.css` sets the dark tokens on the viewer too. A grid of pictures is a
  rule and a demo of `MediaThumbnail`s, not a piece.
- `Slider`: `marks` for moments and stretches over the rail, `keyStep` for an arrow step apart from the pointer's, and
  `cancelOnEscape`.
- `DropdownMenuContent` and `TooltipContent`: `container`, to open inside an element that is in full screen.
- `Dialog`: `size="xl"` (960px), for a picture or a video beside a list.
- `ChartLabels`: `more`, `allZero`, `missingCells` and `heatSummary`.

### Fixed

- `BarChart` and `LineChart`: on a touch screen the first tap read the last bar or point. It reads the tapped one now, and
  the readout stays until a tap outside.
- `Slider`: `aria-valuetext` reaches the thumb, so a screen reader speaks it. It sat on the root, where nothing read it.
- `Tooltip`: it leaves at once. While it faded out it still took an Escape press, so a `Dialog` under it stayed open
  for that press.

### Documentation

- `DropdownMenu`: a radio item may be a setting that takes effect at once, such as a playback speed.
- `MediaThumbnail`: its rule names `VideoPlayer` and `Lightbox` for what a thumbnail opens.

## 0.11.0

Four new pieces: a picture that stands for a clip, a labelled measurement, and main navigation at the top of the page and
at the bottom of a phone. Their decisions are in the `design-graph.md` beside each one.

### Added

- `MediaThumbnail`: a still picture for a video or an image, with its shape kept (16:9, 9:16, square, 4:3), a play mark
  and a short length on a plate, and an optional title. It opens the media as a link or a button, or is a plain picture
  inside a row that is the link. It has states for a picture that is loading, failed or missing, and for media that is
  still being made, could not be made or was removed.
- `Meter`: a label, the value as a percentage and an optional amount ("33 of 64") over a bar, with the `meter` role. It
  is for a share of a known whole, where `Progress` is for a task that runs. Good or bad news is an icon and words, an
  unknown value a dash with the reason. Stack them to compare.
- `TopNav` and `TopNavItem`: the main sections as a row in `AppBar`, for a product without a sidebar. `AppShell` takes
  `sidebar={false}`, and `AppBar` a `brand` and the `nav` row. Below the width in `topNavFrom` (768, 1024 or 1280px,
  1024 by default) the row becomes the menu button and the drawer.
- `BottomNav`, `BottomNavItem` and `BottomNavMore`: three to five sections as a bar under the page, in `AppShell`'s
  `bottomNav`, below 640px in place of the menu button. From six sections, show four and More, which opens the drawer. In
  a container lower than 400px the menu button comes back.
- `SideNavItem`, `TopNavItem` and `BottomNavItem` take a `count` for work that waits in a section, named through `labels`.
- `List` takes `loadingThumbnail`, so its loading rows have the shape of rows with a picture.

### Changed

- `AppShell`:
  - closes its drawer when the container becomes wide enough for the sidebar or the row, and puts focus on the current
    destination;
  - puts focus on the menu button when it narrows while focus is in the sidebar. Focus was lost before.
  - with `nav={null}`, or no `nav`, shows no menu button and no empty sidebar: the page takes the full width;
  - pads the top and side safe areas of a phone when the page uses `viewport-fit=cover`.
- `Toaster` rises above a `BottomNav`.
- For a snapshot test: `data-slot="list-leading"` on the leading part of a `List` row.

### Fixed

- `List`: a row that stops being a link, or loses its ⋯ menu, while it has focus keeps the focus. It went to the page
  before.
- `AppShell`: in forced colors the page no longer has an outline while it does not have focus.

### Documentation

- `AGENTS.md`: rules for the four pieces. The `BarChart` rule about parts of a whole points to `Meter`.

## 0.10.0

A way past the navigation for keyboard users, and Safari. The look of every component is now checked in WebKit, the engine
of Safari, too; not yet on a real iPhone.

### Added

- `AppShell` starts with a "Skip to content" link. It is hidden until it has focus, is the first Tab stop, and moves focus
  past the navigation to the page. Its words are `labels.skipToContent`: pass them if your app is not in English. If your
  app has a skip link of its own, remove it. The link is left out inside `EmbeddedScreen`.
- For a snapshot test: that link (`data-slot="app-shell-skip"`), an `id` on the shell's `main`, and `relative` on the shell.

### Changed

- On a touch screen the text of `Input`, `Textarea`, `NumberInput`, `SearchField`, `CommandPalette` and the searches inside
  `Combobox`, `MultiSelect` and `FilterBar` is 16px, not 14px. Safari on iPhone zooms the page into a field whose text is
  smaller. Nothing changes with a mouse.

### Fixed

- `Switch` with `loading` no longer reacts to the pointer, since it takes no input.

### Documentation

- `AGENTS.md`: `AppShell` describes the skip link, and `DescriptionList` says to put a phone number in a `<bdi>`, so
  right-to-left keeps its order.

## 0.9.3

Right-to-left, and controls inside a tooltip.

### Fixed

- `SegmentedControl`: the thumb stays under the chosen item when the page changes direction while it is open. It stayed on
  the side it was measured on, under another item. It is placed with `inset-inline-start` and `top` now, not `transform`,
  which a snapshot test will show.
- A control inside `<TooltipTrigger asChild>` keeps its own `data-state`. The tooltip's state replaced it, so a `Switch`, a
  `Checkbox`, a `RadioGroupItem`, a tab or a chosen item of `SegmentedControl` or `ToggleGroup` lost its chosen look. A
  style of yours that reads the tooltip's `data-state` on the child no longer matches.
- `OtpInput` in right-to-left keeps its boxes left to right, as a code is read in every language, at the start of the line.
  The boxes ran the other way, so 246810 read as 018642. → moves to the next box in both directions.
- `AvatarGroup` ("+2"), the `NotificationCenter` count ("9+") and the `meta` of a `FileItem` ("1.2 MB") keep their order in
  right-to-left.

## 0.9.2

What controls look like under the pointer. Nothing changes at rest.

### Fixed

- `Calendar`: a chosen day that is not available keeps its number visible under the pointer. It turned white on near-white
  before.
- `FileUpload`: an invalid drop zone keeps its danger border under the pointer.
- `Accordion` titles, `Tabs`, `Calendar` days and a chosen `TimePicker` slot no longer react to the pointer when they are
  not available.
- The hand cursor on the buttons that had the arrow: a done `Stepper` step, the `FilterBar` filters with their × and
  Clear, Clear in `MultiSelect`, "Show all" in `TagGroup` and "Show more" in `Timeline`.

### Changed

- An item of `SegmentedControl` or `ToggleGroup` that is off darkens its text under the pointer, as a tab does, and its
  background while pressed. It gave no answer before.

### Documentation

- `agents/dashboard-page.md` says where charts go. It still said "No charts", which the page itself does not follow.

## 0.9.1

States that were in the code but not on screen. Screenshots of a chosen radio, an invalid `Switch`, an invalid control that
is on and an `AvatarGroup` will differ from 0.9.0.

### Fixed

- `RadioGroupItem`: a chosen radio is a ring, a gap and a dot, as designed. The dot had no size, so every version up to
  0.9.0 drew a solid circle. Forced colors (Windows contrast themes) drew the dot already.
- `Switch` with `aria-invalid` has the danger border and the danger focus ring. It looked like a valid one before.
- `Checkbox`, `RadioGroupItem` and `Switch` keep the danger border when they are on. The primary border replaced it before.
- `AvatarGroup`: avatars overlap by 6px, not 10px, so the initials beside it stay readable. A group is a few pixels wider.

## 0.9.0

The lint reads places it skipped before, and the package is built one module per source file. Components, props and looks
do not change, and neither do the exports of `baseplate-ui`.

### Breaking

`baseplate-ui/eslint` reports more, so a lint run that was clean may fail. No rule changed its severity: `no-restyle`
warns, the others are errors.

- `no-raw-color`, `no-arbitrary-value` and `no-restyle` read class strings outside `className` too: in a call to `cn`,
  `clsx`, `cva`, `twMerge` or `twJoin` anywhere in the file, and in a `const` of the same file that reaches `className`
  (a string, a map of strings, a helper call). `const tone = { info: 'bg-blue-100' }` and `cva('p-[13px]')` are now
  reported. Use tokens, as in `className`. An import, a function parameter and a `let` are not followed.
- `no-restyle` reports `style` on a library component: `<Button style={{ padding: 20 }}>`. Use a variant or a prop, or add
  `'style'` to the rule's `allow` option.
- `no-raw-color`:
  - reads both sides of a condition, a spread and a gradient in `style`: `style={{ color: on ? 'red' : '#00f' }}`;
  - knows every CSS colour name, such as `tomato`;
  - reads `fill`, `stroke`, `color` and `stopColor` on plain elements: `<path fill="#ff0000">`. Inside `<mask>` and
    `<clipPath>` the attributes stay free. Use `currentColor` or a `var(--color-…)` token.
- `no-arbitrary-value`:
  - reports a fixed `fontSize`, `padding`, `margin`, `gap` or `borderRadius` in `style`, `0` and `'auto'` included. Use
    classes. A value computed at run time and a whole `var(--…)` pass.
  - reports Tailwind's default type, radius and shadow steps that the theme does not define: `text-2xl`, `rounded-xl`,
    `shadow-2xl`. Use the steps in `AGENTS.md`. A step your own `@theme` adds under one of these names is reported too.
  - reports every variant that starts with a bracket, `[&_svg]:ease-(--ease-enter)` included.
- `no-raw-element`:
  - reports `onClick` on an element that is not a control (`div`, `span`, `li` and the like), and `role="button"` on any
    element. Use `Button` or the control that fits, such as `Switch`. An item of a composite widget with its own role, such as `option` or `menuitem`, passes.
  - reports `dialog`, `details`, `progress` and `hr`. Use `Dialog`, `Accordion`, `Progress` and `Separator`.

`dist` has another layout. Only a path into it is affected, such as a Tailwind `@source` line of your own that names
`baseplate-ui/dist/index.js`: remove the line, since `baseplate-ui/theme.css` brings its own.

### Changed

- The package holds one module per source file, so a bundler leaves out what you do not import. In a minified Vite app
  build, without React, `cn` alone goes from 118 kB to 31 kB and `Button` from 122 kB to 39 kB.
- `"use client"` is on the modules that need it, not on the whole package. In a React Server Component you can now call
  `cn`, `buttonVariants` and the other helpers the README lists, and read `focusRing`. `Badge`, the `Card` parts,
  `Skeleton`, `EmptyState`, `StatePage` and the page layouts render on the server. Checked in a Next.js 16 app. A Vite 8
  build may now warn once per module that the directive "may not be preserved"; the warning is harmless.
- `require('baseplate-ui')` works on Node 22.12 or later, and `baseplate-ui/package.json` can be resolved.
- `no-raw-element` names the component for `<input type="file">`, `date`, `time`, `number` and `search`: `FileUpload`,
  `DatePicker`, `TimePicker`, `NumberInput` and `SearchField`, where it said `Input`.

### Fixed

- `no-arbitrary-value` accepts state and size variants that hold a bracket, such as `data-[state=open]:hidden`,
  `aria-[current=page]:font-medium` and `min-[900px]:flex`.
- `no-restyle` accepts `overflow-*`, `truncate`, `sr-only`, `not-sr-only`, `visible`, `invisible`, `aspect-*` and
  `whitespace-*` on a library component: they place it, they do not restyle it.
- `no-direct-primitive` accepts `export { type DialogProps } from 'radix-ui'`.

### Documentation

- `README.md` and `AGENTS.md` describe what the lint rules cover. `README.md` also says what they cannot see, and which
  helpers and components work in a Server Component.

## 0.8.1

Focus goes back to where it was when an overlay without a Trigger closes, and forced colors (Windows contrast themes) are
now checked in Firefox and in right-to-left too. Still emulation: not yet on a real Windows theme or in Edge.

### Fixed

- `Dialog`, `AlertDialog` and `Sheet` opened from state, without a Trigger, return focus to the control that had it when
  they opened. It fell to the page body before. A product's own `onCloseAutoFocus` that calls `preventDefault()` still
  wins, so an existing workaround keeps working and can go, except where the control is gone by the time the overlay
  closes: a `DropdownMenu` item, a `CommandPalette` command, a removed row.
  - When the page has a Trigger but another control opened the overlay, focus returns to that control, not to the Trigger.
  - A `Dialog` with `modal={false}` returns focus too when an outside click closes it and nothing else took focus. This
    can scroll the page back to the control that opened it.
  - An overlay opened from a control's `onFocus` now opens again as soon as it closes, because focus returns to that
    control. Open it from `onClick`, or call `preventDefault()` in `onCloseAutoFocus`.
- `DialogContent` and `AlertDialogContent` accept `asChild`. It threw before.
- `CommandPalette`:
  - Enter on Retry in a `CommandError` retries. Before, it ran the highlighted command, or did nothing without one.
    Retry, by key or click, puts focus back in the search field.
  - Enter on Cancel (below 640px) closes the palette. It ran the highlighted command before.
  - Holding Enter down no longer runs the highlighted command when focus moves to the search field meanwhile.
- `FilterBar`: Clear in a filter with fewer than 8 options focuses the list of options, as opening does.
- `theme.css`, in the `@media (forced-colors: active)` block; nothing here applies outside forced colors.
  - A disabled `Slider` is grey at full strength, like the other disabled controls, not dimmed.
  - An unavailable selected `Calendar` day keeps its grey edge while it has keyboard focus.
  - Firefox: a disabled `Accordion` title and the edge of a disabled `Checkbox`, `RadioGroupItem` and `Switch` are grey.
    They looked enabled before.
- `focusRing` and the inset ring: in Firefox's forced colors the focus outline is the Highlight colour, as in Chromium. The
  class string gained `forced-colors:focus-visible:outline-[Highlight]`, which a snapshot test will show.

### Documentation

- `AGENTS.md`: the rules of `Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu` and `CommandPalette` say when focus returns by
  itself and when the product must send it on. `CommentThread` has a new rule: keep a comment's `id` when the server
  confirms it, or focus, an open reply and its draft are lost.

## 0.8.0

Windows contrast themes (forced colors), third and last change: `Chart`. A workaround kept since 0.6.0 for charts can
go. Checked in Chromium's emulation of forced colors, light and dark palette; not yet on a real Windows theme, Edge or
Firefox.

### Added

- `theme.css`, in the `@media (forced-colors: active)` block. Nothing in it applies outside forced colors, so charts
  look as before in every other mode.
  - `LineChart` gives up its hues: lines, axis text and end labels take the text colour and the grid is grey, the zero
    line included. With two to four series each line has its own dash pattern, and the legend and tooltip swatches show
    that pattern.
  - `BarChart` bars take the text colour, the zero line is grey and the row being read has a Highlight outline.
  - The `Sparkline` line takes the text colour.
- Attributes for the rules above, which a snapshot test will show: `data-series` on each line of a chart with several
  series and on its legend and tooltip swatches; `data-active` on the `BarChart` row being read; `data-slot` on the
  swatches, the grid lines, the y-axis labels, the crosshair, the active dots and the `BarChart` zero line.

### Documentation

- `AGENTS.md`: `LineChart`, `BarChart` and `Sparkline` each have a rule line for their forced-colors look.

## 0.7.0

Windows contrast themes (forced colors), second of three changes: parts that lost their shape, text whose colour was its
meaning, invalid fields and icons. A workaround kept since 0.6.0 for one of these can go; `Chart` follows in a later
release. In this mode the rules below win over a product's own opacity on a disabled control, and over its border width
and responsive padding on an invalid one. Checked in Chromium's emulation of forced colors, light and dark palette; not
yet on a real Windows theme, Edge or Firefox.

### Added

- `theme.css`, in the `@media (forced-colors: active)` block. Nothing in it applies outside forced colors.
  - Status: `Badge` and the `NotificationCenter` bell count have an edge and no tone colour, so their words tell the
    status. `DescriptionList` shows "better" or "worse" after a change that has a `tone`, which makes that line longer.
    A destructive `DropdownMenu` item loses its red: its words and its place after the separator tell it.
  - Lines and surfaces: `Separator`, the `DropdownMenu` and `Select` separators and the `Timeline` connectors are drawn
    in the text colour. `Tooltip`, each `MultiSelect` chip, the `TableToolbar` band, a `Timeline` note block and the `AuthLayout`
    brand panel have an edge. A done `Stepper` step is a check in a ring. `Skeleton` is an outlined box; with reduced
    motion the outline is its only mark.
  - Not a value: the placeholder of a `Select`, `Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker` or
    `TimePicker` trigger and the text of the `CommandPalette` trigger are in the disabled colour, so they do not read as
    a picked value.
  - Disabled: a disabled `Button`, `Checkbox`, `RadioGroupItem`, `Switch`, `SegmentedControl` item, `ToggleGroup`
    button, `Tabs` tab, `Tag`, `Accordion` title, the show and hide button of a password field and an unavailable
    `Calendar` day are at full strength, not dimmed. Disabled `OtpInput` boxes, unavailable options of `Select` and
    `MultiSelect`, disabled `DropdownMenu` items and disabled `CommandPalette` commands are grey. A day outside the
    month keeps the text colour, since it can be picked.
  - Invalid: an `aria-invalid` `Input`, `SearchField`, `NumberInput`, `OtpInput` box, `Checkbox`, `RadioGroupItem`,
    `Switch` and the trigger of `Select`, `Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker` and `TimePicker`
    have a 2px border; a valid one has 1px. A `FileUpload` drop zone with a file over it has a solid 2px border, an
    invalid one a dashed 2px border.
  - Icons inside the components take the text colour around them, a product's own icon colour included, so they are
    grey where the text is grey. An icon in a product's own content, such as a `Card` or a `Table` cell, keeps its
    colour. In `Toaster` and `FileUpload` the tone is told by the icon's shape and the words, not by hue.
  - A `link` `Button` is underlined at rest, so it reads as an action.
- Attributes for the rules above, which a snapshot test will show: `data-slot` on the `DescriptionList` tone words, the
  `NotificationCenter` bell count, the `Stepper` marker (with `data-done` on a done one), the `Timeline` connector and
  note block and the `Toaster` icons; `type="text"` on `OtpInput` boxes. The `DescriptionList` tone words moved inside
  the element that holds the change.

### Documentation

- `AGENTS.md`: each component above has a rule line for its forced-colors look.

## 0.6.0

Windows contrast themes (forced colors), first of three changes: the selected, current, highlighted, focused and filled
states of a control stay visible. A contrast theme replaces every fill and removes every shadow, which is how these
states were drawn. Invalid fields, a file dragged over the drop zone, disabled and placeholder text, tones, edges,
`Skeleton`, icons and `Chart` follow in later releases, so keep any workaround you have for those. Checked in Chromium's
emulation of forced colors, light and dark palette; not yet on a real Windows theme, Edge or Firefox.

### Breaking

- The lint rule `no-raw-color` also reports CSS system colours (`Canvas`, `Highlight`, `GrayText` and the others) in
  the colour properties of a `style` object. Outside forced colors they are raw colours that ignore the theme, and the
  preset runs the rule as an error, so unchanged code can fail lint. Use a token; to keep a state visible in forced
  colors give the part a real border or `focusRing`.

### Added

- `theme.css` has a `@media (forced-colors: active)` block that draws lost states in the user's system colours. Nothing
  in it applies outside forced colors.
  - Chosen: the `RadioGroup` dot, an on `Switch`, the active `SegmentedControl` item, a pressed `ToggleGroup` button, the
    current `Pagination` page, selected `Calendar` days (a range as one band), the chosen `TimePicker` slot and the
    `DateRangePicker` preset that matches the range are filled. A disabled chosen part is grey.
  - Current row: a selected `Table` row, the selected row of a single-selection `List` or `TreeView`, the current
    `SideNavItem` and the open `SplitListItem` show a bar at their start.
  - Highlighted option: `Select`, `Combobox`, `MultiSelect`, `FilterBar`, `CommandPalette` and `DropdownMenu` outline the
    highlighted item inside its row. The check stays the mark for a chosen option.
  - Bars: `Progress` and `Slider` have an outlined rail and a solid fill, and a pressed `Slider` thumb is filled; the
    `ScrollArea` thumb, the gap in the `Spinner` ring, the `Calendar` today dot and the `NotificationCenter` unread dot
    stay visible.
  - `Tabs` underlines only the active tab, over a line under the whole list. A done `Stepper` connector looks like an
    open one, so the markers alone show which steps are done.
  - `Button` primary and danger have a 2px border; secondary, outline and ghost 1px.
- Keyboard focus in forced colors: the trigger of an open `Select`, `Combobox`, `MultiSelect`, `DatePicker`,
  `DateRangePicker` or `TimePicker`, the `FileUpload` drop zone and the `Calendar` month and year dropdowns keep a focus
  outline. In `Tabs`, `TreeView`, `Accordion`, `SideNavItem`, `List`, `SplitListItem`, `ScrollArea` and
  `NotificationCenter` rows the outline is drawn inside the part, so nothing clips it.
- Attributes for the rules above, which a snapshot test will show: `data-variant` on `Button`; `data-current` on the
  selected row of a single-selection `List`; `data-unread` on the `NotificationCenter` dot; `data-preset` on
  `DateRangePicker` presets; `data-slot` on parts of `Slider`, `Stepper`, `ScrollArea`, `RadioGroup`, `TimePicker`,
  `NotificationCenter` and the option rows of `Combobox`, `MultiSelect`, `FilterBar` and `CommandPalette`; the class
  `ds-range-middle` on `Calendar` days in the middle of a range.

### Documentation

- `AGENTS.md`: state is never carried by a fill or a shadow alone, since forced colors removes both; each component above
  has a rule line for its forced-colors look.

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
