# Design graph: meter

## 1. Job

People glance at a share of a known whole (slots booked, storage used, orders on time) and read how much it is, as a
number first and a bar second, alone or beside others. It is a measurement: nothing is running, and it may
go down. Places:

- `apps/showcase/src/examples/today/today-example.tsx`: a "Slots booked" Card with Morning and Afternoon (assumed).
- `apps/showcase/src/layouts/dashboard-page.tsx`: "Shipped on time" in the side column, Standard against Express
  (assumed).
- `apps/showcase/src/layouts/detail-page.tsx`: a "Storage used" Card with one meter, 7 of 10 GB, in the side column
  (assumed).

## 2. Existing pieces

- `Progress`: fits partly. The rail and the fill are right. It shows no label and no value, its role is `progressbar`
  (a task), and a missing value means "running, amount unknown": the bar moves without end.
- `DescriptionList`, stacked: fits partly. `DescriptionItem` has the label and a large value, and `unit` can hold
  "33 of 64" after it. It has no place for a bar: its `chart` slot is for a Sparkline, "never a second number".
- `BarChart`: wrong for this. The longest bar always fills the plot, so 45% and 58% draw as 78% and 100% of the width.
  It has no form for an unknown value, cuts long labels, and brings a Chart | Table switch and a Tab stop.
- `Sparkline`, `Slider`: wrong; the shape of one figure over time, and a control people move.
- `Skeleton`, `Card`: fit as they are, for loading and the frame.

Two fit partly, so the first hard cell is "a new piece, Progress or DescriptionItem".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | label short, long, German, none; detail none, short, long | "Zahlungserinnerung"; "33 von 64 Terminen" |
| Value | zero, under 1%, typical, over 99%, full, over the limit, nothing to measure against | "70 of 64"; "0 of 0" |
| Trust | known, not reliable, unknown | only 2 orders so far; none yet |
| News | neither, good, bad | "Below target" |
| Count | 1, 2 or 3 stacked, 4 and more | Morning, Afternoon, Evening; five sites |
| Container width | wide, 320px, 150px in a card grid (116px inside a Card's padding and border) | |
| Interaction | rest only: no hover, focus, press or disabled, because there is nothing to operate | |
| Data | loading, could not load, partial (one of three unknown, loading or failed) | |
| Mode and theme | light, dark, three tenants, forced colors, reduced motion, right-to-left | |
| Input method | screen reader; pointer, keyboard and touch have no target and no Tab stop | |

## 4. States and transitions

Only data moves a meter; people do not, and changes are not announced. "Any value" is one value, zero, full or over the
limit, with or without news.

| from | event | to |
| --- | --- | --- |
| loading | a value arrives | any value; the bar is drawn at its length, it does not grow from zero |
| loading | there is no value or nothing to measure against, or too little data | unknown, or not reliable |
| loading | the request fails | could not load: the message and Retry in the Card |
| could not load | Retry | loading |
| any value | it changes, up or down | any value; the fill moves to its new length (at once under reduced motion) |
| any value | it reaches 0, the maximum or more, or comes back | zero, full, over the limit, or one value |
| any value | the product's verdict changes | good or bad news, or neither |
| any value, not reliable | the data is gone, or the whole becomes 0 (a day with no slots) | unknown |
| any value, unknown | there is some data, but too little | not reliable |
| unknown, not reliable | enough data arrives | any value |
| any | the container crosses 200px | narrow, or back |

## 5. Distinct states

### one value
```
Slots booked                         52%   label text-small, value text-body semibold
████████████████████░░░░░░░░░░░░░░░░░░░    primary on surface-3, as Progress
33 of 64                                   detail text-caption fg-muted; optional, the line goes with it
```

### stacked
```
Slots booked                               CardTitle
Morning                              45%
█████████████████░░░░░░░░░░░░░░░░░░░░░░
Afternoon                            58%   same start, same length, same 0 to 100%
██████████████████████░░░░░░░░░░░░░░░░░
```

### narrow (below 200px)
```
Slots booked
52%  33 of 64       value and detail on one line; a detail
████████░░░░░░░     that does not fit wraps under the value
```

### long label
```
Payment reminders sent before the    52%   label wraps, value stays whole
due date
████████████████████░░░░░░░░░░░░░░░░░░░
```

### named by the title
```
Storage used                               CardTitle, and the meter's name
70%  7 of 10 GB                            no label line; the same at every width
███████████████████████████░░░░░░░░░░░░
```

### zero
```
Slots booked                          0%
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░    the whole rail, no fill at all
0 of 64
```

### full, and over the limit
```
Slots booked                        109%   the text tells the truth
███████████████████████████████████████    the bar stops at full
70 of 64
```

### good or bad news
```
Shipped on time                      52%
████████████████████░░░░░░░░░░░░░░░░░░░    fill unchanged
33 of 64 · ⚠ Below target                  bad: icon + words, danger-soft-fg
33 of 64 · ✓ On target                     good: icon + words, success-soft-fg
```

### unknown (empty)
```
Evening                                –
╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌    dashed line, border-strong, no rail
Not enough data                            the reason, in the detail's place
```

### not reliable
```
Express                              50%   the number stays, fg-muted
╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌    no bar to compare
Only 2 orders
```

### loading
```
Slots booked                         ▒▒▒   label shows at once; Skeleton for the value
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒    and for the rail; one role=status per Card
```

### could not load
```
Slots booked                               CardTitle of a stack
Could not load the bookings.   [Retry]     role=status + Button, one for the stack
```

Other combinations:
- one of several unknown: same as stacked, with that one unknown; it keeps its height, so nothing jumps.
- one of several still loading, or failed: same as stacked, with that one as loading, or as unknown with the reason
  "Could not load"; one Retry for the Card, because one request fills the stack.
- four and more: same as stacked, only longer (cell 6).
- nothing to measure against ("0 of 0"): same as unknown, reason "No slots today"; a share of nothing is not 0%.
- under 1%, over 99%, just over the limit: same as one value, with the text and smallest fill or gap of cell 8.
- narrow with a long label, news or no value: same as narrow; the verdict or reason goes under the rail and wraps.
- 320px and very wide: same as one value; the page keeps it in a column, so label and value stay close.
- reduced motion: same as each state. A still Skeleton looks like the rail of zero, in forced colors
  too; only zero has a number, "0%".
- dark mode and the tenants: same as each state; tokens only. The rail is fully rounded in every tenant.
- right-to-left: same as each state, mirrored: the bar fills from the right; value and detail keep their own order.
- forced colors: same as each state, once the new rail, fill and icon join the Progress and icon rules in `theme.css`:
  outlined rail, `CanvasText` fill. Zero is an outlined rail, unknown a dashed line; verdicts keep icon and words.
- keyboard and touch: same as each state; nothing hides behind a tooltip, so nothing needs reaching.

## 6. Hard cells

### 1. A new piece, Progress or DescriptionItem
Why hard: the bar looks like Progress and the text like a key figure, but a task ends and a measurement stays.
- a. A new `Meter` with the `meter` role, drawing the same rail as Progress. `Slots booked 52% ████░░░` beside
  `Importing ███░░░` **Cost:** two similar names, so the rules must say which is which. Findings: both stay open.
  GAPC-8's quota example ("7 of 10 GB") is solved by Meter; its failed import, and all of GAPS-12, still need a label,
  a value and a status on Progress, which can then take the same layout.
- b. Progress gains a label, a value and a status and serves both, as it is (Fluent and Polaris do this) or with a
  task or measurement switch. `Slots booked 52% ████░░░` read as "progress bar" **Cost:** closes both findings, but a share is
  read as a task and a missing value makes the bar move. With the switch, the wrong setting looks right.
- c. `DescriptionItem`, stacked, with a bar in its `chart` slot. `Slots booked / 52% 33 of 64 / ████░░░` **Cost:** the
  slot's rule changes, there is no `meter` role, and its 18px value is heavy in a stack. Both findings stay open.
- Recommendation: a, then the two findings as their own change. ARIA says a meter should not indicate progress; HTML,
  React Spectrum and Apple keep the two apart, and Carbon keeps storage space out of its progress bar.

### 2. How good or bad news shows
Why hard: colour is the quickest sign, and the one that fails most often.
- a. The fill stays in the brand colour; an icon and a word on the detail line carry the verdict, in the colours
  `DescriptionItem` uses. `████░░░ 33 of 64 · ⚠ Below target` **Cost:** quieter; the eye finds the word, not a red bar,
  and the longer the stack, the more that matters.
- b. The fill takes the status colour too, as most systems do: React Spectrum's Meter and Polaris for good and bad, Carbon
  for success and error, Atlassian for success, Apple at very low or high levels. `▓▓▓▓░░░ 33 of 64 · ⚠ Below target`
  **Cost:** both colours are clear on the rail (3.7:1 or more), but in `warm` the brand orange and `danger` are close in
  hue and lightness, so a neutral bar can pass for bad news.
- c. A `Badge` after the label. `Slots booked (Below target) 52%` **Cost:** at 150px it takes a line of its own.
- Recommendation: a, departing from those systems on purpose: here each product picks the brand colour, so a coloured
  fill cannot be trusted to mean something. The product decides the verdict: the piece holds no thresholds.

### 3. What stays when the value is unknown
Why hard: an empty rail already means zero.
- a. A dash, a dashed line for the rail, and the reason. `Evening – ╌╌╌╌ Not enough data` **Cost:** a new mark to learn.
- b. A dash, an empty rail and the reason. `Evening – ░░░░ Not enough data` **Cost:** at a glance it is 0%.
- c. The label and the reason only. `Evening Not enough data` **Cost:** the stack jumps when the value arrives.
- Recommendation: a. LineChart sets the precedent: a gap breaks the line, it never draws a zero.

### 4. A number that is not reliable
Why hard: hiding it loses information; a full bar gives it the weight of the others.
- a. The number stays, muted, with the reason; no bar. `Express 50% ╌╌╌╌ Only 2 orders` **Cost:** comparing takes reading.
- b. The number, the bar and the reason. `Express 50% ████░░░░ Only 2 orders` **Cost:** the bar is
  compared first and the reason read later, or not at all.
- c. No number, as if unknown. `Evening – ╌╌╌╌ Not enough data` **Cost:** people cannot see what there is.
- Recommendation: a. One rule covers cells 3 and 4: a bar is drawn only for a value people may compare.

### 5. A long label in 150px
Why hard: "Zahlungserinnerung" needs about 122px; the column has 116px, and beside "100%" only about 70px.
- a. Below 200px the value moves under the label, beside the detail. `Slots booked / 52% 33 of 64 / ████░░░` **Cost:**
  two layouts, and a word over 116px still breaks, this one too. A stack shares a width, so it switches together.
- b. One layout; the label wraps beside the value. `Zahlungser- / innerung 52% / ████░░░` **Cost:** words over
  about 70px break, so far more of them do.
- c. One line; the label is cut. `Zahlungse… 52% / ████░░░` **Cost:** the rest is lost; no focus, so no tooltip.
- Recommendation: a. The label wraps in full and the value never wraps; a word that is too wide breaks as in Stepper,
  with a hyphen where the language is set. From 200px the label has about 153px, and this word fits.

### 6. Comparing several
Why hard: a stack of meters soon becomes a chart, and BarChart already exists; five sites is ordinary.
- a. Up to three meters under one title; from four, a BarChart. `Morning 45% ███░░░ / Afternoon 58% ████░░` **Cost:**
  from four up the largest share fills the plot, unknown and not reliable have no form, and long labels are cut. The
  limit of three comes from the request, not from a reference.
- b. Meters for any number, one per row, all on 0 to 100%; BarChart only when the question is which is largest.
  `North 45% ███░░░ / South 58% ████░░ / West – ╌╌╌` **Cost:** no table view, and taller rows once there is a detail.
- c. From four, a BarChart that can fix its scale to the whole. `North ███░░░ 45% / South ████░░ 58%` **Cost:** it must
  also learn unknown values and long labels; the view switch and Tab stop stay.
- Recommendation: b: a share looks the same however many stand beside it. BarChart's rule "Part of a whole is a bar too,
  never a pie" then needs a pointer to Meter. A Card title or heading says what is measured; there is no group piece.

### 7. What a screen reader hears
Why hard: label, value and detail are visible and also the meter's name and value, so they can be read twice; and a
meter must have a number, which an unknown one lacks.
- a. The whole piece is the meter: "Slots booked, meter, 52%, 33 of 64, below target". Over the limit its number is held
  at the maximum, as ARIA requires, and "109%, 70 of 64" is spoken as text. Without a bar it is plain text: "Evening,
  not enough data" (the dash is hidden), "Express, 50%, only 2 orders". `[ Slots booked 52% ████░░░ 33 of 64 ]` **Cost:** a
  link or help button sits beside it, not inside; value, detail and verdict must all be in the spoken value.
- b. Only the bar is the meter. `Slots booked 52% [ ████░░░ ] 33 of 64` **Cost:** label and value are heard twice.
- c. No meter; the bar is hidden and the text is read. `Slots booked 52% 33 of 64` **Cost:** nothing says it is a share.
- Recommendation: a, checked with VoiceOver and NVDA before release (`meter` was not tested here). If one fails, c.

### 8. Almost nothing and almost all
Why hard: 1 of 300 rounds to "0%", 299 and 301 of 300 to "100%", and the bar rounds with them.
- a. The text says "<1%", ">99%" or ">100%"; a fill, or a gap, that exists is at least as wide as the bar is high (6px).
  `<1% █░░░░░░░` **Cost:** in a 116px column 6px is 5% of the width, so 2% looks like 5%.
- b. Exact bar, rounded text. `0% ▏░░░░░░░` **Cost:** "0%" beside "1 of 300"; at 116px the sliver is under 0.5px.
- c. Exact bar, one decimal. `0.3% ▏░░░░░░░` **Cost:** precision nobody asked for on every other value.
- Recommendation: a. "0%" and "100%" then mean exactly none and exactly all.

### 9. How visible the rail is
Why hard: the rail shows where the whole ends and is all that zero draws, but it is about 1.2:1 on a Card.
- a. The rail Progress and Slider have. `████░░░░` **Cost:** people with low vision may miss the rail and have to
  rely on the text. Material requires an end mark on a track under 3:1.
- b. The rail with a `border-strong` edge. `████▭▭▭▭` **Cost:** 3.5:1 or more on a Card, but the edge takes 2 of the 6px
  and parts Meter from Progress and Slider unless they change too.
- c. The faint rail with a `border-strong` end mark. `████░░░░▕` **Cost:** the mark can be read as a target.
- Recommendation: a. The value is always there as text, and forced colors outlines the rail. For a stronger one, take b
  for all three pieces in one change.

### 10. A meter whose title already names it
Why hard: a "Storage used" Card holding one "Storage used" meter says it twice, but a meter must have a name.
- a. The label may be left out where a title or column heading gives the name. `[Storage used] 70% ███████░░░` **Cost:**
  a forgotten link to that heading leaves a meter without a name, so the piece must insist on one or the other.
- b. The label always shows. `[Storage used] Storage used 70% ███████░░░` **Cost:** seen and heard twice.
- Recommendation: a. Carbon also lets the label be hidden, never missing. In a stack every meter shows its label.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.

1. A new `Meter` with the `meter` role; GAPC-8 and GAPS-12 stay open for Progress as their own change. Recommended: 1a.
2. Good or bad news is an icon and words; the fill keeps the brand colour, though most systems colour the bar.
   Recommended: 2a. It differs from 2b mainly in colour: ask for a visual page if you want to compare them.
3. Unknown, or nothing to measure against: a dash, a dashed line and the reason. Recommended: 3a.
4. Not reliable: the number stays muted, with the reason and no bar. Recommended: 4a.
5. Below 200px the value moves under the label; only a word wider than the column breaks. Recommended: 5a.
6. Meters for any number of shares; BarChart only for "which is largest", and its rule will say so. Recommended: 6b.
7. The whole piece is read once as a meter; without a bar it is plain text. Recommended: 7a, or 7c if VoiceOver or
   NVDA fails on the `meter` role, which is untested.
8. "<1%", ">99%" and ">100%", with a smallest fill and gap of 6px. Recommended: 8a.
9. The rail is the faint one of Progress and Slider (about 1.2:1); the text carries the value. Recommended: 9a.
10. A single meter may leave its label out where a title or column heading names it. Recommended: 10a.
11. The value is a percentage and the optional detail an amount ("33 of 64"). Assumed.
12. Every scale starts at 0 and has a known maximum; a figure without one is a DescriptionItem. Assumed.
13. One size; a figure that must be large is a DescriptionItem. Assumed.
14. The verdict is good, bad or neither, with no middle step, as in DescriptionItem. Assumed.
15. A value can pass its maximum ("70 of 64"); the bar stops at full and the text does not. Assumed.
16. One request fills a stack, so a stack has one Retry. Assumed.
17. The three places in section 1 are real uses. Assumed.
18. The labels, numbers and reasons shown are typical. Assumed.
