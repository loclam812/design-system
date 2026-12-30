# Design graph: typing a date or a time

Covers `DatePicker`, `DateRangePicker` and `TimePicker`. Review finding GAPC-2 (dates and times cannot be typed)
and the part of FORM-3 about the unnamed popups of DateRangePicker and TimePicker.

## 1. Job

People who know the date (a birthday, an invoice date, a deadline) type it; people who do not, pick it from the
calendar. The same for a time that is not one of a set of slots (opening hours, a reminder). Places:

- `apps/showcase/src/examples/new-patient/new-patient-example.tsx`: the date of birth, decades from today, where
  paging a calendar is slowest.
- `apps/showcase/src/examples/booking-form/booking-form-example.tsx`: the day of the booking (typed or picked);
  its time stays a `TimePicker` with slots.
- `apps/showcase/src/layouts/settings-page.tsx`: opening hours, "from" and "to" as free times (assumed).

## 2. Existing pieces

- `DatePicker`: fits partly. The field is a button that opens the calendar; its rule says typing is not supported
  in v1. It reports a date only when one is picked and has no way to report "no date". `calendarProps` moves it to
  a far month with dropdowns, which is still several presses per date.
- `DateRangePicker`: fits partly. The field shows the range in words; presets cover the common ranges.
- `TimePicker`: fits for slots only, by its own rule ("real slots, not a free clock").
- `Input` with `type="date"` or `type="time"`: fits partly. Typing works and a phone shows its own picker. The
  format follows the browser's language, not the app's, the look differs in each browser, and the calendar cannot
  be themed.
- `NumberInput`: the precedent for typed values. It reports what the text reads as on every keystroke, keeps what
  was typed, rewrites the text on blur and Enter (formatting, rounding), reports a text that is not a number as a
  value of its own, apart from empty, and draws no message: the `Field` shows the error.
- `Field`: owns the one message under the control and the control's description. Errors come on submit; after
  that, the fields that show an error are re-checked on every keystroke.

DatePicker fits partly, so the first hard cell is "what the field is: a text field, segments, or a button".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| What is entered | a date, a range, a free time, a slot | 24.12.2026; 09:30 |
| Locale order | day first with dots, day first with slashes, month first, year first | de 24.12.2026, en-GB 24/12/2026, en-US 12/24/2026 |
| Typed text | empty, complete, short, digits only, two-digit year, not a date, letters | "24.12.26", "24121984", "31.02.2026", "tomorrow" |
| Digits and calendar | Latin digits and Gregorian; other digits or calendars in the locale | ar-EG, fa-IR, th-TH |
| Limits | none, earliest, latest, single days closed | no future dates; no weekends |
| Value | none, a date, a text that is not a date, a date set from outside | a record loads after the form shows |
| Field | rest, focused, typing, calendar open, disabled, read-only, invalid, required | a required date of birth |
| Container width | wide, a 140px field, below 480px, 320px | a date in a table filter |
| Mode and theme | light, dark, forced colors, right-to-left (digits stay left to right), reduced motion | an Arabic form |
| Input method | keyboard, paste, pointer, touch with an on-screen keyboard, screen reader | a date pasted from an email |

## 4. States and transitions

"Leaving the field" is Tab or a press elsewhere.

| from | event | to |
| --- | --- | --- |
| empty | focus | empty, focused: the placeholder shows the format |
| empty, focused | leaving the field | empty |
| empty, a date, not a date | type or paste | typing: each key tells the product what the text reads as; the text is not rewritten |
| typing | leaving the field or Enter, the text reads as a date | a date: the text is rewritten with two-digit day and month and a four-digit year |
| typing | leaving the field or Enter, the text is not a date | not a date: the text stays as typed |
| typing | leaving the field or Enter, the text is empty | empty |
| typing | Enter inside a form | as the three rows above, then the form submits as from any text field |
| not a date, a date outside the limits | the product's check runs (on submit) | the same state with the Field's error under it |
| a date | Tab through without typing | a date (the text is not read again) |
| a date | the product sets another date | a date, the text replaced |
| any, enabled | press the calendar button, or Alt+↓ in the field | calendar open on the typed date, else the month the product set, else today |
| calendar open | pick a day | a date, calendar closed, focus in the field |
| calendar open | Escape or a press outside | the state before, focus in the field |

What each state reports:

| the field holds | the product is told | a form receives |
| --- | --- | --- |
| nothing | no date | an empty string |
| a date, inside or outside the limits | the date | `yyyy-MM-dd` |
| a text that is not a date | "not a date", apart from "no date" | the text as typed (decision 5) |

## 5. Distinct states

### Empty, focused

```text
Date of birth
┌─────────────────────────┬───┐
│ dd.mm.yyyy              │ ▦ │
└─────────────────────────┴───┘
  Day.Month.Year, e.g. 24.12.1984
  Input + Button ghost "Open calendar";
  the line under it is Field help text
```

### A date

```text
┌─────────────────────────┬───┐
│ 24.12.1984              │ ▦ │
└─────────────────────────┴───┘
```

### Not a date, after the product's check

```text
┌─────────────────────────┬───┐  2px danger edge
│ 31.02.1984              │ ▦ │
└─────────────────────────┴───┘
  Enter a date like 24.12.1984
  (Field error, the product's words)
```

### Outside the limits, after the product's check

```text
┌─────────────────────────┬───┐
│ 03.01.2020              │ ▦ │
└─────────────────────────┴───┘
  Choose a date from 01.01.2024
  (Field error, the product's words)
```

### Calendar open

```text
┌─────────────────────────┬───┐
│ 24.12.1984              │ ▦ │
└─────────────────────────┴───┘
  ┌───────────────────────────┐
  │ ‹  December ⌄  1984 ⌄   › │
  │ Mo Tu We Th Fr Sa Su      │
  │ …  22 23 [24] 25 26 …     │
  └───────────────────────────┘
  Calendar in a Popover, as today
```

### A free time

```text
Opens at
┌───────────────┐
│ 09:30         │   Input, 24-hour, no popup
└───────────────┘
```

Every other combination:

- Not a date or outside the limits, before the product's check: same as "a date" in look, because the Field shows
  errors on submit.
- Short and digits-only texts ("24.12.84", "24121984"): same as "a date", because they are rewritten on leaving
  the field.
- Disabled: same as `Input`, the calendar button disabled. Read-only: same as `Input`, without the button.
- Dark, forced colors: same rules as today's field; the button's icon takes the text colour.
- Right-to-left: the field and the button swap ends; the digits stay left to right.
- 320px and a 140px field: same as wide; the text is ten characters and the button a 36px square.
- A slot: same as today's `TimePicker`.
- A range: same as today's `DateRangePicker` (decision 8).
- A free time that is empty, not a time, or outside its limits: same as the date states without the button,
  because the contract is the same (the text stays, the product is told, the Field shows the error).
- Touch: same field with the numeric keyboard (decision 10).

## 6. Hard cells

### 6.1 What the field is

Hard because the three shapes in the references cannot be mixed.

- a. A text field with a calendar button at its end. People type or paste a whole date; the button opens the
  calendar. Carbon and Atlassian do this (read 2026-12-29). Cost: the library must parse text.
- b. Segments: day, month and year as three spin fields, as React Spectrum does. No parsing, exact for a screen
  reader. Cost: pasting a date and typing eight digits in a row need their own handling, and it is a large piece
  of new code.
- c. The field stays a button; a text field sits above the calendar inside the popup. Cost: two steps to type, and
  a form cannot be filled by Tab and typing.

```text
a. │ 24.12.1984        │ ▦ │
b. │ 24 . 12 . 1984      ▦ │
c. │ 24 Dec 1984         ⌄ │ → popup with a field
```

Recommendation: a.

### 6.2 Whether DatePicker itself changes

Hard because a product can notice every part of the change:

- the field is a text input, no longer a button with `role="combobox"`, so tests that look for that role, and
  code that passes button props or a ref to it, change;
- the product is now also told "no date" and "not a date", where it was only ever told a date;
- the placeholder is the format ("dd.mm.yyyy"); words such as "Pick a date" no longer fit, and the calendar popup
  takes its name from elsewhere;
- a product's own way of writing the date in the field cannot be read back, so it applies only to the
  calendar-only field.

Options:

- a. `DatePicker` is typed from 0.13 on, with a calendar-only variant for a date nobody knows by heart (the next
  free delivery day). All four points go under "Breaking". Cost: products update.
- b. `DatePicker` stays a button; typing is opt-in. No break. Cost: the better default is the one nobody turns on.
- c. A new piece for the typed field; `DatePicker` stays as it is. Cost: two date pieces to explain and keep in
  step.

Recommendation: a. The four references whose date pages could be read (Carbon, Atlassian, React Spectrum,
Polaris) all allow typing, and the version is below 1.0.

### 6.3 When the text is read, and how

Hard because rewriting the text can change the date: the locale's own short form has a two-digit year in German
and US English, so 24.12.1940 would be written "24.12.40" and read back as 2040.

- a. The product hears what the text reads as on every key, as with `NumberInput`; the text is rewritten only on
  leaving the field and Enter. It accepts the locale's order with ".", "/", "-" or a space between the parts, one
  or two digits for day and month, two or four for the year, and digits alone ("24121984"). It writes the locale's order
  and separator with a two-digit day and month and always a four-digit year, in Latin digits and the Gregorian
  calendar in every locale. A text nobody touched is never read again. Cost: other digits and calendars are a
  stated limit.
- b. A mask that puts the separators in while typing. It teaches the format. Cost: masks fight paste, Backspace
  and screen readers.
- c. The text is read only on leaving the field and Enter. Cost: the product cannot clear an error while the
  person fixes the text, which the `Field` rule asks for.

Recommendation: a. A two-digit year means the year within 80 years back and 20 ahead of today, and a century
earlier when that would be after the latest allowed date (a birth date is never in the future). The four digits
written back show the person what was read (assumed numbers).

### 6.4 A text that is not a date: who says so

Hard because the value is a date and the text is not one, and the `Field` owns the one message under the control.

- a. As `NumberInput`: the text stays as typed, the product is told "not a date", and the product's check puts
  the error in the `Field` on submit, then re-checks on every key. The words are the product's. Cost: nothing
  shows on leaving the field unless the product's form checks on blur.
- b. The piece marks itself invalid on leaving the field and draws its own message. The person hears at once. Cost: an
  exception to the form rule, two owners of one message slot, and the piece needs words in every language.
  React Spectrum shows such errors after blur or on submit (read 2026-12-29).
- c. The field goes back to the last date on blur, or its text is replaced by "Invalid date". Cost: what was
  typed is thrown away, and the one wrong digit cannot be fixed.

Recommendation: a.

### 6.5 What a form receives for a text that is not a date

- a. The text as typed. A server that expects `yyyy-MM-dd` refuses it, so the mistake is seen. Cost:
  `NumberInput` sends an empty string in the same case; the two differ until that is changed.
- b. An empty string, as `NumberInput`. Cost: in an optional field "31.02.1984" is saved as "no date" without a
  word.

Recommendation: a.

### 6.6 Limits and closed days for typed text

- a. A typed date before the earliest, after the latest or on a closed day is kept and reported like any date;
  the product's check names the limit in the `Field`, as with "Enter 1 to 365" for a number. The calendar
  disables the same days. Atlassian leaves typed text to the product in the same way (read 2026-12-29). Cost: a
  form without a check accepts a date the calendar would not.
- b. The piece refuses such a date on leaving the field with its own message. Cost: as 6.4b.
- c. The date moves to the nearest allowed day. Cost: the value changes behind the person's back.

Recommendation: a.

### 6.7 A typed range

- a. Two date fields, "From" and "To", over one calendar and the presets. An end before the start is an error on
  "To", not a silent swap.
- b. One text field holding "24.12.2026 – 02.01.2027". Cost: an error cannot point at the wrong half.
- c. The range stays pick-only, with its words ("Last 7 days") in the field.

```text
a. From [ 24.12.2026 ▦ ]  To [ 02.01.2027 ▦ ]
b. [ 24.12.2026 – 02.01.2027        ▦ ]
c. [ Last 7 days                    ⌄ ]
```

Recommendation: c in 0.13, a in a later release. Ranges are mostly presets, and a is a second piece of work.

### 6.8 A time that is not a slot

Hard because a typed time shares nothing with `TimePicker` but the name: no popup, no slots, no booked times.

- a. A small new piece, a typed 24-hour field. It accepts "9", "930", "9:30" and "09.30" and writes "09:30"; ↑ and
  ↓ step by the minutes the product sets (1 when none) and stop at 00:00 and 23:59. Empty, not a time, earliest
  and latest follow the date contract. Cost: one more piece to name and document.
- b. `TimePicker` without slots becomes that typed field. One name for "a time". Cost: two modes with no shared
  part, and every slot option is ignored in one of them.
- c. A rule that says "use `Input type="time"`". No code. Cost: the browser shows 12-hour time with AM and PM in
  some languages, against the library's 24-hour rule, and the look differs per browser.

Recommendation: a.

### 6.9 On a phone

Hard because the numeric keyboard has no separator on some phones, and the full keyboard is slow for digits.

- a. The numeric keyboard; digits alone are enough ("24121984"), and the calendar button stays beside it.
- b. The text keyboard. Cost: three keyboard switches per date.
- c. The phone's own date picker (`type="date"`) on touch. The best wheel. Cost: a different control per device,
  and the format follows the phone, not the app.

Recommendation: a. Nobody has tried it on a real phone yet; that check is part of the work.

### 6.10 How the format is told

Hard because the `Field` owns the control's description, and Carbon asks for a format that people can see without
relying on the placeholder (read 2026-12-29).

- a. The placeholder shows the format, taken from the locale, and the rule says: the Field's help text gives the
  format with an example. The demos do so. Cost: a line under each date field, and a product can leave it out.
- b. The placeholder alone. No extra line. Cost: it disappears on the first key and not every screen reader
  announces it; this is what Carbon warns against.
- c. The piece adds its own hidden description. Cost: it collides with the description the `Field` sets, and
  sighted people get nothing.

Recommendation: a. Reading is lenient, so only the order of day and month has to be known.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-29: every recommendation and assumption below, as written.

1. The date field is a text field with a calendar button. Recommended: 6.1a.
2. `DatePicker` is typed by default from 0.13, with a calendar-only variant; four breaking points. Recommended:
   6.2a.
3. The product hears the value on every key; the text is rewritten on leaving the field and Enter, always with a
   four-digit year, Latin digits and the Gregorian calendar. Recommended: 6.3a.
4. A text that is not a date stays; the product is told and shows the error through the `Field`, with its own
   words. Recommended: 6.4a.
5. A form receives the text as typed when it is not a date. Recommended: 6.5a.
6. A typed date outside the limits is reported as a date; the product's check names the limit. Recommended: 6.6a.
7. Two-digit years: 80 years back and 20 ahead, never after the latest allowed date. Assumed numbers.
8. `DateRangePicker` stays pick-only in 0.13; two typed fields come later. Recommended: 6.7c.
9. A free time is a small new typed 24-hour piece; `TimePicker` stays for slots. Recommended: 6.8a.
10. On touch: the numeric keyboard, digits alone accepted. Recommended: 6.9a.
11. The format is the placeholder plus the Field's help text. Recommended: 6.10a.
12. A date set from outside replaces the text; Alt+↓ opens the calendar on the typed date; Escape returns focus to
    the field. Assumed.
13. The popups of `DateRangePicker` and `TimePicker` get an accessible name (FORM-3) in the same change; the
    filter popups of `FilterBar` named in the same finding too. Assumed.
14. Demos: the date of birth in the new-patient example, and opening hours on the settings page. Assumed.

Added on 2026-12-29 after the final review, confirmed by the owner on 2026-12-30: the calendar button is named "Open
calendar" and then the field ("Open calendar Start"), as the ✕ is ("Clear Supplier"), and the popup is named like the
field, as the popup of `TimePicker` is, so two date fields in one form can be told apart. A time the product did not
take over is put back on leaving the field, as a date is.

From decision 6: a day the calendar closes can still be typed, whichever prop closes it. A text that is not a date and a
day outside the limits must end in an error, the owner said on 2026-12-30. The form still shows it, in its own words
and on submit; `dateProblem` tells it which limit was broken, so no form compares dates by itself, and every showcase
form with a typed date shows the error.

Deferred, by name: shorthand such as "today" or "+7" (no reference documents one, and the letters differ by
language); a list of suggested times under the free time field; the typed range of 6.7a.
