# Design graph: number input

## 1. Job

People enter an exact number (a price, a quantity, a measurement, a number of days) and get it right the first
time, in their own number format, without the field changing it behind their back. Places:

- `apps/showcase/src/layouts/form-page.tsx`: the New product form gains a Pricing section with a price in euros
  (two decimals) and the stock quantity (a whole number from 0) (assumed).
- `apps/showcase/src/layouts/settings-page.tsx`: Scheduling gains "Book up to" a number of days ahead (1 to 365),
  a setting that applies on change (assumed).
- `apps/showcase/src/examples/team/team-example.tsx`: the invite dialog asks for the number of seats (1 to 50)
  (assumed).

## 2. Existing pieces

- `Input` with `type="number"`: fits partly. The browser draws its own spin buttons, the scroll wheel changes the
  value while the page scrolls, it accepts "e" and "-" anywhere, rejects a decimal comma in some browsers, and
  reports an empty string for anything it cannot parse, so "12,5" can vanish silently.
- `Input` with `inputMode="decimal"` inside `InputGroup` with `InputGroupAddon` (the demo's "68.5 kg"): fits
  partly. The keyboard and the unit are right, but nothing parses, formats or steps the value, so every product
  writes its own parsing.
- `Slider`: wrong for exact values; its own rule says only when an approximate value is fine.
- `SegmentedControl`: fits only for 2-5 fixed values (the Slot length setting), not for a free number.

Input fits partly, so the first hard cell is "a new piece or Input with rules".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Kind of number | whole (quantity, days), decimal (measurement), money (two decimals) | 12, 68.5, 1,234.50 |
| Locale | dot decimal, comma decimal, grouping | en "1,234.5", de "1.234,5" |
| Range | none, min only, min and max, negative allowed | stock from 0; days 1 to 365 |
| Value | empty, zero, typical, at the limit, out of range, not a number | "", 0, 366, "12a" |
| Unit | none, a suffix unit, a currency | "days", "kg", "EUR" |
| Content | short, long number, German label length | 1,000,000.00 |
| Container width | wide, below 480px, 320px | a dialog on a phone |
| Interaction | rest, hover, focus-visible, disabled, read-only, invalid | |
| Input method | keyboard, pointer, touch (numeric keypad), screen reader, scroll wheel | |
| Commit | in a form saved by a button, in a setting that applies on change | |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| empty | type digits | the typed text shows as typed; no formatting while focused |
| typed | blur | the value is shown formatted ("1.234,50"); with fixed decimals it is first rounded to them, so the shown, reported and submitted numbers agree |
| typed | Enter, with fixed decimals | the value is rounded to them before the commit and before the form submits |
| typed | text that is not a number ("12a") | the text stays; on submit the Field shows "Enter a number" |
| typed | a number outside min or max | the text stays; on submit the Field shows the range ("Enter 1 to 365") |
| any | ↑ / ↓ | one step up or down, stopping at min and max |
| any | Shift + ↑ / ↓ | ten steps |
| any | + / − button (counts only) | one step; the button at the limit is disabled |
| any | scroll wheel over the field | nothing changes; the page scrolls |
| filled | select all, Delete | empty; the value is `null`, never 0 |
| in a setting | blur or Enter with a valid value | the setting saves and a toast confirms |
| in a setting | blur with an invalid value | the field shows the error and the setting keeps its last saved value |
| disabled or read-only | any | no change; help text says why |

## 5. Distinct states

### rest, with a unit

```
Price *
[ 1,234.50                     EUR ]   Input + InputGroupAddon
Prices include VAT.                    FieldMessage (help)
```

### focused, editing

```
Price *
[ 1234.5|                      EUR ]   raw text, no grouping
```

### a count, with buttons

```
Seats
[ − ][      3      ][ + ]   ButtonGroup-like, 44px touch targets
```

### at the limit

```
Seats
[ − ][     50      ][ + ]   + disabled at max
```

### invalid

```
Book up to *
[ 400                         days ]   aria-invalid
Enter 1 to 365.                        FieldMessage (error)
```

### empty

```
Stock
[                              pcs ]
```

### below 480px

```
Same as rest; the field takes the full width, buttons keep 44px.
```

Other combinations:
- comma-decimal locale: same as rest, formatted per locale ("1.234,50").
- disabled, read-only: same as rest, with the Input's disabled or read-only look.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or Input with rules

Why hard: Input plus `inputMode` almost works, and a new piece costs a name.

- a. A `NumberInput`: a text input with the right keypad (`inputMode`), locale-aware parsing and formatting, min,
  max, step, arrow keys, and the value as a number or `null`. Cost: one more component and a parser to keep right.
- b. Rules for Input (`inputMode`, a pattern, the product parses). Cost: every product parses "12,5" its own way;
  the silent-vanishing value and the scroll-wheel change stay.

Recommendation: a.

### 2. Step buttons

Why hard: + and − help with small counts but crowd a price or a measurement.

- a. Always + and −. Cost: noise on prices; a price is never stepped by one cent.
- b. Never; arrow keys only. Cost: touch users cannot step a count.
- c. + and − only for counts (whole numbers with a small range), turned on per field; arrow keys always work.

Recommendation: c.

### 3. Out of range and not a number

Why hard: correcting the value for people is fast but hides their mistake; an error is honest but slower.

- a. Keep what they typed; the Field shows the error on submit, like every other field (form validation rule);
  arrow keys and buttons never go past the limits.
- b. Clamp on blur (400 becomes 365). Cost: the value changes without people noticing.
- c. Block keys that would leave the range. Cost: people cannot type "1" on the way to "100" when min is 10.

Recommendation: a.

### 4. Formatting

Why hard: grouping helps reading large numbers, but reformatting while typing moves the cursor.

- a. Raw while focused; formatted in the locale on blur (grouping, fixed decimals for money). Parsing accepts
  the locale's decimal separator and ignores its grouping.
- b. Never formatted; a dot as the decimal separator. Cost: "1000000" is hard to read; comma locales break.
- c. Formatted while typing. Cost: cursor jumps, a known source of bugs.

Recommendation: a.

### 5. Unit and currency

Why hard: currency symbols sit before or after the number depending on the locale.

- a. The unit or currency code sits after the number, in the InputGroupAddon slot ("EUR", "kg", "days"), and the
  label names it too, as InputGroup already rules. Cost: "€" before the number in English is not shown.
- b. The currency symbol formatted into the value per locale. Cost: the symbol becomes part of the text people
  edit.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `NumberInput`. Recommended: 1a.
2. + and − only for counts, turned on per field; arrow keys always. Recommended: 2c.
3. Keep what people typed; the Field shows the error on submit; steps never pass the limits. Recommended: 3a.
4. Raw while focused, formatted in the locale on blur. Recommended: 4a.
5. Unit or currency code after the number, in the addon slot, and in the label. Recommended: 5a.
6. The value is a number or `null` for empty, never 0 for empty; the scroll wheel never changes it; Shift + arrow
   moves ten steps. Assumed.
7. In a setting that applies on change, the value saves on blur or Enter when valid; an invalid value shows the
   error and keeps the last saved value. Assumed.
8. Demos: price and stock in the New product form, "Book up to" days in Settings, seats in the Team invite.
   Assumed.
9. With fixed decimals, blur and Enter round the value (12.345 becomes 12.35) and report it before the commit. Decided by
   the owner on 2026-12-23.
