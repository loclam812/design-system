# Design graph: the focus look

## 1. Job

Keyboard users see which part has focus, with the same mark on every part, so a screen never mixes focus styles.
Places: every focusable library part, the showcase site chrome, and custom focusable elements in products
(`focusRing`).

## 2. Existing pieces

Before this graph the library had five looks, measured in the browser on 2026-12-01:

- fields (Input, Textarea, OtpInput, Select and the picker triggers, Slider): border primary, 2px ring, 7px glow;
- actions and toggles (Button, Checkbox, Switch, SegmentedControl, RadioGroup, Breadcrumb, nav items, Calendar
  days, the Table scroll region, Stepper): a 3px ring, no glow;
- Accordion and ScrollArea: a 3px inset ring;
- TabsTrigger: a 2px inset outline;
- an open DatePicker, TimePicker or Combobox: the border only. Select kept its glow while open.

None fits as the one look, so the hard cell is which look wins.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Part kind | field, action, toggle, row inside a clipping container, wrapper around a hidden control | Input, Button, Switch, Accordion row, FileUpload zone |
| Input method | keyboard (`:focus-visible`), pointer | a click on a text field still shows focus; a click on a button does not |
| Popup | closed, open with focus inside | DatePicker calendar |
| State | rest, invalid, danger action | aria-invalid field, danger Button |
| Neighbours | alone, joined (ButtonGroup), clipped edge | the glow overlaps a joined neighbour |
| Mode and theme | light, dark, tenants | the glow follows `--glow` |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| rest | Tab onto the part | focused: ring and glow |
| focused | Tab away | rest |
| closed field | open its popup | open: the trigger keeps the ring and glow; a keyboard focus inside the popup shows its own ring |
| open | close (pick, Esc, outside) | focused trigger or rest |
| invalid field | focus | danger ring, no glow |

## 5. Distinct states

### focused

```
╭───────────────╮  2px ring --ring
│  Book a visit │  7px glow --glow
╰───────────────╯  Button, Input, Checkbox …
```

### focused inside a clipping edge

```
│▕ Overview ▏ Visits │  2px ring drawn inside
│ ‾‾‾‾‾‾‾‾‾          │  TabsTrigger, Accordion row, ScrollArea
```

### open field

```
╭ Pick a date    📅 ╮  ring and glow stay
╰──────────────────╯
 ┌ January 1990 ┐     Calendar: its own ring on a keyboard-focused day
```

### invalid or danger

```
╭ A12-3456 ───────╮  danger ring, no glow
╰─────────────────╯  aria-invalid field, danger Button
```

Other combinations:
- pointer click on a button: rest, because browsers do not match `:focus-visible` there.
- dark mode and tenants: same as focused because the ring and glow are tokens.
- joined buttons: same as focused; the focused button rises (`z-10`) and its glow covers the joins.

## 6. Hard cells

### 1. Which look is the one look

- a. Ring and glow everywhere (the field look); inset ring only where an edge clips. Cost: the glow overlaps joined
  or tightly packed neighbours.
- b. A 3px ring everywhere, no glow. Cost: drops the soft glow, which is the library's signature.
- c. Keep two tiers (fields glow, actions ring) and document it. Cost: people still see two looks.

Recommendation: a.

### 2. An open popup's trigger

- a. The trigger keeps the ring and glow while open, as Select did. Cost: with keyboard focus inside the popup, two
  marks show: the field being edited and the place inside it.
- b. Border only while open. Cost: after a pointer click nothing on screen shows focus.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01.

1. One look: a 2px ring with a 7px glow on every part; a 2px inset ring where the container clips; danger and
   invalid show the danger ring without glow. Decided: 1a.
2. Open field triggers keep the look while open. Decided: 2a.
3. The look lives in `src/lib/focus.ts` only; a test fails when a component draws its own. Assumed.
4. `focusRing` is exported for custom focusable elements, and the showcase chrome uses it. Assumed.
