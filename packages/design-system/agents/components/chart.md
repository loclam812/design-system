# Charts

Sparkline, BarChart, LineChart and HeatMap: the shape of a figure, a comparison, a trend and where a quantity gathers, readable by keyboard and as a table.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/chart/chart.d.ts`.

Exports: `BarChart`, `HeatMap`, `LineChart`, `Sparkline`.

- **LineChart**: Use it for change over time, up to 4 series. More: fold into "Other" or split into small multiples. Never two y-axes.
- **LineChart**: One series uses the brand colour and needs no legend. Two to four take the chart palette in order, with a legend and, from 480px wide, a label at each line's end; colour follows the series, never its rank.
- **LineChart**: In forced colors (Windows contrast themes) hues are given up: lines and text take the text colour, the grid is grey, and each of two to four series has its own dash pattern, shown in the legend and tooltip too.
- **LineChart**: Missing values are `null`: the line breaks there instead of dropping to zero.
- **LineChart**: Hover, a tap or ← → reads every series at a point, and a tap keeps it until a tap outside; Chart | Table shows the data as a table. Loading, error with `onRetry`, and empty are built in.
- **LineChart**: In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
- **LineChart**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, legend, noData, view, lineSummary).
- **LineChart**: Accessibility: The plot is a focusable `group` named by a summary of the series; ← → ↑ ↓, Home and End step through the points and Esc clears, reading every series at the point in a polite live region. Chart | Table shows the same data as a table; the legend is a labelled list; loading and error are `status` text.
- **BarChart**: Use it to compare up to about 12 categories or buckets; fold the rest into "Other". Part of a whole is a bar too, never a pie. To show how much of a whole each share is, stack Meters; a BarChart answers which is largest.
- **BarChart**: Bars start at zero; each row ends with its value. Sort by value unless the order means something (days, steps).
- **BarChart**: One series, in the brand colour. Hover, a tap or ← → reads a bar, and a tap keeps it until a tap outside; Chart | Table shows the data as a table.
- **BarChart**: In forced colors (Windows contrast themes) bars take the text colour, the zero line is grey and the row being read gets a Highlight outline.
- **BarChart**: Loading, error with `onRetry`, and empty are built in.
- **BarChart**: In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
- **BarChart**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, barSummary).
- **BarChart**: Accessibility: The plot is a focusable `group` named by the title and a summary; ← → ↑ ↓, Home and End step through the bars and Esc clears. The bar reached is read from a polite live region and as the group's description. Chart | Table shows the same data as a table; loading and error are `status` text.
- **HeatMap**: Use it for up to 7 rows by 24 columns of values of zero or more, already grouped into cells, to see at a glance where a quantity gathers. For a trend use a LineChart, to compare up to about 12 amounts a BarChart. There is no scale around a midpoint such as more or less than planned: show two maps or a Table.
- **HeatMap**: Five steps of the brand hue, darker is more in light mode and lighter is more in dark mode. They cannot be told apart from a status colour: with a red brand a map can read as an alarm. The palest step is only about 1.3 to 1.5:1 on the card, so the readout and the table carry the values.
- **HeatMap**: Equal steps from zero to a round number. `max` fixes the top, and the legend then ends in "more" when a value lies beyond. Without it one value far above the rest leaves the map nearly all pale: fix the top where that can happen. Whole numbers below 5 get one step each.
- **HeatMap**: Zero is a small dot and no data (`null`) a slanted line; the legend shows both and a sentence counts the missing cells. When every value is zero the grid stays and the legend says so; when every value is missing the empty state shows.
- **HeatMap**: In forced colors (Windows contrast themes) a block rises a fifth of the cell with each step, printed values stand without blocks, and the cell being read gets a Highlight edge.
- **HeatMap**: Over a `drawing` the cells and the legend are half see-through and no values are printed; a line in the drawing can make a cell look further along than its step.
- **HeatMap**: A `drawing` is a line drawing in SVG shapes, drawn in the theme's colours, at most 430px high; photos are not supported.
- **HeatMap**: At most 24 columns. All stay on screen at 320px, about 7px a cell with long row names, so a tap can hit the neighbour; slide to the right cell or open the table. A cell is at most 72px wide and 28px high, 24px below 480px.
- **HeatMap**: Hover, a tap or a sideways slide, or the keys read one cell; a vertical swipe scrolls. A cell does nothing on click.
- **HeatMap**: `printValues` prints short numbers in every cell, and none at all when the longest does not fit; so they go when the map narrows.
- **HeatMap**: Two `maps` share rows, columns, scale, legend and Tab stop, side by side from 760px; they load and fail together, so one failed load hides both.
- **HeatMap**: Long row names are cut at 30% of the width and column names are thinned: put names on rows, and put what differs first in a name.
- **HeatMap**: The legend is always under the grid and cannot be clicked.
- **HeatMap**: Numbers are short in the legend and cells, and full in the readout and the table. Pass `formatValue` or `unit` for a unit.
- **HeatMap**: In right-to-left the rows, columns, legend and drawing stay left to right; the title, switch, sentence and the order of two maps follow the page.
- **HeatMap**: Chart | Table shows every value as text; the longer side runs down and the first column stays in place. Two maps give two tables.
- **HeatMap**: Loading, error with `onRetry`, and empty are built in.
- **HeatMap**: Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, legend, noData, more, allZero, missingCells, heatSummary).
- **HeatMap**: Accessibility: the grid is one focusable `group` named by the title, the highest and lowest cell and the number without data. Tab starts at the highest cell; arrows move, Home and End go to the row's ends, Ctrl+Home and Ctrl+End to the first and last cell, Esc clears. The cell reached is read from a polite live region and as the group's description. A screen reader in browse mode keeps the arrow keys: its user opens the table view, which holds every value.
- **Sparkline**: Put it under a key figure (DescriptionItem `chart`); the figure and its change text carry the numbers, the sparkline only the shape.
- **Sparkline**: One series, in the brand colour. `label` names the figure for screen readers.
- **Sparkline**: In forced colors (Windows contrast themes) the line takes the text colour.
- **Sparkline**: Words come in `chartLabels` (sparklineSummary).
- **Sparkline**: Accessibility: `role="img"` named by a spoken summary of the shape (`label`, first and last value, high and low); the numbers themselves live in the figure beside it.
