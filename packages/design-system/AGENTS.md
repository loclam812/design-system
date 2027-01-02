# baseplate-ui — rules for agents

Build screens by composing these components and layouts. Never re-create them. This is the short guide: each layout and each component has a file of its own, to read when you need it.

## Golden rules

- Compose, never re-create: if a component below exists, read its file and use it.
- No raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `progress` or `hr`, and no clickable `div` or `span`; use the library components.
- Colours, spacing, radius and type come from the theme tokens below, never arbitrary values or hex.
- One primary action per view.
- State is never carried by a fill or a shadow alone (forced colors removes both): a custom part gets a real border and `focusRing`, not a system colour.
- Signed-in pages render inside `AppShell`, whose main area is the `@container` the layouts respond to. The Auth layout sits outside it.
- Each page starts from a layout below.
- When no component fits, ask before building one, and open an issue for it. If the product cannot wait, build a stand-in in `src/stand-ins/`: use only the library's tokens and parts, name the issue at the top of the file, and delete it when the library ships the real one.
- For another language than English, wrap the app in `LanguageProvider` (German: `language={german}`) and set the same `lang` on `<html>`; do not translate the words of a component one by one.
- For right-to-left, set `dir` on `<html>` (a `lang` alone is not enough, and a nested `dir="ltr"` island still flips the `rtl:` icons) and wrap the app in `DirectionProvider` with the same value, so keys and chevrons mirror.

Tokens (Tailwind utilities, nothing else): colours `bg|text|border-{bg, surface, surface-2, surface-3, fg, fg-muted, border, border-strong, primary, primary-hover, primary-press, primary-hi, glow, primary-fg, primary-soft, primary-soft-fg, ring, danger, danger-hover, danger-fg, danger-soft, danger-soft-fg, danger-ring, success, success-soft, success-soft-fg, warning, warning-soft, warning-soft-fg, info, info-soft, info-soft-fg, heat-1, heat-2, heat-3, heat-4, heat-5, heat-3-fg, chart-1, chart-2, chart-3, chart-4, chart-5, chart-6, chart-7, chart-8, scrim}`; type `text-{display, h1, h2, body-lg, body, small, caption, micro}`; radius `rounded-{sm, md, lg}`; shadow `shadow-{sm, md, lg, primary}`; control height `h-{control-sm, control, control-lg}`; motion `duration-(--duration-{0, 50, 100, 150, 200, 250, 400})`, `ease-(--ease-{enter, exit, standard})`; spacing Tailwind default scale (`p-4`, `gap-2`), never `[...]` values.

## Check your work

Run the project's lint before finishing and fix every `baseplate-ui/*` error. A `no-restyle` error is a sign that a token or variant is missing: use one that exists, or ask. Moving classes into an import, a parameter or a `let` hides them from the lint without fixing them.

If the lint is not on yet, section 5 of `node_modules/baseplate-ui/README.md` has the ESLint and oxlint config and what each rule reports.

## Pick a layout

Before building a page, read its layout file (summary, rules and source to copy).

| Intent | Use when | Layout file |
| --- | --- | --- |
| Dashboard | people start their day: key figures, what needs attention, and a way into each list. | `node_modules/baseplate-ui/agents/dashboard-page.md` |
| List page | people scan, search and act on many records of one kind. | `node_modules/baseplate-ui/agents/list-page.md` |
| Detail page | people read and act on one record, such as a customer or an order. | `node_modules/baseplate-ui/agents/detail-page.md` |
| Split view | people work through many records one after another and act on each, such as a review queue or an inbox. | `node_modules/baseplate-ui/agents/split-page.md` |
| Form page | people create or edit one record and save it in one step. | `node_modules/baseplate-ui/agents/form-page.md` |
| Multi-step flow | people create one record in ordered steps: a later step depends on an earlier answer, a server check sits between steps, or the form passes about 12 fields. | `node_modules/baseplate-ui/agents/flow-page.md` |
| Settings page | people tune preferences that take effect as soon as they change. | `node_modules/baseplate-ui/agents/settings-page.md` |
| State page | a page cannot show its content: not found, forbidden, an error, or nothing yet. | `node_modules/baseplate-ui/agents/state-page.md` |
| Auth page | people sign in, register or verify before they reach the app. | `node_modules/baseplate-ui/agents/auth-page.md` |

## Components

Before using a component, read `node_modules/baseplate-ui/agents/components/<file>.md`: its rules, its exports and where its props are. A part such as `TableEmpty` is in the file of its component; search that folder for its name.

- `button`: Button. Triggers an action. One primary per view; the rest secondary, outline or ghost.
- `button-group`: ButtonGroup. Joins related buttons into one segmented bar, such as calendar navigation.
- `field`: Field. Wires a label, control, help text and error message together, with the right ARIA.
- `setting-row`: SettingRow. One setting that applies on change: title and description on the left, its control on the right.
- `label`: Label. The always-visible caption above a control, with a required marker.
- `input`: Input. Single-line text input and multi-line Textarea.
- `search-field`: SearchField. Narrows the list on the page by text: waits for typing to stop, searches at once on Enter, clears with Escape.
- `number-input`: NumberInput. An exact number in the person's own format: raw while typing, formatted on blur, stepped with the arrow keys.
- `otp-input`: OtpInput. A one-time code as separate digit boxes, with paste and keyboard navigation.
- `input-group`: InputGroup. An input with a leading icon, a unit, a clear button, or a password toggle.
- `checkbox`: Checkbox. A yes/no choice, with an indeterminate state for select-all lists.
- `radio-group`: RadioGroup. Pick exactly one option from a short, always-visible list.
- `switch`: Switch. Turns a setting on or off immediately.
- `segmented-control`: SegmentedControl. Switches between 2 to 5 views of the same content, with one always active.
- `toggle-group`: ToggleGroup. A row of toggles where any number can be on, such as opening days.
- `select`: Select. Choose one option from a list that opens on demand.
- `slider`: Slider. Pick a number or range by dragging, with keyboard steps.
- `combobox`: Combobox. A searchable select for long or grouped lists.
- `multi-select`: MultiSelect. Pick several values from a searchable list; the picks show as removable chips.
- `date-picker`: DatePicker. Type a date or pick it from a popover calendar.
- `date-range-picker`: DateRangePicker. Pick a start and end date, with quick presets.
- `time-picker`: TimePicker. Pick a time from a list of slots, some of which can be unavailable.
- `time-field`: TimeField. A typed 24-hour time, for times that are not slots.
- `calendar`: Calendar. The month grid behind the date pickers, for single dates or ranges.
- `file-upload`: FileUpload. A drop zone with per-file progress rows for uploads.
- `stepper`: Stepper. Where a person is in a flow of several screens: the full step list, or "Step n of N" in narrow columns.
- `progress`: Progress. A bar for known progress, plus a Spinner for unknown waits.
- `form-validation`: Form validation. The form pattern: validate on submit, show errors inline, focus the first invalid field.
- `dialog`: Dialog. A modal window for forms and details. Esc, X and the scrim only close it.
- `lightbox`: Lightbox. Look through a set of pictures and videos as large as the window allows, opened from a grid.
- `command-palette`: CommandPalette. Jump to a page, open a record or run an action by typing, from anywhere with ⌘K or Ctrl+K.
- `alert-dialog`: AlertDialog. A modal that needs an answer: destructive or irreversible decisions.
- `sheet`: Sheet. A side panel for a record or a filter set, without leaving the page.
- `popover`: Popover. A small floating panel anchored to a trigger, for details and quick actions.
- `tooltip`: Tooltip. A short label for an icon-only control, shown on hover and focus.
- `contextual-help`: ContextualHelp. A ? after a field label or setting title that opens a short explanation, with at most one link.
- `dropdown-menu`: DropdownMenu. A menu of actions or view options opened from a button.
- `toast`: Toaster. Short, non-blocking feedback after an action. Mount one Toaster, call toast().
- `bottom-nav`: BottomNav. The main destinations in a bar at the bottom of a phone.
- `top-nav`: TopNav. The main destinations in the app bar, for a product without a sidebar.
- `tabs`: Tabs. Switches between views of one object without leaving the page.
- `link`: Link. Goes to another page, record or site: underlined inside a sentence, marked when it opens a new tab.
- `breadcrumb`: Breadcrumb. Shows where a page sits in the hierarchy and links back up.
- `pagination`: Pagination. Moves through long lists page by page, collapsing distant pages.
- `notification-center`: NotificationCenter. A bell in the app bar with the unread count, opening a panel of notifications that link to their records.
- `description-list`: DescriptionList. Label and value pairs for detail pages, and the key figures of a dashboard with their change and a link.
- `chart`: Charts. Sparkline, BarChart, LineChart and HeatMap: the shape of a figure, a comparison, a trend and where a quantity gathers, readable by keyboard and as a table.
- `table`: Table. Dense rows with sorting, selection and a bulk-action toolbar.
- `filter-bar`: FilterBar. Narrows a list: a search, filters that show their value and a ×, and Clear all; folds into a Sheet when narrow.
- `timeline`: Timeline. What happened to one record, who did it and when: newest first, grouped by day.
- `comment-thread`: CommentThread. A conversation about one record: oldest first, one level of replies, edit and delete, and a composer.
- `list`: List. A short stack of items to open, act on or pick: one Tab stop, arrow keys, and → into each ⋯ menu.
- `media-thumbnail`: MediaThumbnail. The still picture of a video or an image, with its length, that opens it or says why it cannot.
- `video-player`: VideoPlayer. One video to watch, stop, replay and jump through by named moments, with captions, speed and full screen.
- `meter`: Meter. A share of a known whole, as a number and a bar, with good or bad news in words.
- `tree-view`: TreeView. Things that nest, to open, act on or pick: one Tab stop, arrow keys, children loaded on demand, and checks that cascade.
- `card`: Card. Groups one object and its actions on a raised surface.
- `tag`: Tag. Short, user-defined labels on a record that people may remove or pick; one Tab stop with arrow keys.
- `badge`: Badge. A compact status label with a semantic colour and a dot.
- `avatar`: Avatar. A person as initials or an image, in sizes, tones and stacked groups.
- `alert`: Alert. An inline message in info, success, warning or danger tone.
- `empty-state`: EmptyState. Explains an empty list and offers the next step.
- `accordion`: Accordion. Collapsible sections for secondary detail.
- `separator`: Separator. A thin horizontal or vertical divider between related content.
- `scroll-area`: ScrollArea. A bounded region that scrolls and stays keyboard reachable.
- `skeleton`: Skeleton. A placeholder with the shape of content that is still loading.
- `auth-layout`: AuthLayout. The sign-in frame: a brand panel beside the form column, with a header for the screen title.
- `app-shell`: AppShell. The application frame: side navigation, app bar and a responsive drawer.
- `page`: Page. Page padding and a header with breadcrumb, meta, secondary and primary actions.
- `page-layouts`: Page layouts. Ready frames for a dashboard, a list page, a form page, a detail page and a settings page, plus main and side columns.
- `split-layout`: SplitLayout. A review queue beside the open record: a list pane and a detail pane that scroll on their own, one pane on narrow screens.
- `form-section`: FormSection. Groups related fields with a title, and pins save actions in an ActionBar.
- `state-page`: StatePage. A full-page message for not found, no access and unexpected errors.
