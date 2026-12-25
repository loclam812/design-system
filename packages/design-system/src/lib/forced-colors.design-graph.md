# Design graph: forced-colors mode

The subject is a mode across existing components, so "the piece" is how the library looks and works when the
browser forces the user's colour palette (Windows contrast themes; `@media (forced-colors: active)`).

Evidence: three browser sweeps of the deployed showcase on 2026-12-23 (forms, overlays and navigation, display and
layout), web research of the same day, and six probes on an inline page, three run while writing this graph and
three while revising it. All of it is Chromium under Playwright 1.65.2 emulation, which gives one light and one
dark palette. Nothing here was seen on Windows, in Firefox, in Edge or with a real contrast theme; where a decision
leans on that, it says "not measured".

## 1. Job

People who set a contrast theme in their operating system (low vision, light sensitivity, glare) use every screen
with their own few colours, and must still see which option is chosen, where keyboard focus is, how far a bar has
filled and where one part ends. Places where the loss matters most:

- `apps/showcase/src/examples/settings/settings-example.tsx`: four Switches, a SegmentedControl and a ToggleGroup
  that apply on change. Today every one is an empty outline in both states, so the page cannot be read or trusted.
- `apps/showcase/src/examples/booking-form/booking-form-example.tsx`: Select, Combobox, DatePicker and TimePicker.
  The open list shows no highlighted option, the chosen day and slot differ only by bold digits, and "Choose a
  doctor" looks like a value.
- `apps/showcase/src/examples/appointments/appointments-example.tsx` inside AppShell: the current nav item, the
  current page of Pagination, the highlighted row of the ⋯ menu and the Badge tones all look like their neighbours.

Also hit: `today/today-example.tsx` (Skeleton rows and BarChart bars paint nothing) and
`lab-results/lab-results-example.tsx` (the open row of the SplitLayout queue has no mark).

## 2. Existing pieces

- **The focus outline** (`src/lib/focus.ts:2` and `:5`). `focusRing` and `focusRingInset` start with
  `focus-visible:outline-hidden`, a transparent outline that the mode paints (measured: 2px, Highlight colour, on
  Button, Input, Switch, RadioGroup, Slider thumb, Calendar day, Pagination, List and SplitList rows). Fits keyboard
  focus on most parts. Does not fit three cases: `focusWithinRing` (`:8`) and `openRing` (`:15`) are box-shadow only
  and leave no mark; the outline of `focusRingInset` is drawn outside the part, where Tabs (`tabs.tsx:20`,
  `overflow-x-auto`) and Accordion (`accordion.tsx:18`) clip two of its edges; a neighbour's forced-opaque fill
  covers one edge in TreeView and SideNav. `focus.test.ts:22` checks only the first two helpers.
- **`outline-none` in `listRowClasses`** (`select/select.tsx:15`). Sets `outline-style: none` with no fallback, so
  the rows of Select, DropdownMenu, CommandPalette, Combobox, MultiSelect and FilterBar mark the highlighted option
  with `bg-surface-2` only. Does not fit: the fill is forced to Canvas on Canvas.
- **Colour tokens** (`src/styles/theme.css:6-70`, dark at `:72` and `:123`, mapped at `:173` as
  `--color-x: var(--x)`). Every token is an author colour, so every one is replaced. Redefining a token inside a
  media block reaches each utility that uses it (probe: a token remapped to `Highlight` is kept as Highlight). Does
  not fit as it stands: token names say how a part looks (`surface-2`), not what it means (highlighted option, chip,
  toolbar band, disabled field all use `surface-2`).
- **The reduced-motion block** (`theme.css:310`). The one user-preference rule the library has: a media block keyed
  on `[data-slot]`, outside any layer. It is the precedent for a second such block.
- **Tailwind 4.3.5 variants.** `forced-colors:`, `not-forced-colors:`, `forced-color-adjust-none|auto` and
  `outline-hidden` exist and compile; a system colour needs a bracket value (`bg-[Highlight]`) or a token. Fits for
  one-off classes. Cost: a `forced-colors:` class has the weight of one class, so it loses to
  `data-[state=checked]:bg-primary` unless it repeats the state variant (CSS specificity; not measured).
- **Borders that survive.** Any border with a width is painted in CanvasText (ButtonText on buttons, GrayText when
  natively disabled). That keeps Card, Dialog, Sheet, Popover, Toast, Table structure, List dividers, Input, the
  SegmentedControl group, Timeline markers, EmptyState's dashed block, Avatar's ring and Alert's frame. It also
  paints borders meant to be invisible: every Tab gets the active underline (`tabs.tsx:37`), a ghost Button gets a
  frame (`button.tsx:10`) and the Spinner's gap closes (`spinner.tsx:29`).
- **Glyphs that survive.** Checkbox check, Select and menu item checks, MultiSelect box, Tag check, tree chevrons
  and check boxes, sort arrows, the Alert and Field message icons, Stepper's done check. They carry the state
  wherever they exist. An icon with a colour class on the `svg` itself keeps the author colour (the browser's
  `preserve-parent-color` default), so its contrast on the user's Canvas is not guaranteed.
- **Words and weight that survive.** Badge text, "1 selected", "Step 1 of 2", "Not sent", and `font-medium` or
  `font-semibold` on a chosen item. Weight alone is weak: a selected day and today are both bold.
- **Native elements.** `a[href]` takes LinkText, native disabled controls take GrayText, a native Input
  placeholder takes GrayText. A `<button>` styled as a link and a `div` with a role get neither.
- **Opacity.** Not touched by the mode, so `disabled:opacity-50` still dims.

None of these covers a state drawn by a fill or a shadow, which is most selected states. No new component is
needed; the first hard cell is where the mode's rules live.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| State carrier | fill, shadow, gradient, border colour, border that is transparent, glyph, text colour, weight, words, opacity, position | Switch (fill), SegmentedControl thumb (shadow), Tabs (border colour), Select option (glyph) |
| What the carrier says | selected or on, current, highlighted, focused, open, invalid, disabled, tone, emphasis, amount, edge of a part, nothing (decoration) | calendar day, nav item, menu row, drop zone, Badge, primary Button, Progress, Tooltip, icon chip |
| What sits inside the part | nothing, a glyph, one text label, other content (text, Badge, icons) | radio dot, Checkbox, calendar day, tree row |
| Mode | off, on | the user turns a contrast theme on in the middle of a session |
| Forced palette | light (Canvas white), dark (Canvas black), a custom pair | emulation gives the first two; a custom pair is not measured |
| Stored app theme | follows the palette, opposite to it | `ds-mode` dark on a light palette: chart labels at 1.16:1 |
| Tenant | default, clinic, warm | overridden by the mode: brand inputs feed tokens, and every token colour is replaced. Clinic and warm not measured |
| Interaction | rest, hover, focus-visible, pressed, disabled, read-only | hover fills are lost everywhere; native buttons get a Highlight border from the browser |
| Data | loading, empty, error, partial | Skeleton, Spinner, Progress with an unknown amount |
| Count | one series, 2 to 4 series | LineChart: one line needs no second cue, several need one each (cell 11) |
| Input method | pointer, keyboard only, screen reader | roles and names are unchanged; this graph is about what sighted people see |
| Neighbours | alone, beside a selected row, inside a clipping container | focus outline beside the current nav item |
| Reduced motion | on, off | Skeleton pulse and Spinner turn are also carriers |
| Browser | Chromium, Firefox, Safari | Safari never matches the query; Firefox has no `preserve-parent-color`. Only Chromium measured |
| Direction | LTR, RTL | not measured |

Container width and content length do not change what the mode does; left out.

## 4. States and transitions

The mode:

| from | event | to |
| --- | --- | --- |
| author colours | the user turns a contrast theme on, or the page loads with one | forced: colours replaced at paint, shadows and gradients gone, the cascade untouched |
| forced | the theme is turned off | author colours, with no reload; nothing is stored |
| forced, light palette | the user picks a dark theme | forced, dark palette; `prefers-color-scheme` follows the palette, the stored `ds-mode` does not |

Per kind of part, inside the mode:

| from | event | to |
| --- | --- | --- |
| control, off | pick, toggle, press | control, on: needs a mark other than its fill |
| control, on | pick another, toggle | control, off |
| control, on | Tab or arrow onto it | on and focused: the mark and the outline both show |
| on and focused | Tab away | control, on |
| control, on | becomes unavailable | disabled and on: reads as unavailable and still as the chosen one |
| disabled and on | becomes available | control, on |
| row | open or select it | current or selected row: needs a mark other than its fill |
| current row | open another row | row |
| option | arrow key or pointer over it | highlighted option: the one Enter acts on |
| highlighted option | arrow away, close the list | option |
| part | Tab onto it | focused: the outline, on all four edges |
| focused | Tab away | rest |
| field | open its popup | open: the field being edited stays marked, and the focus inside the popup shows its own mark |
| open | pick, Esc, outside | field |
| field | validation fails | invalid: a mark on the control, and the Field message when there is one |
| invalid | the value is fixed | field |
| part | becomes unavailable | disabled: reads as unavailable without relying on hue |
| disabled | becomes available | rest |
| bar, empty | work advances, thumb moves | bar, partly filled: fill and remainder both visible |
| bar, partly filled | work ends | bar, full, then the part that replaces it |
| region | data requested | loading: the placeholders are visible |
| loading | data arrives or fails | content, or the error text with Retry |
| tab, inactive | select it | tab, active; the others lose the mark |

Every state above already exists and has its way out; the mode adds none. What it removes today is the visible
difference between the two ends of most rows.

## 5. Distinct states

The measured rows collapse to seventeen patterns. Each sketch shows the part with author colours, as the mode
paints it today, and as the recommended option of the hard cell named would paint it; the owner has not chosen yet.
The last line names the library pieces drawn. `█` is a fill in a system colour, `░` an author fill.

### A mark with nothing inside it

```
normal       (●) Card   ( ) Cash    [░░●] on
today        ( ) Card   ( ) Cash    [   ] on
recommended  (●) Card   ( ) Cash    [██○] on
(cell 2)     RadioGroupItem, Switch: a painted fill
```

RadioGroupItem dot (the inset shadow that draws it computes to none), Switch track and thumb (also inside
SettingRow), the unread dot of NotificationCenter, the today dot of Calendar.

### A selected control with its label inside the fill

```
normal       │ Day │░Week░│ Month │   12 ░13░ 14
today        │ Day │ Week │ Month │   12  13  14
recommended  │ Day │█Week█│ Month │   12 █13█ 14
(cell 2)     SegmentedControlItem, Calendar day:
             Highlight and HighlightText
```

SegmentedControlItem and its sliding thumb, ToggleGroupItem, Calendar selected day and range ends (bold only
today), the days in the middle of a range, TimePicker slot (bold only), DateRangePicker preset, the current page of
Pagination, the pressed Slider thumb.

### A selected control that also has keyboard focus

```
normal       │ Day │░Week░│ Month │  ring and glow
today        │ Day ┃ Week ┃ Month │  outline, no fill
recommended  │ Day ┃█Week█┃ Month │  fill and outline
(cell 2)     SegmentedControlItem: the part sets its
             own outline, in Highlight
```

The normal keyboard case: SegmentedControl, Calendar and TimePicker put roving focus on the selected item, and
Pagination moves focus to the current page. Today the outline survives and the fill does not. With
`forced-color-adjust: none` on the part it is the reverse: the forced outline is off (probe), so the part that
takes the fill writes the outline itself.

### A control that is disabled and selected

```
normal       (●) Card  dimmed     │░Week░│  dimmed
today        ( ) Card  GrayText   │ Week │  GrayText
recommended  (●) Card  GrayText   │┌Week┐│ GrayText
(cell 18)    RadioGroupItem, ToggleGroupItem:
             GrayText in place of Highlight
```

A disabled RadioGroupItem, Switch, SegmentedControlItem or ToggleGroupItem that is on. Today it looks like a
disabled part that is off (measured on Switch; no demo shows the pair for the others).

### A Button whose fill is its emphasis

```
normal       [░ Save ░]   [ Cancel ]   gradient
today        [ Save ]     [ Cancel ]   the same
recommended  ┏ Save ┓     [ Cancel ]   2px border
(cell 15)    Button primary and danger
```

The primary and danger Button against secondary, outline and ghost (also AlertDialogAction against
AlertDialogCancel, and Dialog footers). The fill is emphasis, not a state: every variant comes out as the outline
button, so one primary per view cannot be seen.

### A current or selected row that holds other content

```
normal       ░▎Lab results      3 new ░
today          Lab results      3 new
recommended  █ Lab results      3 new
(cell 3)     SideNavItem, SplitListItem: a bar at
             the start of the row
```

TreeView row in single selection (its own bar is forced to Canvas), SideNavItem (also in the navigation sheet),
SplitListItem, List row in single selection (its check glyph survives, in an author colour), TableRow marked
selected with no select column.

### The highlighted option in a list or menu

```
normal       ░ Dr. Okafor         ░  ✓ Dr. Lind
today          Dr. Okafor            ✓ Dr. Lind
recommended  ┃ Dr. Okafor         ┃  ✓ Dr. Lind
(cell 5)     SelectItem: the focus outline, inside
```

SelectItem, DropdownMenuItem (default and danger), CommandPaletteItem, the option rows of Combobox, MultiSelect and
FilterBar, the active row of BarChart. In Select and DropdownMenu the row holds DOM focus and still has no
outline; in the others the highlight is `aria-activedescendant`.

### The filled portion of a bar

```
normal       ░░░░░░░░░░▒▒▒▒▒▒▒▒   60%
today                             60%
recommended  ██████████────────   60%
(cell 4)     Progress, Slider: a fill, and a rail
             with an edge
```

Progress (known and unknown amount), the FileItem progress bar, the compact Stepper bar, Slider track and range
(only its thumb paints today), the Stepper connector done against not done, the ScrollArea thumb.

### A transparent border that the mode paints

```
normal       Overview   Visits   Notes    ◜  turning
             ‾‾‾‾‾‾‾‾
today        Overview   Visits   Notes    ○  still
             ‾‾‾‾‾‾‾‾   ‾‾‾‾‾‾   ‾‾‾‾‾
recommended  Overview   Visits   Notes    ◜  turning
(cell 6)     ‾‾‾‾‾‾‾‾   TabsTrigger, Spinner
```

TabsTrigger (every tab gets the underline; the list baseline, a shadow, is gone) and Spinner (the gap closes, so
the turn cannot be seen; measured inside Button, SearchField and Combobox).

### A focus mark the mode breaks

```
normal       ╭ Upload a file ╮  ring and glow
today          Upload a file    no mark
recommended  ┏ Upload a file ┓  the outline
(cell 7)     FileUpload drop zone
```

No mark at all: the FileUpload drop zone and the month and year dropdowns of Calendar (`focusWithinRing`), and the
open trigger of Select, Combobox, MultiSelect, DatePicker and TimePicker (`openRing`). Two edges clipped:
TabsTrigger and AccordionTrigger. One edge covered by the neighbour's fill: TreeView row and SideNavItem.

### A field state carried by border colour

```
normal       ╭ A12-34 ─────╮  red border
today        ╭ A12-34 ─────╮  same as valid
recommended  ┏ A12-34 ━━━━━┓  2px border
(cell 16)    Input
```

Input, Select trigger, Checkbox and OtpInput boxes with `aria-invalid` and no Field message; the FileUpload drop
zone while a file is dragged over it.

### A status tone

```
normal       ░● Overdue░   ░● Paid░     red, green
today           Overdue       Paid      two words
recommended  ( Overdue )   ( Paid )     an edge
(cell 8)     Badge
```

Badge tones (and its pill and dot), Avatar fallback tones, the DescriptionList change line (good and bad differ
only in hidden text), the danger DropdownMenuItem, the bell count badge. Alert is weakened, not lost: its four
icons differ.

### Text whose colour is its state

```
normal       Choose a doctor ▾   muted
today        Choose a doctor ▾   reads as a value
recommended  Choose a doctor ▾   GrayText
(cell 9)     SelectTrigger placeholder
```

The placeholder of Select, Combobox, DatePicker, DateRangePicker and TimePicker triggers; a disabled SelectItem;
disabled OtpInput boxes; Calendar days outside the month (cell 9 leaves them as they are); the link variant of
Button beside plain text (NotificationCenter "Mark all as read", TreeView "Retry"; cell 17); the current Stepper
label against upcoming ones; an unread notification title (one weight step).

### A part drawn by a fill only

```
normal       Day │ Week │ Month    ▓ Saved ▓
today        Day   Week   Month      Saved
recommended  Day │ Week │ Month    ┌ Saved ┐
(cell 10)    Separator, TooltipContent: lines
             painted, surfaces edged
```

Lines: Separator, DropdownMenuSeparator, the Timeline and Stepper connectors. Surfaces: TooltipContent, the
MultiSelect chip, the TableToolbar band, the Timeline note block, the AuthLayout brand panel, the Stepper done
marker (its disc goes, the check stays). Decoration: the icon chips of EmptyState and StatePage.

### A loading placeholder

```
normal       ░░░░░░░░░░░░  ░░░░░░   pulsing
today                               blank
recommended  ┌──────────┐  ┌────┐   outlined
(cell 10)    Skeleton
```

Skeleton, and through it the loading state of Table, List, Chart, CommentThread, Timeline, Tag and
NotificationCenter. Only hidden `role="status"` text says "loading" today.

### Chart marks

```
normal       Mon ░░░░░░░░ 24    ─── A  ─── B (hues)
today        Mon          24    ─── A  ─── B (hues)
recommended  Mon ████████ 24    ─── A  ╌╌╌ B
(cell 11)    BarChart, LineChart
```

BarChart bars, legend and tooltip swatches (painted Canvas on Canvas), LineChart series and Sparkline (author hues
are kept inside `svg`, one at 2.88:1 on a white Canvas), axis text and series end labels (1.16:1 when the stored
app theme is opposite to the palette), the grid.

### Icons that carry their own colour

```
normal       ✓ primary   ▾ muted   ⚠ danger
today        ✓ primary   ▾ muted   ⚠ danger  (same)
recommended  ✓ ▾ ⚠  in the text colour around them
(cell 12)    icons of Select, List, FileItem, Toast
```

The chevron of Select and the picker triggers, the check of Combobox, FilterBar and single-selection List, the done
and error icons of FileItem, the Accordion chevron, CommandPalette item icons, TreeView icons, Toast icons, List
arrows and leading icons.

Other combinations:

- hover on a row, a day or a segment: same as the highlighted option where the library moves the highlight with the
  pointer (Select, menus, cmdk lists); elsewhere no mark, because hover is not a state and native buttons already
  get the browser's Highlight border.
- disabled Button, Input, Checkbox, Radio, Switch, Tab, Tag, List and tree rows, booked TimePicker slots: kept
  today, because GrayText or opacity carries them (see cell 9 for opacity).
- Checkbox, Select and menu item checks, MultiSelect picks, Tag selected, tree check boxes, Accordion and tree
  open or closed, sort direction, Table expand: kept, because a glyph or a rotation carries the state.
- Card, Dialog, Sheet, Popover, Toast, ContextualHelp, Table structure, List dividers, PageLayout ActionBar,
  SplitLayout panes, ButtonGroup, InputGroup, NumberInput, Field, Label, FormSection, Page: kept, because a real
  border draws the edge and words carry the rest. Only `shadow-sm` is lost.
- Link and Breadcrumb: kept, because `a[href]` takes LinkText.
- CommentThread sending and failed, FileItem done and failed, Field messages, Toast tone: kept, because words and
  icons carry them.
- Table row hover: same as decoration, because the row is not interactive.
- Avatar tone: same as status tone, and the source gives the tone no meaning.
- dark palette: same as light for every pattern, because system colours come in pairs.
- tenants: same as default by construction; not measured.
- LTR and RTL: the same rules apply to logical edges; not measured.
- reduced motion with the mode: the Skeleton pulse stops, so the outline is its only mark.

## 6. Hard cells

Six probes (an inline page in Playwright's Chromium, `forcedColors: 'active'`, light and dark) decide several
cells:

- A system colour written by the author is kept without `forced-color-adjust: none`: as a background, a text
  colour, a border colour and through a remapped token (`Highlight` measured as rgba(5,0,73,0.8) light,
  rgba(0,230,255,0.8) dark). `color-mix()` with a system colour is replaced.
- Chromium paints a Canvas plate behind text. With `background: Highlight; color: HighlightText` and the default
  adjust, 44.7% of the box was Canvas and no text pixel differed from it: the label was invisible. With
  `forced-color-adjust: none` the same box was 80.3% Highlight with 11.9% text pixels. So a system-colour fill
  works as it is under nothing or a glyph, and needs `none` under text.
- An `svg` with its own colour keeps it. `forced-color-adjust: auto` on the `svg` gives CanvasText even on a
  Highlight parent; `color: inherit` on the `svg` gives the parent's used colour (CanvasText on Canvas,
  HighlightText on Highlight).
- `forced-color-adjust: none` switches off everything the mode forces on the part, not only its colours. A focused
  button with `none` and a Highlight background computes `outline: 2px solid rgba(0,0,0,0)` (the same button with
  the default adjust computes the Highlight colour), its author ring shadow and gradient come back, and a disabled
  one no longer computes GrayText. With `outline-color: Highlight; box-shadow: none; background-image: none`
  written on it, the outline computes Highlight and the other two compute none.
- A utility marked important beats an unlayered rule: against `background-color` and `color` set `!important`
  inside `@layer utilities`, the block's `Highlight` and `HighlightText` lost, with and without `!important` of
  their own. Against the same utility without the flag they won.
- A `currentColor` glyph on a `CanvasText` fill takes the forced text colour and disappears (fill and stroke both
  rgb(0,0,0) light, rgb(255,255,255) dark). With `color: Canvas` on the part the stroke computes Canvas.

The cells share one vocabulary, so that each system colour means one thing: Highlight with HighlightText is
"selected or on"; the Highlight outline is "focus, or the option Enter acts on"; GrayText is "not available, or not
a value" (a disabled part, a placeholder, a Skeleton) and the one secondary line, the chart grid; CanvasText is
every edge, line and amount.

### 1. Where the rules live

Hard because the state classes sit in about 45 component files, while the mode needs one consistent vocabulary.

- a. `forced-colors:` utilities in each component, beside the class they repair.
  ```
  switch.tsx  'data-[state=checked]:bg-primary
               forced-colors:data-[state=checked]:bg-[Highlight]'
  ```
  Cost: each one must repeat its state variant or it loses to the state class; about 45 files of bracket values;
  the vocabulary is spread out, so two components can drift apart, which is what the focus look suffered from.
- b. One block in `theme.css`, `@media (forced-colors: active)`, keyed on `data-slot` and the state attribute,
  beside the reduced-motion block; the focus helpers stay in `focus.ts`.
  ```
  theme.css   @media (forced-colors: active) {
                [data-slot=switch][data-state=checked] { … }
  ```
  Cost: the rule is far from the component, so a test must tie each selector to a slot that exists. Parts the rules
  must reach that have no `data-slot` or carry their state only in classes gain one: Button (`data-variant`,
  cell 15), Slider track, range and thumb, TimePicker slot, Stepper marker and connector (with their state), the
  NotificationCenter unread dot and bell badge, the RadioGroup indicator, the ScrollArea thumb, the Timeline
  connector, the Chart legend and tooltip swatches, and the Calendar day in the middle of a range. The option rows
  of Combobox, MultiSelect, FilterBar and CommandPalette and the other Calendar days are reached through cmdk's and
  react-day-picker's own attributes. That is about a dozen component files besides `theme.css` and `focus.ts`. A
  utility marked important still beats the block (probe); `calendar.tsx:94` holds the only ones, on the
  range-middle day, and loses its `!` flags in the first change (that style then wins over `selected` by its
  selector). A product cannot restyle the mode from `className`.
- c. Remap the colour tokens to system colours in the mode (`--primary: Highlight`, as React Aria's starter does).
  ```
  theme.css   @media (forced-colors: active) {
                :root { --primary: Highlight; --primary-fg: HighlightText; … }
  ```
  Cost: tokens name looks, not meanings: `surface-2` is the highlighted option, a chip, a toolbar band and a
  disabled field; `primary` under a label hits the text plate (probe); `text-primary` becomes Highlight text on
  Canvas, which is not a guaranteed pair; opacity modifiers use `color-mix()`, which is replaced; it also changes
  product markup that uses the tokens.

Recommendation: b. One place holds the whole vocabulary, the block sits outside the Tailwind layers so it beats
every utility that is not marked important without repeating state variants, and the library already handles a
user preference this way.

### 2. A selected control: a mark with nothing inside, or a label inside the fill

Hard because the fill is the state, and under a label the obvious repair hides the label.

- a. Highlight fill. With nothing or a glyph inside, the system colour alone (Radio dot, Switch track with a
  HighlightText thumb, and a CanvasText thumb on the off track). With a label inside, Highlight and HighlightText
  with `forced-color-adjust: none` on that one part, and the same rule sets `outline-color: Highlight` on
  `:focus-visible`, `background-image: none` and `box-shadow: none`.
  ```
  (●) Card    [██○] on    │█Week█│   █13█   ┃█Week█┃ focused
  ```
  Cost: `none` switches off everything the mode does for that part (probe): the focus outline turns transparent
  and the part's own ring shadow and gradient return, so the three declarations above are required; the browser's
  hover border and GrayText stop too, so a selected part shows no hover change and a disabled one leaves `none`
  (cell 18). `none` is inherited, so everything inside the part must be a system colour (a label and an icon that
  follows it are; a Badge would not be); the text plate is off for that part; the Radio dot must become a painted
  part.
- b. A 2px CanvasText border on the selected control, text left forced.
  ```
  ( ) Card    [   ] on    ┃ Week ┃    13    ┃ Save ┃
  ```
  Cost: every button already has a 1px border in the mode, so selected is 1px against 2px, the difference measured
  as "weakened" on the Stepper marker; it reads like the focus outline and like the browser's hover border; Radio
  and Switch still show nothing inside.
- c. A check glyph beside the label.
  ```
  │ Day │✓Week │ Month │    ✓13
  ```
  Cost: changes the width of segments, has no room in a day cell, and is a second design that exists in one mode.

Recommendation: a, as React Spectrum, React Aria and Fluent do. It covers RadioGroupItem, Switch,
SegmentedControlItem (the fill moves to the item; the sliding thumb is not painted), ToggleGroupItem, Calendar
selected day and range ends, TimePicker slot, DateRangePicker preset, the current page of Pagination and the
pressed Slider thumb. Days in the middle of a range take the same fill, so a range reads as one band; the block can
repaint them only once `calendar.tsx:94` has lost its `!` flags (cell 1). Marks that are not a selection (unread
dot, today dot) are painted CanvasText, or HighlightText when they sit on the fill. Button variants are cell 15.

### 3. A current or selected row that holds other content

Hard because these rows hold product content (a Badge, a meta line, icons, a link colour), so opting the row out
of the mode opts all of that out too.

- a. The same Highlight fill with `forced-color-adjust: none` on the row.
  ```
  █ Lab results         3 new █
  ```
  Cost: every descendant keeps its author colour on Highlight: muted meta text, Badge tones, icon classes, LinkText.
  Each needs its own system colour, including content the library does not own.
- b. A bar at the start of the row in Highlight, about 4px, with the row's soft fill made transparent; text stays
  forced.
  ```
  ┃ Lab results         3 new
  ```
  Cost: one narrow mark; Highlight against Canvas is not one of the guaranteed pairs (CSS Color 4), so its contrast
  rests on the user's theme; a new mark for SideNavItem, SplitListItem, List and Table (TreeView already draws it).
- c. A 2px outline around the row.
  ```
  ┏ Lab results         3 new ┓
  ```
  Cost: it is the focus mark; a focused row beside the current row shows two of them.

Recommendation: b, on TreeView single selection, SideNavItem, SplitListItem, single-selection List and a selected
TableRow. Making the soft fill transparent also returns the focus-outline edge that the fill covers today
(measured on AppShell by removing the neighbour's background).

### 4. The filled portion of Progress and Slider

Hard because both the fill and the track are fills, and the amount is the gap between them.

- a. Rail with a 1px CanvasText outline, fill in Highlight (Fluent, React Aria).
  ```
  ┌████████████────────┐   Highlight fill
  ```
  Cost: spends the "selected" colour on an amount; Highlight on Canvas is not a guaranteed pair.
- b. Rail with a 1px CanvasText outline, fill in CanvasText (Material Web, Carbon).
  ```
  ┌████████████────────┐   CanvasText fill
  ```
  Cost: the bar is one colour, so it does not stand out from borders around it.
- c. Fill in CanvasText, no rail.
  ```
   ████████████
  ```
  Cost: 0%, the unknown amount and "of how much" cannot be read.

Recommendation: b. Canvas with CanvasText is the pair the platform guarantees, and an amount is not a selection.
An outline, not a border, so the 6px bar keeps its height, and drawn inside the rail (offset -1px), so a clipping
parent cannot cut it as it cuts the focus outline in cell 7. Same for the FileItem bar, the compact Stepper bar,
the Slider rail and range, and the unknown amount (the moving piece is the fill). The Stepper connector and the
ScrollArea thumb are painted CanvasText; a done connector is not told from an open one, because the markers beside
it carry that.

### 5. The highlighted option against the selected option

Hard because a list has two states at once: the option Enter will act on, and the option already chosen.

- a. Highlighted: Highlight and HighlightText fill with `forced-color-adjust: none` (Fluent, React Aria, native
  Windows menus). Selected: the check glyph and weight, as today.
  ```
  █ Dr. Okafor        █
    Dr. Lind        ✓
  ```
  Cost: option rows hold icons with their own colour, shortcut hints, descriptions and the check; all need system
  colours. It also uses the "selected" colour for a state that is not selection.
- b. Highlighted: the 2px Highlight outline, drawn inside the row (Carbon). Selected: the check glyph and weight.
  ```
  ┏ Dr. Okafor        ┓
    Dr. Lind        ✓
  ```
  Cost: in Combobox, MultiSelect, FilterBar and CommandPalette the search field keeps its own outline, so two
  outlines show, as the focus graph already accepts for an open field. The rule must name the highlighted state
  (`data-highlighted`, `data-selected=true`) and set the outline style itself, because `outline-none` on the row
  turns it off (verifier's note on OVL-9).
- c. A marker glyph at the start of the highlighted row.
  ```
  ▸ Dr. Okafor
    Dr. Lind        ✓
  ```
  Cost: every row reserves the space; a new part in six components.

Recommendation: b. It is the library's one focus mark, it needs nothing from the row's content, and it keeps
Highlight fill for "chosen". Covers SelectItem, DropdownMenuItem, CommandPaletteItem, the rows of Combobox,
MultiSelect and FilterBar, and the active row of BarChart.

### 6. Transparent borders that the mode paints: Tabs and Spinner

Hard because the mode makes an invisible border visible, so the cue is destroyed by a mark being added.

- a. Give the border that must stay unseen the Canvas colour (probe: an author `Canvas` border is kept). The
  inactive tab underline is Canvas and the active one Highlight; the Spinner's end side is Canvas.
  ```
  Overview   Visits   Notes        ◜
  ‾‾‾‾‾‾‾‾
  ```
  Cost: on a surface that is not Canvas (a Highlight fill, or a button face a real theme colours differently) the
  Spinner's gap shows as a Canvas notch, still a gap; the tabs list loses its baseline unless it gets a 1px
  CanvasText border.
- b. Change the shape, not the colour: the active tab's underline grows to 4px; the Spinner ring becomes dotted.
  ```
  Overview   Visits   Notes        ◌
  ▀▀▀▀▀▀▀▀   ‾‾‾‾‾‾   ‾‾‾‾‾
  ```
  Cost: every tab keeps an underline, so the active one is thick against thin; a different spinner in one mode.
- c. Treat the active tab as a selected control (cell 2a fill) and leave the Spinner still.
  ```
  █Overview█  Visits   Notes       ○
  ```
  Cost: tabs stop looking like tabs; a loading Button shows a ring that does not seem to move.

Recommendation: a, with a 1px CanvasText baseline on the tabs list. It gives back the cue the mode destroyed and
keeps the shape of both parts, so there is nothing new to learn. Spinner motion was judged from computed borders
and still images, not measured in motion.

### 7. Focus marks the mode breaks

Hard because the focus graph promised one mark everywhere, and three of its helpers do not keep it here.

- a. Repair in `focus.ts`: `focusWithinRing` gets the same transparent outline as `focusRing`; `focusRingInset`
  draws its outline inside the part in this mode (a negative offset), so a clipping container cannot cut it; the
  open trigger gets no mark, because the popup's edge and the focus inside it show what is being edited.
  ```
  ┏ Upload a file ┓    │┃Overview┃ Visits │
  ```
  Cost: sets aside, in this mode, the focus graph's decision 2a ("open field triggers keep the look while open",
  confirmed 2026-12-01), for the cost its 2b was rejected for: after a pointer click that leaves focus in the
  popup, nothing on screen shows focus.
- b. As a, and `openRing` gets the outline too, under the condition it already has (`focus.ts:15`): the open
  trigger keeps it until a part inside the popup shows keyboard focus.
  ```
  ┏ Pick a date  ┓
   ┌ January  12  ┐   (opened by pointer)
  ```
  Cost: one mark at a time in the pickers, but two in Select (the trigger and the highlighted row of cell 5b),
  whose rows hold focus outside a `popover-content`; the focus graph accepted two marks for an open field.
- c. Leave the helpers; raise the focused part above its neighbours and stop the containers clipping.
  ```
  │ Overview  Visits │   (list no longer clips)
  ```
  Cost: Tabs must clip to scroll; does nothing for the two helpers with no outline.

Recommendation: b. It keeps the focus graph's decision 2a in this mode as well, and `focus.test.ts` then checks
all four helpers, not two.

### 8. Status tones

Hard because a contrast theme has no red or green, and no reference system read keeps a status hue (Spectrum 2 and
Fluent badges have no rule for the mode at all; Carbon adds only an edge).

- a. Words carry the tone, and the part gets back its shape. Badge and the bell count get a 1px edge; the hidden
  "better" and "worse" of the DescriptionList change line are shown; the danger menu item and the Avatar tone are
  accepted as lost.
  ```
  ( Overdue )   ↑ 3 from last week, worse
  ```
  Cost: tone is read, not seen at a glance; the change line grows by a word in this mode; a destructive menu item
  is told only by its words and its place after the separator.
- b. A glyph per tone, as Alert and Toast have, on Badge and on the change line; the bell count gets its edge.
  ```
  ( ⚠ Overdue )   ( ✓ Paid )
  ```
  Cost: every Badge grows, in this mode only (a second design) or in all modes (a redesign of Badge).
- c. Map danger to a system colour, as React Aria's starter does with LinkText: the danger Badge, the bell count, a
  bad change and the danger menu item.
  ```
  Overdue   (in the link colour)
  ```
  Cost: it reads as a link, and success, warning and info still have nothing.

Recommendation: a. Badge's own rule already says the status is read from its words, and no reference keeps a hue.
The invalid control is cell 16.

### 9. Text whose colour is its state, and opacity on disabled parts

Hard because "muted" means four things (placeholder, disabled, outside the month, secondary) and the mode makes
all text one colour.

- a. GrayText for "not available or not a value": trigger placeholders, disabled options and menu items, disabled
  OtpInput boxes. Opacity goes back to 1 where GrayText paints the whole part (a control or an option with one
  label), as Fluent and Material Web do; a disabled row that holds other content (tree, List) keeps its opacity.
  Days outside the month stay CanvasText: they can be picked (`showOutsideDays`, `calendar.tsx:56`), and in
  GrayText they would look like disabled days.
  ```
  Choose a doctor ▾ (GrayText)     29  30   1   2
  ```
  Cost: a placeholder and a disabled field look alike, as natively; a day outside the month looks like a day in
  it, so only its place in the grid and the caption say which month it belongs to.
- b. GrayText for disabled only; placeholders stay CanvasText.
  ```
  Choose a doctor ▾ (as a value)
  ```
  Cost: "Choose a doctor" still reads as a chosen value, the measured loss.
- c. Leave it: opacity dims what it dims today.
  ```
  Choose a doctor ▾     on leave (no mark)
  ```
  Cost: disabled SelectItem and OtpInput stay unmarked; GrayText at 50% opacity may be too faint on real themes
  (Fluent's reason for opacity 1; not measured).

Recommendation: a. The OtpInput boxes miss the browser's own GrayText because the `<input>` has no `type`
(`otp-input.tsx:133`; a probe showed a type-less disabled input computing CanvasText), so that one may be fixed at
its root. Secondary text, the Stepper's upcoming label and the unread title stay as they are: weight, the marker
and the unread dot carry them. The link-style Button is cell 17.

### 10. Skeleton and other parts drawn by a fill only

Hard because these parts have no state to repair, only a shape, and an edge on everything turns a calm screen
into a grid of boxes.

- a. By kind. Lines (Separator, menu separator, Timeline and Stepper connectors) are painted CanvasText. Surfaces
  that hold content (Tooltip, MultiSelect chip, TableToolbar band, Timeline note, AuthLayout brand panel, the
  Stepper done marker) get a 1px CanvasText edge. Skeleton gets a 1px GrayText outline, drawn inside (offset
  -1px) so a clipping parent cannot cut it, and keeps its pulse. Decoration (the icon chips of EmptyState and
  StatePage, Table row hover) gets nothing.
  ```
  Day │ Week    ┌ Saved ┐    ┌──────┐ ┌───┐
  ```
  Cost: a loading Table is rows of small outlined boxes; under reduced motion they do not pulse.
- b. As a, but Skeleton is replaced by its consumer's status text, shown visibly ("Loading notifications").
  ```
  Day │ Week    ┌ Saved ┐    Loading…
  ```
  Cost: the layout jumps when content arrives, which Skeleton exists to prevent; each consumer shows its hidden
  text in one mode.
- c. A 1px edge on every part that has a fill.
  ```
  ┌Day┐│┌Week┐  ┌ Saved ┐   ┌──────┐
  ```
  Cost: boxes around decoration; nested edges.

Recommendation: a. It repairs what separates or holds content and leaves decoration alone, which is what keeps the
screen from becoming a grid of boxes. The Stepper done marker gets a ring, not a CanvasText disc: on a disc its
check takes the same colour and disappears (probe), while in a ring it stays as it is, like the other markers.

### 11. Chart

Hard because series are told apart by hue only, half the chart is HTML (forced) and half is SVG (not forced).

- a. System colours and a second cue. Bars and a single line in CanvasText; axis text and end labels follow the
  text colour; the grid in GrayText; with several series each line gets its own dash pattern, the legend and
  tooltip swatches show that pattern, and the end labels stay.
  ```
  Mon ████████ 24     ─── A   ╌╌╌ B   ┄┄┄ C
  ```
  Cost: dash patterns for up to 4 series are a new design; dashes on a line with gaps (`null` values) need care.
- b. Keep the author hues, fix only what is invisible: bars CanvasText, text in the text colour, swatches opted
  out of the mode so they keep their hue.
  ```
  Mon ████████ 24     ─── A   ─── B   (two hues)
  ```
  Cost: one series measured 2.88:1 on a white Canvas, and a stored app theme opposite to the palette lowers the
  others; hue is exactly what these users replaced.
- c. Show the Table view first in this mode; bars in CanvasText.
  ```
  Mon ████████ 24     Chart | [Table]
  ```
  Cost: the shape over time, the reason for a line chart, is one click away.

Recommendation: a. Hue is what these users replaced, so a series needs a cue that is not hue, and the chart's own
rule caps it at four series. Not measured: series 3 to 8, and a bar chart with negative values.

### 12. Icons that carry their own colour

Hard because the browser leaves `svg` colours alone, so these icons keep a theme colour on the user's Canvas, and
drop under 3:1 when the stored app theme is opposite to the palette (List check 2.7:1, arrows 2.48:1).

- a. One rule in the block: an icon inside a library part takes the text colour around it (probe: `color: inherit`
  on the `svg` gives CanvasText on Canvas and HighlightText on Highlight).
  ```
  ✓ ▾ ⚠   in CanvasText
  ```
  Cost: Toast and FileItem icons lose their hue; their shapes differ (check, triangle, circle, info), so the tone
  is still told.
- b. Move each colour class from the `svg` to a wrapper, as EmptyState does (measured: forced).
  ```
  <span text-fg-muted> ▾ </span>
  ```
  Cost: about ten components change markup for one mode.
- c. Leave them.
  ```
  ✓ primary   ▾ muted
  ```
  Cost: contrast depends on the user's theme; measured 4.57 to 8.98:1 only on pure white or black.

Recommendation: a. One rule covers about ten components with no markup change, and the icon then follows whatever
its part becomes, a Highlight fill included. Chart marks are excluded; cell 11 owns them. With a here and in
cell 11 the stored app theme (`ds-mode`) is left alone in the mode: once icons and chart text follow system
colours, a stored theme opposite to the palette no longer matters.

### 13. What the lint plugin must allow

Hard because the plugin forbids bracket values and restyling, and a system colour has no token.

- a. Allow nothing new. The mode's rules live in `theme.css` (cell 1b), which the plugin does not read, and
  products get them through the components. On a product's own element `forced-colors:` with a token,
  `outline-hidden` and `forced-color-adjust-none` are already clean (run result); on a library component they warn
  under `no-restyle`, which is right.
  ```
  <div className="forced-colors:border …">   clean
  <Badge className="forced-colors:…">        warns
  ```
  Cost: the one way a product can write a system colour on its own element today is an inline style
  (`style={{ background: 'Highlight' }}` passes `no-raw-color`, `no-raw-color.mjs:12-14` and `:44-45`), and that
  applies in every mode, not only this one.
- b. Add system-colour tokens (`--color-highlight`, `--color-gray-text`, …); `tokens.mjs` reads them with no rule
  change.
  ```
  forced-colors:bg-highlight                 clean
  ```
  Cost: five or more names in the token list that only mean something in one mode, and an invitation to design a
  second look.
- c. Let `no-arbitrary-value` accept a bracket that holds a system colour keyword.
  ```
  forced-colors:bg-[Highlight]               clean
  ```
  Cost: the first exception to "never `[...]`", and a list of keywords to maintain.

Recommendation: a, with one line added to the generated rules ("state is never carried by a fill or a shadow
alone; a custom part gets a real border and `focusRing`, not a system colour"), and `no-raw-color` reporting system
colour keywords in a style object, because there they are raw colours in normal mode too. b when a product asks.
The plugin does not run on the library's own source, so it does not constrain cell 1.

### 14. How it is tested

Hard because jsdom has no media queries, axe 4.14 has no rule for the mode (and its contrast rule is wrong in
it), and emulation shows one palette.

- a. A Playwright spec with `forcedColors: 'active'`, light and dark, on the component pages. A sentinel in the
  page gives each system colour (Highlight, HighlightText, CanvasText, GrayText, Canvas) and proves the palette is
  applied before each read. Every assertion names an expected value, not a difference: the fill, outline colour or
  border colour that carries the state equals the sentinel's colour and differs from the colour behind it (a
  focused and selected segment: background and outline colour both equal Highlight). Where computed styles cannot
  see, it samples pixels of an element screenshot kept inside the viewport: the four edges of a focus outline
  (Tabs, Accordion, TreeView, SideNav) and the label pixels on a Highlight fill. Each assertion must fail on
  today's build for its measured row before the fix. A state no demo shows (disabled and selected, RadioGroup
  invalid, a disabled menu item) gains a demo on its component's page; no page is added.
  ```
  e2e/forced-colors.spec.ts   segment on: fill = Highlight
  ```
  Cost: one more browser pass in CI; pixel samples break when a demo's layout moves; computed style reports the
  author's `text-decoration-color`, so the underline of cell 17 is a pixel sample too.
- b. Unit tests only: every selector of the block names a `data-slot` that exists, and the focus helpers keep
  their outline.
  ```
  forced-colors.test.ts       [data-slot=switch] exists
  ```
  Cost: proves the rules are attached, not that anything is visible; selectors keyed on cmdk's and
  react-day-picker's attributes name no slot, so the test cannot tie those down and only the spec guards them.
- c. Both.
  ```
  spec: it paints     unit: it is still attached
  ```
  Cost: two places to update when a part is renamed.

Recommendation: c. A new spec file with `test.use`, not a second Playwright project, which would repeat the axe
sweep for nothing. `fullPage` screenshots and elements taller than the viewport are not used: in the sweeps the
first painted normal colours and the second dropped the palette, which the sentinel catches. A person checks once
on Windows before release; that is not automated.

### 15. Primary and danger Button

Hard because the fill carries emphasis, not a state, and the one fill the mode offers already means "selected".

- a. Highlight and HighlightText with `forced-color-adjust: none`, as Fluent's accent button.
  ```
  ┃█ Save █┃   [ Cancel ]
  ```
  Cost: breaks the vocabulary: a primary Button, a pressed ToggleGroupItem and the current page of Pagination look
  the same, and AlertDialog's destructive action looks like a primary one. All the costs of `none` in cell 2a, and
  the hover and disabled looks written by hand (Fluent swaps the pair on hover and sets GrayText itself).
- b. A 2px ButtonText border on primary and danger; text, hover border, GrayText and focus outline stay the
  browser's.
  ```
  ┏ Save ┓     [ Cancel ]
  ```
  Cost: 1px against 2px, the difference measured as "weakened" on the Stepper marker; primary and danger look
  alike; the button grows by 1px on each side unless its padding gives that back.
- c. Accept the loss: every variant is an outlined button, and order and words carry the rest.
  ```
  [ Save ]     [ Cancel ]
  ```
  Cost: one primary per view cannot be seen; a destructive action is told only by its label and its position.

Recommendation: b. Emphasis is not a state, so it stays out of the "selected" colour, and without `none` the
browser's own focus, hover and disabled looks keep working. a and b both need `data-variant` on Button (cell 1).

### 16. An invalid control with no message, and a drop zone with a file over it

Hard because both states are a border colour, and every control already has a 1px border in the mode.

- a. A 2px CanvasText border on the `aria-invalid` control; the drop zone's dashed border turns solid and 2px.
  ```
  ┏ A12-34 ━━━━━┓     ┏ Drop the file ┓
  ```
  Cost: 1px against 2px, the difference measured as "weakened" on the Stepper marker; it reads like the focus
  outline and like the browser's hover border; the inside of the control shrinks by 1px on each side unless its
  padding gives that back.
- b. A change of style, not weight: a 3px double border on the invalid control; the drop zone turns from dashed
  to solid.
  ```
  ╔ A12-34 ═════╗     ┌ Drop the file ┐
  ```
  Cost: 2px less inside on each side, tight in the Checkbox and the OtpInput boxes; a border style the library
  uses nowhere else.
- c. The error icon of the Field message inside the control, at its end; the drop zone as in b.
  ```
  ╭ A12-34    ⓧ ╮     ┌ Drop the file ┐
  ```
  Cost: a new part in Input, Select trigger and OtpInput, with no room in a Checkbox; a second design in one mode,
  or a redesign in all.

Recommendation: a. The form pattern always puts the error text under the field, and that message keeps its icon
and words, so this mark is the fallback for a control used without Field, and a adds no part.

### 17. The link-style Button at rest

Hard because it is a `<button>`, so it gets no LinkText, and its colour was all that set it apart from the text
beside it (measured as identical to a plain label in NotificationCenter).

- a. Underlined at rest in this mode (the mode forces only the colour of a text decoration).
  ```
  Mark all as read
  ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾
  ```
  Cost: hover no longer adds anything; it differs from normal mode, where the underline comes on hover.
- b. LinkText, written by the author.
  ```
  Mark all as read   (in the link colour)
  ```
  Cost: it then looks like a Link, which goes somewhere, while this one acts; the Button rule keeps the two apart.
- c. Leave it: weight 500, underline on hover.
  ```
  Mark all as read   (as text)
  ```
  Cost: nothing says it can be pressed, the measured loss.

Recommendation: a. An underline is a mark the mode leaves alone, and LinkText stays for real links. Not measured:
whether the underline's colour is forced at paint (computed style reports the author colour).

### 18. A control that is disabled and selected

Hard because the two states want different colours on the same part, and the references agree only for marks.

- a. GrayText in place of Highlight. A mark is filled GrayText (Radio dot, Switch track), as Fluent's Radio and
  Material Web's Checkbox do. A labelled control leaves `forced-color-adjust: none`, so the browser's GrayText
  label returns, and gets a 1px GrayText edge drawn inside.
  ```
  (●) Card  GrayText     │ Day │┌Week┐│ Month │
  ```
  Cost: on a labelled control "selected" is a thin edge, weaker than the fill it replaces; no reference shows that
  case.
- b. Keep the Highlight fill and dim it with the opacity the part already has.
  ```
  (●) Card  dimmed       │ Day │▒Week▒│ Month │
  ```
  Cost: disabled is then opacity alone, against cell 9; Highlight at 50% may be too faint on real themes (Fluent's
  reason for opacity 1; not measured).
- c. A GrayText fill with a Canvas label.
  ```
  (●) Card  GrayText     │ Day │█Week█│ Month │
  ```
  Cost: CSS Color 4 expects GrayText to be readable over a background, not a background under text; keeps `none`
  and its costs on a disabled part.

Recommendation: a. GrayText keeps its one meaning and says "unavailable" first, and the mark or the edge still
says which one is chosen. Not measured: only Switch has a demo of the pair.

### 19. Order and size of the work

Hard because the repair touches most components, and two findings (GAPS-1 high, OVL-9 low) wait on part of it.

- a. One change.
  ```
  [ everything ]
  ```
  Cost: one review of about 45 components and a chart redesign; the high finding waits for the chart.
- b. Three changes. First: the block, the focus helpers, the spec, and every lost state of a control (cells 1 to
  7, 13 to 15 and 18), which closes both findings. Second: tones, text, edges, Skeleton and icons (cells 8 to 10,
  12, 16 and 17). Third: Chart (cell 11).
  ```
  [ states ] → [ parts ] → [ chart ]
  ```
  Cost: between the first and second release the mode is half repaired.
- c. One change per component.
  ```
  [ radio ] [ switch ] [ tabs ] …
  ```
  Cost: the vocabulary is decided piecemeal, and the block is edited by 45 changes.

Recommendation: b. The first change settles the vocabulary and closes both findings, and the chart, the largest
unknown, does not hold them up.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-23. Each line ends with the loss its answer accepts.

1. Where do the rules live? One block in `theme.css` keyed on `data-slot` and the state attribute, focus helpers
   in `focus.ts`. Decided: 1b. Accepts: about a dozen components gain a slot or an attribute, and `calendar.tsx:94` loses
   its `!` flags.
2. How is a selected control shown? Highlight fill; under a label, Highlight and HighlightText with
   `forced-color-adjust: none` on that part, which then sets its own Highlight focus outline. Decided: 2a. Accepts: a
   selected part shows no hover change.
3. How is a current or selected row shown? A Highlight bar at the start of the row, soft fill transparent. Decided: 3b.
   Accepts: hover on a row that is not a button stays unmarked.
4. Progress and Slider? A rail with a 1px CanvasText outline drawn inside and a CanvasText fill. Decided: 4b. Accepts: a
   done Stepper connector is not told from an open one.
5. Highlighted against selected option? The focus outline inside the highlighted row; the check stays for
   selected. Decided: 5b. Accepts: two outlines while a list with a search field is open.
6. Tabs and Spinner? The unseen border takes the Canvas colour; active tab underline in Highlight; a baseline on
   the tabs list. Decided: 6a. Accepts: on a fill that is not Canvas the Spinner's gap is a Canvas notch.
7. Broken focus marks? All four helpers keep an outline, inset ones draw it inside, and the open trigger keeps
   its outline until a part inside the popup shows keyboard focus, as focus decision 2a asks. Decided: 7b. Accepts: two
   outlines in an open Select.
8. Status tones? Words carry tone, Badge and the bell count get an edge, the hidden "better" and "worse" show.
   Decided: 8a. Accepts: the danger menu item and the Avatar tone stay lost.
9. Muted text and disabled? GrayText for "not available or not a value", opacity 1 where it paints the whole
   part, days outside the month left as they are. Decided: 9a. Accepts: a placeholder looks like a disabled field, and an
   outside day is told by its place only.
10. Skeleton and fill-only parts? Lines painted, content surfaces edged, Skeleton outlined in GrayText,
    decoration left. Decided: 10a. Accepts: a loading Table is rows of small boxes.
11. Chart? System colours, a dash pattern per series, swatches that show it. Decided: 11a. Accepts: series hues are given
    up.
12. Icons with their own colour? One rule makes them follow the text around them, and the stored `ds-mode` is
    left alone. Decided: 12a. Accepts: Toast and FileItem icons lose their hue.
13. Lint plugin? Nothing new allowed; one line in the generated rules, and `no-raw-color` reports system colour
    keywords in a style object. Decided: 13a. Accepts: a product cannot write a system colour on its own element.
14. Tests? A forced-colors Playwright spec that asserts expected system colours against a sentinel and samples
    pixels where computed styles cannot see, plus a unit test that ties the block to the slots; a state with no
    demo gains one on its component's page. Decided: 14c. Accepts: real Windows themes are checked by a person, once.
15. Primary and danger Button? A 2px ButtonText border. Decided: 15b. Accepts: the difference from other buttons is 1px,
    and primary and danger look alike.
16. An invalid control with no message, and a drop zone with a file over it? A 2px border; the drop zone's
    border also turns solid. Decided: 16a. Accepts: the difference from a valid control is 1px.
17. Link-style Button at rest? Underlined. Decided: 17a. Accepts: hover adds nothing.
18. Disabled and selected? GrayText in place of Highlight: a GrayText fill on a mark, a thin GrayText edge on a
    labelled control. Decided: 18a. Accepts: "selected" is weaker than on an enabled control.
19. Order? Three changes: states, then parts, then chart. Decided: 19b. Accepts: between the first and the second the mode
    is half repaired.

Assumptions, confirmed with the decisions on 2026-12-23:

- Highlight against Canvas has enough contrast on real contrast themes to serve as a bar, an underline and a
  fill's edge. CSS Color 4 does not guarantee that pair. Assumed.
- Real Windows contrast themes, Edge and Firefox behave like Playwright's Chromium emulation for the probe
  results (author system colours kept, the text plate, `color: inherit` on `svg`, what `none` switches off).
  Assumed; none was run there.
- `Highlight` and `HighlightText` are used, never `SelectedItem`: the emulation did not map `SelectedItem` to the
  palette, and Microsoft's keyword table does not list it. Assumed correct on Windows.
- Firefox, which lacks `preserve-parent-color`, needs no extra rule. Assumed, and since found wrong under emulation
  (2026-12-25): it leaves the focus outline, a disabled accordion title and a disabled checkbox or radio edge as
  authored, so those colours are named, and it forces chart-mark SVG colours.
- Clinic and warm tenants and right-to-left look the same as measured, because tenants only feed the tokens the
  mode replaces and the rules use logical edges. Assumed.
- The parts listed as not driven by the sweeps follow their pattern: RadioGroup invalid, Switch and OtpInput
  loading, a two-thumb Slider, a disabled DropdownMenuItem and CommandPalette item, MultiSelect "+N more", the
  DateRangePicker hover preview, chart series 3 to 8. Assumed.
- Avatar tone carries no meaning, so losing it is acceptable. Assumed.
- The rule line for products reaches `AGENTS.md` through the showcase build, not by hand. Assumed.
- The first change ships as the next minor release after 0.5.1. Assumed.
