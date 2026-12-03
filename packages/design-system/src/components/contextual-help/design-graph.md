# Design graph: contextual help

## 1. Job

People filling a form or tuning a setting open a short explanation next to its label when they need it ("What
counts as stock?", "How far ahead can people book?"), read it, maybe follow one link, and go back to the field.
Places:

- `apps/showcase/src/layouts/form-page.tsx`: beside "Price (EUR)", saying whether the price includes VAT and
  linking to the tax settings (assumed).
- `apps/showcase/src/layouts/settings-page.tsx`: beside "Book up to (days)", saying the window counts from today
  and bookings already made stay (assumed).
- `apps/showcase/src/examples/settings/settings-example.tsx`: beside "Online booking", saying what patients see
  on the clinic website (assumed).

Requested by issue #32 (Carbon Toggletip, Fluent 2 InfoLabel, React Spectrum ContextualHelp).

## 2. Existing pieces

- `Tooltip`: does not fit. It opens on hover and focus, holds no links or buttons (its own rule), and vanishes
  when the pointer leaves; touch has no hover.
- `Field` help text: fits partly. It is always visible under the control; one line is fine, three lines with a
  link on every field crowd the form.
- `Popover`: fits partly. It holds interactive content and closes on Escape and outside click, but nothing ties
  it to a label: each product would pick its own icon, size, name and width.
- `Button` with `iconOnly`: the trigger, not the whole piece.

Popover and Field help fit partly, so the first hard cell is "a new piece or Popover / help text".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | heading + one sentence, three sentences + a link, German length | "Wie weit im Voraus …" |
| Count | one per label; several in one form | Price, Stock, SKU each with one |
| Host | Field label, SettingRow title, a table header, a card title | |
| Container width | wide, below 480px, 320px | a phone |
| Trigger interaction | rest, hover, focus-visible, pressed, open | |
| Host state | enabled, disabled (help explains why), invalid | a field locked by plan |
| Mode and theme | light, dark, tenants, reduced motion | tokens only |
| Input method | pointer, keyboard only, screen reader, touch | |

Data: none; the content is static text the product passes.

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| closed | click, Enter or Space on the trigger | open; focus moves into the panel |
| open | Escape | closed; focus back on the trigger |
| open | click outside or on the trigger | closed; focus back on the trigger when it was inside |
| open | Tab past the last item in the panel | closed; focus moves to the next control after the trigger |
| open | the link | navigates (an external link opens a new tab, per Link's rules); the panel closes |
| closed | hover, focus | trigger hover or focus ring only; nothing opens |

## 5. Distinct states

### closed, beside a field label

```
Price (EUR) (?)                 Label + Button iconOnly ghost sm
┌──────────────────────┐
│ 24.90                │        Input
└──────────────────────┘
```

### open

```
Price (EUR) (?)
          ┌───────────────────────────┐
          │ Price                      │   Popover, heading
          │ Enter the price customers  │   text, wraps, max 280px
          │ pay, VAT included.         │
          │ Tax settings ↗             │   Link (optional)
          └───────────────────────────┘
```

### beside a SettingRow title

```
Book up to (days) (?)          [  60  ]   SettingRow, NumberInput
How far ahead people can book.
```

### 320px

```
Price (EUR) (?)
┌──────────────────────────────┐
│ Price                         │   panel shifts inside the
│ Enter the price customers     │   viewport, 16px from each edge
│ pay, VAT included.            │
└──────────────────────────────┘
```

Other combinations:
- disabled field: same as closed; the trigger stays enabled, because the help may say why the field is locked.
- invalid field: same as closed; the error stays in the Field message slot, never in the panel.
- German length: same as open; the text wraps, the heading wraps too.
- several in one form: same as closed, each beside its own label; opening one closes the other.
- dark mode, tenants: same as each state; tokens only. Reduced motion: the panel appears without motion.

## 6. Hard cells

### 1. A new piece or Popover / help text

Why hard: Popover and help text exist, and a wrapper is one more name.

- a. A `ContextualHelp` built on Popover and an icon Button: one icon, size, name pattern and width everywhere.
  Cost: one more component.
- b. Products compose Popover + Button themselves. Cost: different icons, missing names, panels of any width.
- c. Longer Field help text. Cost: every field carries three lines and a link all the time.

Recommendation: a.

### 2. How it opens

Why hard: hover feels lighter, but it cannot hold a link and does nothing on touch.

- a. Click, Enter or Space only (a toggletip); hover shows the button's hover fill only.
- b. Hover and focus open it, click pins it. Cost: accidental opens while moving to the field; two behaviours to
  learn; nothing on touch.

Recommendation: a.

### 3. Where the button sits and what it is called

Why hard: a button inside a `<label>` makes clicking the label hit the button and adds its name to the field's.

- a. After the label, outside the `<label>` element, named "About <label>" ("About Price (EUR)"); the field's name
  and description stay as they are.
- b. Inside the label. Cost: the field is announced as "Price (EUR) About Price (EUR)", and clicking the label
  opens the help instead of focusing the field.

Recommendation: a.

### 4. Focus when it opens

Why hard: focus staying on the button keeps people in the form; moving it lets them reach the link.

- a. Focus moves into the panel (a non-modal dialog named by its heading); Escape returns it. The link is
  reachable with Tab.
- b. Focus stays on the button and the text is announced. Cost: the link cannot be reached by keyboard.

Recommendation: a.

### 5. One icon or two

Why hard: React Spectrum offers "help" (?) and "info" (i); two icons ask people to learn a difference.

- a. One icon, a question mark in a circle.
- b. `help` (?) for "what does this mean" and `info` (i) for "what will happen". Cost: a choice on every use.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-03: every recommendation and assumption below, as written.

1. A new `ContextualHelp` on Popover and an icon Button. Recommended: 1a.
2. Opens on click, Enter or Space only; hover opens nothing. Recommended: 2a.
3. Sits after the label, outside `<label>`, named "About <label>". Recommended: 3a.
4. Focus moves into the panel; Escape returns it to the button. Recommended: 4a.
5. One icon: a question mark in a circle. Recommended: 5a.
6. Content: a heading, one to three sentences and at most one Link; no controls, images or lists. Assumed.
7. The panel is at most 280px wide, wraps, and stays 16px inside the viewport. Assumed.
8. The trigger stays enabled when its field is disabled. Assumed.
9. Opening one closes any other open one. Assumed.
10. The button name comes in `labels` (a function of the label: "About …"). Assumed.
11. Demos and uses: Price (EUR) on the form page, Book up to (days) on the settings page, Online booking in the
    clinic settings. Assumed.
