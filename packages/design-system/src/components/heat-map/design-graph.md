# Design graph: heat map

## 1. Job
People who plan a week or a space see at a glance where a quantity gathers, by day and hour or by place on a drawing,
then read the exact number of any cell. Places (no screen has such data or a drawing yet):
- `apps/showcase/src/examples/today/today-example.tsx`: "Appointments by day and hour", a full-width Card (assumed).
- `apps/showcase/src/layouts/dashboard-page.tsx`: "Orders by weekday and hour", this week against last week (assumed).
- `apps/showcase/src/examples/today/today-example.tsx`: "Where people wait", over the floor plan (assumed).

## 2. Existing pieces
- `BarChart`, `LineChart`: fit partly. Loading, error with Retry, empty and the Chart | Table switch fit as they are;
  the readout, the keys and the skeleton need extending (hard cell 1). Their marks do not fit: 7 days by 24 hours is 7
  lines, over LineChart's limit of 4, or 168 bars, over BarChart's "about 12".
- `Table`: fits partly. It is the honest second view: every value as text. As the map itself it is at least 560px wide,
  its rows are about 44px high, and it has no steps of colour, no legend and no place for a drawing.
- `Calendar`: wrong; its grid is for picking dates. Its keyboard pattern (one Tab stop, arrows in two directions) fits.
- `Meter`: wrong; one share of a known whole. Its rule for unknown fits: "Never pass 0 for unknown".
- `Tooltip`, `Sparkline`, `Badge`, `DescriptionList`: wrong; an icon's label, one series, a status colour, and pairs.
- `Skeleton`, `EmptyState`, `SegmentedControl`, `Card`: fit as they are, for the states and the frame.
- Two fit partly, so the first hard cell is "a new piece, a chart kind or a Table with a rule".

## 3. Dimensions
| dimension | values | example |
| --- | --- | --- |
| Content | labels short, long, German; none visible (over a drawing) | "Mon"; "Behandlungsraum 3 (Erdgeschoss)" |
| Count | 2 by 2, typical, 7 by 24; one map or two | a week by the hour |
| Value | zero, typical, highest, none, all equal, all zero, only one cell, one far above the rest | |
| Number | very small, very large, by locale; printed or not, and they fit or not | 0.002; "1,3 Mio." |
| Under the grid | nothing, a line drawing (wide, square, tall) | a floor plan |
| Container width | wide, below 760px, below 480px, 320px (254px inside a Card with 16px page padding) | |
| Interaction | rest, hover, focus-visible, tapped; no pressed, disabled or selected: a cell does nothing | |
| Data | loading, could not load, empty, partial (some cells, or one map of two) | |
| Mode and theme | light, dark, three tenants, forced colors, reduced motion, right-to-left | `clinic`, `warm` |
| Input method | pointer, keyboard, screen reader, touch; no text field, so no 16px rule | |

## 4. States and transitions
| from | event | to |
| --- | --- | --- |
| loading | values arrive, all, some or only zeros | the map, some cells missing, or every cell zero; no draw-in |
| loading | every value is missing | no data |
| loading | the request fails | could not load |
| could not load | Retry, where the product offers it | loading |
| every state | the product asks for another period | loading, then the same view |
| any map | the pointer enters a cell, or a finger taps or slides onto one | reading a cell |
| any map | Tab | reading a cell, first the highest one; focus ring around the grid |
| reading a cell | arrows; Home, End; Ctrl+Home, Ctrl+End | the next cell; the row's ends; the first and last cell |
| reading a cell, by pointer | the mouse leaves; a finger taps outside | the map |
| reading a cell, by keyboard | Esc (works only while the grid has focus); Tab away | the map |
| any map | Table; then Chart | the table view; back |
| any map | the container crosses 760px or 480px | two maps stack; cells get lower; printed values go or come |

"Any map" is every state with a grid. The colours never move or fade in, so reduced motion changes nothing.

## 5. Distinct states
`·` is zero, `╱` no data, and `░ ▒ ▓ █` the five steps: text has four shades, so `░` is step 1 or 2.
### a week by the hour, wide
```
Appointments by day and hour  [Chart|Table]   CardTitle, SegmentedControl
Mon  · · ░ ▒ ▓ ▓ ▒ ░ ░ ▒ ░ ·                  row labels text-small fg-muted
Tue  · ░ ▒ ▓ █ ▓ ▒ ░ ▒ ▒ ░ ·                  2px of surface between cells; zero: a small dot
     8     10    12    14                     column labels text-caption, thinned
[·] 0  [░|░|▒|▓|█]  3 6 9 12 15               legend: zero, then the ends of the steps
```
### reading a cell: hover, focus or tap
```
        │ Tue, 10   │     the charts' box, now kept inside the frame
        │ 14        │     the full number, never a short form; or "No data"
Tue  · ░ ▒ ▓[█]▓ ▒ ░      2px fg edge inside a 1px surface line; never `ring`
```
### a small grid with printed values
```
            Morning     Afternoon
Room 1    [    12    ][    30    ]            light: fg on steps 1 to 3, primary-fg on 4, 5
Room 2    [     4    ]      0                 dark: fg on 1 and 2, primary-fg on 3 to 5
Room 3    [    21    ]      ╱                 text-small; zero is only its number
```
### over a drawing
```
┌────────────┬─────────┐
│  ░░ ▒▒ ▓▓  │  ·  ·   │     the grid takes the drawing's shape
│  ░░ ▓▓ ██  └──╴ ·    │     see-through cells: the lines show in every one
└──────────────────────┘     zero: only the dot
[·] 0  [░|░|▒|▓|█]  8 16 24 32 40 min     legend as see-through as the cells
```
### two maps on one scale
```
Orders by weekday and hour      [Chart|Table]     one switch, one legend
This week            Last week
Mon ░ ▒ ▓ █ ▒        Mon ░ ░ ▒ ▓ ░                reading a cell in one shows both values
[·] 0  [░|░|▒|▓|█]  10 20 30 40 50
```
### some cells missing
```
Mon  · ░ ▒ ╱ ╱ ▓ ▒        a slanted border-strong line
[·] 0  [░|░|▒|▓|█]  3 6 9 12 15   [╱] No data
3 of 168 cells have no data                   text-small fg-muted
```
### some cells missing, over a drawing
```
┌────────────┬─────────┐
│  ░░ ▒▒[╱╱] │  ·  ·   │     no data: the slanted line on a solid surface patch,
│  ░░ ▓▓ ██  └──╴[╱╱]  │     so the drawing stops there and cannot be the sign
└──────────────────────┘     zero: a dot, the drawing runs on
```
### one value far above the rest, no fixed end
```
Fri  ░ ░ ░ █ ░            all but one cell in step 1
[·] 0  [░|░|▒|▓|█]  50 100 150 200 250        honest, but nearly all pale (decision 23)
```
### every cell zero
```
Mon  · · · · · ·          readable cell by cell, no steps in the legend
[·] 0 in every cell
```
### below 480px, down to 320px
```
Tue ·░▒▓█▓▒░▒▒░···        9px a cell at 320px, 1px of it the gap; 24px high
    0      8     16       labels thinned to 3; too narrow for printed values
[·] 0 [░|░|▒|▓|█] 3 6 9 12 15
```
### long names at 320px
```
Behandlun… ·░▒▓█▓▒░▒·     rows: at most 30%, 76px, then cut; 7.4px a cell
Wartebere… ··░▒▒▓▒░··     the readout and the table say the whole name
           Mon      Fri   columns: thinned, so some names are not shown
```
### forced colors
```
│ ·│▁▁│▃▃│▅▅│██│ ╱│       GrayText grid lines; a CanvasText block, one fifth higher
└──┴──┴──┴──┴──┴──┘       each step; dot and slanted line CanvasText
[·] 0 [▁|▂|▃|▅|█] 3 6 …   the same blocks; the cell being read: a Highlight edge
```
### forced colors, over a drawing
```
┌──────┬────┐             the drawing: GrayText, solid lines
│┊▃▃┊██┊ · ┊│             the grid lines: GrayText, dotted
│┊▁▁┊╱╱┊ · ┊│             no data: CanvasText line on a Canvas patch
```
### table view, at 320px
```
Hour │ Mon   Tue   W→     Table, numeric; the longer side runs down; hours and days are headers
 8   │   0     0          at least 560px wide, so it scrolls sideways and
 9   │   2     –          the hour column stays in place (new for Table); no data is "–"
```
### loading
```
Skeleton as high as the map will be, role=status "Loading chart"
```
### could not load
```
Could not load the chart.  [Retry]            Button outline sm, as the other charts
```
### no data
```
No data for this period                       EmptyState
Values appear here once there are some.
```

Other combinations:
- Table view from 560px wide: same as at 320px; all seven days fit, so nothing scrolls sideways.
- One value far above an end the product fixed at 40: same as no fixed end, but the others keep their steps and the
  legend ends `8 16 24 32 more`; the readout says 212.
- Low counts, the highest 3: same as a week by the hour with fewer steps, legend `[·] 0 [░|▒|█] 1 2 3` (decision 24).
- Printed values in forced colors: same as a small grid with printed values; CanvasText numbers, GrayText grid lines, no
  blocks, because on step 5 a block would cover its number.
- Every cell equal, only one with a value: same as a week by the hour, because the scale always starts at zero.
- Very small and very large numbers, 2 by 2 without printed values: same as a week by the hour; only the number text
  differs (decision 16), and a cell stops growing at 72px wide.
- One map of two has no data: same as two maps; "No data for this period" stands in that map's place.
- Two maps below 760px: same as two maps, one above the other; 24 hours in half of it leave under 14px a cell.
- Printed values over a drawing: same as over a drawing; none are printed (decision 25).
- Dark, tenants: same as each state, with that mode's steps; in dark the largest value is the lightest (hard cell 2).
- Right-to-left: same as each state; the plot keeps left to right (decision 17).
- Hover while the keyboard reads: same as reading a cell; the last input wins, and there is only ever one readout.

## 6. Hard cells
The colour figures come from a trial set of steps, calculated for this graph; they are proposals to test on screen.
### 1. A new piece, a chart kind, or a Table with a rule
Why hard: the frame of a chart, the grid of a table and a new kind of mark meet here.
- a. A new chart kind in the `chart` folder, beside BarChart: `[Chart|Table] ▒▓█ + legend`. Cost: the shared parts must
  learn a legend of steps, a readout that stays inside the frame and stays after a tap, keys in two directions from the
  highest cell, a skeleton of another height (now always 180px) and full small numbers.
- b. A separate piece: `HeatMap/ frame + grid`. Cost: a second set of states, switch and readout; the first is private.
- c. A Table with tinted cells and a rule: `|0|12|▓14|`. Cost: 24 hours need about 960px and scroll, no drawing.
- Recommended: a. It shares the states and the switch as they are, and readout and keys stay alike in all charts.
### 2. Which colours, and how many steps
Why hard: the hue belongs to the tenant, the order must be seen without hue, and no such steps exist in `theme.css`.
- a. Five steps of the brand hue, new tokens made from the brand inputs: `[░|░|▒|▓|█]`. Light: darker is more; dark:
  lighter is more, as Carbon does. Lightness alone gives the order. Cost: five new tokens in each mode to test in three
  tenants, and a red brand would look like an alarm.
- b. Five fixed steps of one blue for all tenants: `[░|░|▒|▓|█]`. Cost: foreign beside a BarChart, though easier to test.
- c. A smooth fade, as Fluent has: `[░▒▓█]`. Cost: nobody can match a cell to a value; Carbon says never to use one.
- Recommended: a. One series already takes the brand colour in the charts. In the trial, seven steps bring neighbours a
  third closer together; four put more unlike values in one colour. Step 1 is only 1.3 to 1.5:1 on the card, under
  the 3:1 of WCAG 1.4.11; we read its pie chart example (it has no heat map) as allowing that beside a table view.
### 3. How a value becomes a step
Why hard: one far value pushes all others into step 1, and people compare maps by colour.
- a. Equal steps from zero to a round number at or above the highest; the product may fix the top end only, and what lies
  beyond takes the last step: `8 16 24 32 more`. Cost: one far value makes the map pale; 96 to 99 all take one step.
- b. Each step holds as many cells as the next: `1 2 5 9 212`. Cost: colour shows rank, and two weeks do not compare.
- Recommended: a. The legend always tells the ends. Decisions 23 and 24 settle the far value and the low counts.
### 4. A scale around a midpoint
Why hard: "more or less than planned" is a fair question, but a different one.
- a. Not now, low to high only; a difference is two maps or a Table: `[░|░|▒|▓|█]`. Cost: no values below zero.
- b. A second set, two hues with grey between: `[█|▒|·|▒|█]`. Cost: more colours to test per mode, a brand hue may equal
  one side, and forced colors needs another sign for "below".
- Recommended: a. The job is "where does it gather". Atlassian has neither set; Carbon's two-hue sets are fixed colours.
### 5. Zero and no data
Why hard: "nobody came" and "we do not know" are both blank, and in a 9px cell there is no room for a dash.
- a. Zero is a small dot, no data a slanted line on a patch of `surface`; both in the legend, and a sentence counts the
  missing cells: `[·] [╱]`. Cost: two more signs to learn, and many zeros make a field of dots.
- b. Zero is a thin `border` box, no data the same line: `[▫] [╱]`. Cost: 1.02 to 1.13:1 against step 1, easy to mix up.
- c. Zero is step 1, no data blank or grey: `[░] [ ]`. Cost: one visitor and none look the same; greys look like step 1.
- Recommended: a. Both signs are `border-strong`, 3.5:1 or more on the card, need no hue and fit in 7px.
### 6. Where background colours vanish
Why hard: forced colors replaces every fill, so the whole map would be blank.
- a. There only, a block one fifth of the cell higher with each step: `│▁│▃│▅│█│`; printed values stand alone. Cost: a
  row looks like a small bar chart, and a map with printed values is only numbers.
- b. Keep our own colours in that mode: `│░│▒│▓│█│`. Cost: it overrules what the person asked for.
- c. Such marks in every mode: `▁ ▃ ▅ █`. Cost: one look to learn, but gaps break up the areas.
- Recommended: a. Height has room, about 5px a step; a growing square would have to fit five sizes in 6 to 8px.
### 7. Cells and drawing on top of each other
Why hard: both must be read in the same place, and each spoils the other.
- a. Drawing below, cells and legend about 50% solid: `░┼░`. Cost: neighbouring steps are only about half as far apart as
  on the card, step 1 is very pale (under 1.2:1), and a cell full of lines looks further along than its step.
- b. The same, about 70% solid: `▒┼▒`. Cost: the steps keep more of their distance, but a line in the text colour has
  only 2.0 to 2.8:1, under the 3:1 WCAG 1.4.11 asks of a graphic people need; the table does not replace a floor plan.
- c. Solid cells, the lines on top, each with an edge in `surface`: `▓╫▓`. Cost: strong steps and lines, but each line
  covers about 3px of a 9px cell and the drawing is drawn twice. Without that edge: 1.2 to 2.0:1 on step 5.
- Recommended: a. In the trial a line keeps 3.4:1 or more everywhere; the values are also in the readout and the table.
### 8. What the drawing may be
Why hard: a picture on white paper turns the dark order around: zero shows the white and looks like the most.
- a. A line drawing in the theme's own colours, part of the page: `┌─┐`. Cost: products must have or redraw it; no photos.
- b. Any picture, on a light sheet with the light steps in both modes: `[□ ▒▓█]`. Cost: a bright sheet in dark.
- Recommended: a. It works in all modes and cannot fail to load. b can follow when a product has only photos.
### 9. 24 columns at 320px
Why hard: 254px less short row names (36px) leaves 9px a cell, less long ones (cut at 76px) 7.4px; a finger needs more.
- a. The whole grid stays, in narrow cells 24px high, read by sliding: `Mon ░▒▓█▓▒`. Cost: a tap may hit the neighbour.
- b. The grid turns, hours down: `8 ░ ▒ ▓`. Cost: about 600px high, two maps no longer compare, no drawing can turn.
- c. It scrolls sideways: `Mon ░▒▓→`. Cost: people do not see where it gathers without looking for it.
- Recommended: a: "at a glance" is the job, and WCAG 2.5.8 counts an area read by position as one target.
### 10. Reading one cell without a mouse
Why hard: 168 stops are too many, and hover does not exist on touch.
- a. As the charts, a focusable `group` named by the title and a summary: one Tab stop, arrows, the cell read aloud:
  `[Tue, 10 | 14]`. New: a tap or sideways slide keeps the readout until a tap outside; a vertical swipe scrolls. Cost:
  a screen reader in browse mode keeps the arrow keys, so its user hears only the summary, then switches mode by hand
  or opens the table view (general knowledge, to be tested).
- b. An ARIA grid named by the title, or named images as Fluent: `{Tue, 10, 14}`. Cost: a grid switches that mode by
  itself, but it is 168 spoken cells beside a table that says the same, and unlike the other charts.
- Recommended: a. The summary names the highest and lowest cell and how many have no data; the table has every value.
### 11. Values printed in the cells
Why hard: numbers help, but they need about 32px, and half a map of numbers confuses.
- a. Off until the product asks; then all or none: `[12][30][4]`. Cost: the numbers go when the Card narrows.
- b. Always, wherever one fits: `[12][  ][4]`. Cost: a gap looks like no data.
- Recommended: a. In the trial, text is above 4.5:1 on every step, with the two text colours split as in the sketch.
### 12. Two maps, one scale
Why hard: if each map picks its own scale, equal colours mean different numbers and nobody notices.
- a. One piece holds one or two grids with the same rows and columns, one scale, one legend and one Tab stop:
  `[▒▓] [░▒] legend`. Cost: they load and fail together, so a failed last week also hides this week.
- b. Two pieces, and a rule to fix the same ends: `[▒▓ legend] [░▒ legend]`. Cost: one forgotten end misleads people.
- Recommended: a. The comparison cannot go wrong. Reading a cell marks the same one in both.

## 7. Decisions for the owner
Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.

1. New piece, chart kind or Table? Recommended: 1a, a new chart kind in the `chart` folder.
2. Colours? Recommended: 2a, five steps of the brand hue as new tokens (reply "page" to see cells 2 and 7 drawn first).
3. Value to step? Recommended: 3a, equal steps, always from zero; the product may fix the top end.
4. A scale around a midpoint? Recommended: 4a, not now.
5. Zero and no data? Recommended: 5a, a small dot and a slanted line on a patch, both in the legend.
6. Forced colors? Recommended: 6a, blocks that rise with the step; printed values stand alone, without blocks.
7. Cells over a drawing? Recommended: 7a, about 50% solid, the drawing below.
8. Which drawings? Recommended: 8a, line drawings in the theme's colours, no photos.
9. 24 columns at 320px? Recommended: 9a, the whole grid; at most 24 columns, with long row names too (7.4px a cell).
10. Reading a cell? Recommended: 10a, a named group with one Tab stop and arrows; tap or slide on touch.
11. Printed values? Recommended: 11a, off until asked, then all or none.
12. Two maps? Recommended: 12a, one piece, scale and legend; if one map fails to load, both are hidden.

Smaller choices, "a" recommended:

13. Cell size: a. up to 72px wide (as LineChart's labels), 28px high (7 rows are about as high as a LineChart), a drawing
    at most 430px high (as MediaThumbnail); b. always square.
14. Long names: a. rows cut at 30%, columns thinned, so put names on rows and what differs first in the name; b. slanted
    column names; c. row names on their own line above the row, so the map is about twice as high.
15. Legend: a. always there, under the grid, not clickable; b. clickable to light up one step, as in Fluent.
16. Numbers: a. short in the legend and cells, full in the readout and table; b. as BarChart, where 0.002 reads "0".
17. Right-to-left: a. row names (on the left), columns, legend and drawing stay left to right, as in LineChart; title,
    switch, sentence and the order of two maps follow the page; b. all but the drawing mirrors, as Calendar.
18. Keyboard starts at: a. the highest cell; b. the first cell.
19. Table view: a. the longer side runs down (24 hours: about 1,090px high), row headers, the first column stays in
    place, two maps as two tables; b. rows as in the map (about 960px wide); c. one row per cell, 168 rows.
20. A click on a cell: a. only reads it; b. opens a list behind it, which makes each cell a button.
21. Every cell zero: a. the grid stays, with a sentence; b. the empty state, which would say there is no data.
22. A tap on BarChart may read the last bar (from the code, not tried): a. try it, and fix it with this; b. leave it.
23. One far value, no fixed end: a. show it, nearly all pale, with a rule to fix the top end; b. cut the scale by itself.
24. Whole numbers, the highest below 5: a. one step per number, fewer steps; b. always five steps, with ends like 0.6.
25. Printed values over a drawing: a. never, lines run through the numbers; b. allowed, each number on a solid patch.

Assumptions:

26. At most 7 by 24 cells and two maps, with values of zero or more, already grouped into cells. Assumed.
27. Products have line drawings, and names for their rows and columns, spoken where they are not visible. Assumed.
28. The three places, their titles, numbers and the floor plan are examples to invent for the showcase. Assumed.
29. Out of scope: selecting cells, zoom, live updates, and shapes other than a grid of rectangles. Assumed.
