# Meter

A share of a known whole, as a number and a bar, with good or bad news in words.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/meter/meter.d.ts`.

Exports: `Meter`.

- A measurement that stays and may go down. Work that is running and ends is a Progress.
- The value is the percentage of `max`, on a scale from 0; `detail` is the amount behind it ("33 of 64"). A figure with no known maximum, or one that must be large, is a DescriptionItem; there is one size.
- Good or bad news is `verdict`: an icon and words. The fill keeps the brand colour, and the component holds no thresholds.
- Unknown (`value={null}`) or nothing to measure against (`max={0}`): a dash, a dashed line and the `reason` ("Not enough data", "No slots today"). Never pass 0 for unknown.
- A value that is not reliable: pass it with a `reason` ("Only 2 orders"). The number stays, muted, with no bar and no verdict.
- Stack any number of meters under one Card title or heading, all on 0 to 100%. Use a BarChart only to ask which is largest.
- Below 200px the value moves under the label; only a word wider than the column breaks. Set `lang` so it breaks with a hyphen.
- Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 112px wide.
- The text says "<1%", ">99%" or ">100%" where rounding would say none or all; a fill, or a gap, that exists is at least 6px wide. Past `max` the bar stops at full and the text does not.
- The rail is faint, as in Progress and Slider; the text carries the value.
- One meter may leave `label` out where a title or column heading names it: point `aria-labelledby` at it. In a stack every meter has a label.
- While loading set `loading`, with one `role="status"` text per Card. One request fills a stack: on failure show one message with one Retry; where only some failed, those are unknown with the reason "Could not load".
- The fixed word is English; replace it with `labels`, and format the percentage with `locale`.
- In forced colors (Windows contrast themes) the rail is outlined with a `CanvasText` fill, unknown is a dashed line and a verdict keeps its icon and words.
- Accessibility: With a bar the whole piece is one `role="meter"` named by its label (or `aria-labelledby`), whose spoken value is the percentage, amount and verdict; `aria-valuenow` is held between 0 and `max`, so put no link or button inside. Without a bar, and while loading, it is plain text and the dash is hidden. No focus, and changes are not announced.
