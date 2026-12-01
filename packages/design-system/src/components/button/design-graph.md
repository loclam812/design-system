# Design graph: Button link variant

## 1. Job

People who fill an auth form or read a short sentence trigger a secondary action that reads as text, such as
"Forgot password?" or "Create an account". Places:

- `apps/showcase/src/examples/sign-in/sign-in-form.tsx`: "Forgot password?" in the password label row, and
  "Create an account" at the end of a sentence under the form.
- `apps/showcase/src/examples/sign-in/register-form.tsx`: "Sign in" at the end of a sentence.
- `packages/design-system/agents/auth-page.md`: the auth recipe copies the same "Forgot password?" button.

## 2. Existing pieces

- `Button variant="ghost" size="sm"`: fits partly. It has the right behaviour (an action, `type="button"`, focus
  ring) but looks like a button: 30px tall with horizontal padding and a hover fill. All three uses override it
  with `px-1.5 text-primary` (and `-my-1` in the label row) so it reads as a link.
- `BreadcrumbLink`: a styled `<a>` for navigation in a breadcrumb only; wrong place and wrong element.
- A plain `<a>`: navigation only, and the golden rules ask for library components.

So the first hard cell is "new variant of Button or a new TextLink component".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Placement | inline in a sentence, beside a field label, alone | "New to Praxis Mitte? Create an account" |
| Content | short, long label that wraps in a sentence | "Passwort vergessen?" (German, longer) |
| Container width | wide, below 480px, 320px | the auth form column at 320px |
| Interaction | rest, hover, focus-visible, pressed, disabled, loading | sending a reset link |
| Element | action (`<button>`), navigation (`asChild` with a router link) | "Sign in" switches screen |
| Mode and theme | light, dark, the `clinic` brand inputs | primary text on surface |
| Input method | pointer, keyboard, screen reader, touch | 24px minimum target on touch |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| rest | pointer enters | hover |
| hover | pointer leaves | rest |
| rest | Tab focus | focus-visible |
| focus-visible | Tab away | rest |
| rest, hover, focus-visible | click or Enter or Space | pressed, then rest (action runs) |
| rest | product sets disabled | disabled |
| disabled | product clears disabled | rest |

Loading is not a state of this variant (see hard cell 3).

## 5. Distinct states

### rest, inline in a sentence

```
New to Praxis Mitte? Create an account
                     ^^^^^^^^^^^^^^^^^
                     Button variant=link
                     primary text, no fill
```

### hover

```
New to Praxis Mitte? Create an account
                     ‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾
                     underline, primary-hover
```

### focus-visible

```
New to Praxis Mitte? [Create an account]
                     focus ring (2px, glow)
                     around the text box
```

### beside a field label

```
Password                Forgot password?
[Input type=password                   ]
FieldLabel ............ Button variant=link
row height stays the label height
```

### disabled

```
Password                Forgot password?
                        fg-muted, no
                        underline, not
                        clickable
```

Other combinations:
- pressed: same as hover because a text link needs no press offset; the button's `translate-y-px` is dropped.
- dark mode and `clinic` brand: same as rest because the colour is the `primary` token.
- 320px: same as rest because the text wraps with the sentence; beside a label it wraps under the label
  (hard cell 2).
- `asChild` with a router link: same as rest; it is navigation, never disabled (existing Button rule).

## 6. Hard cells

### 1. A Button variant or a new TextLink component

Why hard: it looks like a link but is usually an action, and the lint tells agents to look for a variant first.

- a. `variant="link"` on Button. Same `asChild`, `type` and focus behaviour; one name to learn.
  Cost: Button's `size` and `iconOnly` mostly do not apply to it.
- b. A new `TextLink` component. Cleaner API, no unused props.
  Cost: one more component, and agents must choose between two.

Recommendation: a. It is what the three uses already are (a Button restyled), and fewer components fit the
"pick and assemble" goal.

### 2. Height and padding

Why hard: inline in a sentence it must sit on the text baseline; beside a label it must not make the row taller.

- a. No height, no padding: the link is as tall as its line of text. Fits both places.
  Cost: the touch target is the text height (about 20px), under the 24px minimum.
- b. Control height (`h-control-sm`) with negative vertical margin to keep rows flat. Bigger target.
  Cost: inline in a sentence the hit area overlaps the lines above and below.
- c. Text height plus an invisible hit area of 24px through a pseudo-element. Fits both places and touch.
  Cost: a little more CSS.

Recommendation: c. It keeps the layout of a, the touch target of b.

### 3. Loading and disabled

Why hard: "Forgot password?" sends a request; a spinner inside a text link looks broken.

- a. Allow `loading` like other variants: spinner before the text.
- b. No `loading` on this variant; the product confirms with a toast (as the sign-in example already does).
  `disabled` stays.

Recommendation: b. A text action is short; the toast is the feedback.

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. Link look as `variant="link"` on Button, not a new component. Recommended: yes (1a).
2. Text height with a 24px invisible hit area. Recommended: 2c.
3. No `loading` on the link variant; disabled stays. Recommended: 3b.
4. Hover shows an underline; rest has none. Assumed.
5. Size `sm` and `iconOnly` have no effect on the link variant. Assumed.
6. Only the three auth uses need it today; no other screen in the repo shows a text action. Assumed.
