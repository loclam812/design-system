# Design graph: charts (sparkline, bar, line)

## 1. Job

People starting their day on a dashboard see how a number moved (up or down, steady or spiky) and how a few
categories compare, at a glance, then read the exact value of any point, by pointer, keyboard or screen reader.
Places:

- `apps/showcase/src/layouts/dashboard-page.tsx`: the key figures gain a sparkline each; a "Revenue, last 30
  days" line widget; an "Orders by status" bar widget (assumed).
- `apps/showcase/src/examples/today/`: the clinic dashboard shows appointments per day of the week as bars
  (assumed).
- `apps/showcase/src/layouts/detail-page.tsx`: a customer's monthly spend as a small line on the Overview
  (assumed).

## 2. Existing pieces

- `DescriptionList` (stacked, with `change` and `trend`): fits partly. It says how much a figure moved and which
  way, but not the shape over time; DashboardLayout's rule says "No charts yet: trends are the change text".
- `Table`: fits as the accessible twin of every chart (the same data as rows); it does not show shape.
- `Progress`: wrong; it shows one value against a maximum, not a series.
- `Tooltip`: fits partly for the hover readout, but it is built for labels on controls, not for points that move
  with the pointer.
- `Card`, `SegmentedControl`, `EmptyState`, `Skeleton`: fit as the frame, the Chart | Table switch, and the data
  states.

Nothing draws a series, so the first hard cell is "how charts are drawn" rather than "reuse or build".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Form | sparkline (no axes), bar (categories or time buckets), line (trend) | |
| Series | 1, 2-4, more than 4 | revenue vs last year |
| Points | 2, about 30, hundreds | daily values for a year |
| Values | all positive, zero, negative, missing, one huge outlier | a refund day below zero |
| Labels | short, long category names, German length | "Zahlungserinnerung gesendet" |
| Number format | count, money, percent, compact (12.4k) | "€ 48.2k" |
| Container width | wide, below 480px, 320px; resizes with the frame | a Card in PageColumns |
| Data | loading, error, empty, partial (gaps) | no orders yet this month |
| Mode and theme | light, dark, tenants (brand hue) | |
| Input method | pointer, keyboard, screen reader, touch | reading one bar's value |
| Motion | reduced motion | |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | data arrives | the chart draws once; no growing animation under reduced motion |
| loading | the request fails | the widget's message and Retry inside its Card (DashboardLayout rule) |
| loaded | every value is missing | EmptyState "No data for this period" in the chart's place |
| loaded | pointer over a point, bar or line column | a tooltip with the label and the value(s); a crosshair on line charts |
| loaded | Tab onto the chart | focus ring around the plot; the latest point is highlighted with its tooltip |
| focused | ← / → | the previous or next point; Home / End jump to the first and last |
| focused | Esc or Tab away | the tooltip hides |
| loaded | Chart | Table → Table | the same data as a Table; the switch keeps its place |
| loaded | the container resizes | the chart redraws to the new width; text never scales |

## 5. Distinct states

### line, 2 series, wide

```
Revenue, last 30 days        [Chart|Table]   Card + SegmentedControl
€60k ┤ - - - - - - - - - - - - - - - -      recessive grid
€40k ┤        ╭─╮      ╭── This year        direct label, 2px line
€20k ┤ ╭──╮╭──╯ ╰──────╯   Last year        second series
  0  ┼─┴──┴────────────────────────
     Nov 1      Nov 15      Nov 30          thinned ticks
● This year  ● Last year                    legend
```

### bar, one series

```
Orders by status             [Chart|Table]
 Pending    ████████████  48                bars from 0, 4px rounded ends
 Shipped    ██████████    41                value labels at the end
 Delivered  ████          17
```

### sparkline in a key figure

```
Revenue
€ 48.2k  ▁▂▃▂▅▆▇            DescriptionItem + Sparkline
↑ 12% from last month
```

### hover or keyboard on a point

```
        ┆  Nov 14
        ┆  This year  € 41,200      tooltip, text tokens only
        ┆  Last year  € 22,900
```

### table view

```
Day     This year   Last year      Table, numeric columns
Nov 1   € 18,400    € 16,100
…
```

### loading

```
Skeleton in the chart's shape, role=status "Loading chart"
```

### empty

```
No data for this period                EmptyState
Orders appear here once they come in.
```

### below 480px

```
Same forms; the chart is 180px tall, ticks thin to 3, a long category name truncates with its full name
in the tooltip and the table.
```

Other combinations:
- more than 4 series: not drawn; fold the rest into "Other" or split into small multiples (rule, not a state).
- negative values: same as bar or line; the zero line is drawn darker.
- missing points: same as line; the line breaks at the gap, it never draws a fake zero.
- dark mode, tenants: same as each state, with the dark steps of the palette.

## 6. Hard cells

### 1. How charts are drawn

Why hard: a chart library saves work but adds weight and a second way to style things.

- a. Our own small SVG components (Sparkline, BarChart, LineChart) with a shared scale and tooltip, no new
  dependency; each product passes data and the library owns every mark. Cost: we own scales, ticks and hover.
- b. Recharts underneath, styled by our tokens. Cost: about 100 kB more for every product, props that let
  products restyle marks, and its own accessibility gaps.
- c. visx (low-level D3 pieces). Cost: a dependency for code we would still have to assemble.

Recommendation: a. Three forms are small enough to own, and owning them is what keeps them consistent.

### 2. Colours

Why hard: tenants change the brand hue, but a categorical palette is only safe for colour-blind readers as a
tested set.

- a. One series uses the brand colour (`primary`); two to four series use a fixed, tested categorical palette
  (`--chart-1` … `--chart-8`, light and dark steps), the same for every tenant. Status colours stay reserved for
  status.
- b. The first series is always the brand colour, the rest fixed. Cost: every tenant's hue must be re-tested
  against the others; some will fail.
- c. Colours generated from the brand hue. Cost: neighbouring hues blur under colour blindness; fails the tests.

Recommendation: a. The palette below passes the dataviz validator against our surfaces (light: worst adjacent
colour-blind ΔE 11.8, normal ΔE 20.5; dark `#16181d`: 10.1 and 21.1). Four light steps sit below 3:1 on white,
so labels or the table view must always be there, which cells 4 and 5 provide.

| slot | light | dark |
| --- | --- | --- |
| 1 | #257de0 | #338ced |
| 2 | #f47230 | #e76624 |
| 3 | #00b894 | #00a888 |
| 4 | #f2a600 | #d28e05 |
| 5 | #ee7fac | #e24d8b |
| 6 | #008a17 | #0aac23 |
| 7 | #6a4ce2 | #9887ef |
| 8 | #ec4647 | #eb6263 |

### 3. Which forms

Why hard: every extra form is another set of states to keep right, and pies are the most asked-for and least
readable.

- a. Three: Sparkline (shape only), BarChart (compare categories or time buckets, from zero), LineChart (trend,
  up to 4 series). No pie, donut, area stack or dual axis; part-to-whole is a bar.
- b. Add a donut for part-to-whole. Cost: angles read worse than lengths; one more form to test.

Recommendation: a.

### 4. Reading exact values

Why hard: a tooltip is pointer-only unless the chart takes focus; a table is honest but a click away.

- a. Hover tooltips (crosshair on lines); the plot is one Tab stop and ← → move a highlighted point with its
  tooltip; every chart has a Chart | Table switch in its header; a summary sentence names the chart for screen
  readers.
- b. Hover only, plus a hidden table for screen readers. Cost: keyboard users without a screen reader cannot read
  values; low-contrast colours need the visible table.

Recommendation: a.

### 5. Labels and legends

Why hard: a legend makes people look back and forth; labels on every point are noise.

- a. One series: no legend (the title names it). Two to four: a legend under the chart and a direct label at the
  end of each line; bars carry their value at the end. Never a value on every point.
- b. A legend always, no direct labels. Cost: identity by colour alone; light colours under 3:1 need labels.

Recommendation: a.

### 6. Size and responsiveness

Why hard: an SVG `viewBox` scales text with the chart; a fixed size breaks in narrow Cards.

- a. The chart measures its container width and redraws; heights are fixed per form (sparkline 32px, charts
  240px, 180px below 480px); text keeps its token size.
- b. Scale with `viewBox`. Cost: text shrinks in narrow Cards and grows huge in wide ones.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written, in one pull request.

1. Our own SVG Sparkline, BarChart and LineChart; no chart dependency. Recommended: 1a.
2. One series in the brand colour; 2-4 series from the fixed tested palette above; status colours reserved.
   Recommended: 2a.
3. Three forms only; no pie, donut, area stack or dual axis. Recommended: 3a.
4. Hover tooltips, keyboard stepping, a Chart | Table switch and a summary sentence. Recommended: 4a.
5. No legend for one series; legend plus direct labels for 2-4; bar values at the end. Recommended: 5a.
6. Measure the width and redraw; fixed heights per form. Recommended: 6a.
7. Bars always start at zero; lines may not and say so by their axis; 3-5 "nice" ticks, numbers formatted by the
   locale (compact for large values). Assumed.
8. Loading, error with Retry, and empty are built in, shaped like the chart; reduced motion means no draw-in
   animation. Assumed.
9. DescriptionItem gains a slot for a Sparkline under the value, and DashboardLayout's "No charts yet" rule is
   replaced. Assumed.
10. Demos: dashboard sparklines, revenue line and orders bar; clinic appointments per weekday; a customer's
    monthly spend. Assumed.
