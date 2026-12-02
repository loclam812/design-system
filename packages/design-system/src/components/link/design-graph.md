# Design graph: link

## 1. Job

People move to another page, record or site from text or from a short standalone line, and can tell a link from
plain text and from a button, by sight, by keyboard and by screen reader. Places:

- `apps/showcase/src/layouts/dashboard-page.tsx`: "Open the orders" under a key figure.
- `apps/showcase/src/examples/today/today-example.tsx`: "Open the review queue", "Open the queue".
- `apps/showcase/src/layouts/split-page.tsx` and `examples/lab-results/`: "Back to inbox", "Back to results".

All five use `<Button variant="link" asChild><a href>` today. Requested by issue #15; states from its attached
`motion-states.md` (Link).

## 2. Existing pieces

- `Button variant="link"`: fits partly. It looks like a link and wraps in a sentence, but it is a button styled as
  text; as `asChild` over an `<a>` it carries button rules (no disabled, no spinner), and it has no visited state and
  no external-link mark.
- `BreadcrumbLink`, `SideNavItem`: wrong; each is a link for its own navigation pattern.
- A raw `<a>`: the lint does not stop it, so each product styles its own links.

Button fits partly, so the first hard cell is "a new piece or Button variant link".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Placement | inside a sentence, standalone on its own line | "Read the [refund policy]." / "Open the orders" |
| Destination | same app, another site (new tab) | the help centre |
| Content | short, long and wrapping, German length | "Zahlungsbedingungen anzeigen" |
| Interaction | rest, hover, focus-visible, pressed, visited | |
| Availability | available, not available right now | a report not ready yet |
| Routing | plain href, a client-side router link | react-router `Link` |
| Mode and theme | light, dark, tenants | tokens only |
| Input method | pointer, keyboard, screen reader | |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| rest | pointer over | hover colour; a standalone link gains its underline |
| rest | Tab | focus ring |
| hover / focus | press | pressed colour |
| any | activate | navigation; an external link opens a new tab |
| rest | the page was visited (inline links) | visited colour |
| unavailable | — | plain text, not a link |

## 5. Distinct states

### inline

```
Read the refund policy before you pay.
         ‾‾‾‾‾‾‾‾‾‾‾‾‾               underlined, primary
```

### standalone

```
Open the orders                      primary, underline on hover only
```

### external

```
Help centre ↗                         icon; "(opens in a new tab)" for screen readers
```

### visited (inline)

```
Read the refund policy               visited colour
```

### focus-visible

```
⟦Open the orders⟧                     focus ring
```

### unavailable

```
Report not ready yet                 plain muted text, no link
```

Other combinations:
- long label: same as inline; wraps like text.
- router link: same as each state; the router's link renders under `asChild`.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or Button variant link

Why hard: Button variant link already looks right in most places.

- a. A `Link` that renders an `<a>` (or the router's link through `asChild`) for navigation; Button variant link
  stays for actions shown as text (Forgot password? that opens a form, Register, Clear). Cost: one more piece and a
  rule for which is which; five showcase spots move to Link.
- b. Keep Button variant link with `asChild`. Cost: no visited state, no external mark; navigation keeps button
  rules.

Recommendation: a.

### 2. Underline

Why hard: an underline is noisy in UI lines, but colour alone does not mark a link inside text.

- a. Inline links (inside a sentence) are always underlined; standalone links underline on hover. One prop, `inline`.
- b. Always underlined. Cost: noise on every "Open the …" line.
- c. Never underlined. Cost: a link in a sentence is told apart by colour only, which fails people who do not see
  the colour.

Recommendation: a.

### 3. Visited

Why hard: a visited colour helps in content but is noise in app navigation that people repeat every day.

- a. Visited colour on inline links only (content, help text); standalone links never change.
- b. Visited colour everywhere. Cost: half the navigation looks different after a day of use.
- c. Never. Cost: content pages lose a cue the issue lists.

Recommendation: a.

### 4. External links

Why hard: a new tab surprises people unless they are told.

- a. `target="_blank"` adds an ↗ icon after the text, "(opens in a new tab)" for screen readers and
  `rel="noopener noreferrer"`, automatically.
- b. An `external` prop the product sets. Cost: forgotten, so new tabs open without warning.

Recommendation: a.

### 5. Unavailable

Why hard: a disabled link is not a thing in HTML; `aria-disabled` links still look clickable.

- a. No disabled state: when the destination is not available, render plain text (the rule Button already has for
  links).
- b. `aria-disabled` with muted styling. Cost: a focusable element that does nothing.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `Link` for navigation; Button variant link stays for actions shown as text. Recommended: 1a.
2. Inline links always underlined, standalone links on hover; one `inline` prop. Recommended: 2a.
3. Visited colour on inline links only. Recommended: 3a.
4. `target="_blank"` adds the ↗ icon, the screen-reader note and `rel`, automatically. Recommended: 4a.
5. No disabled link; plain text when unavailable. Recommended: 5a.
6. Hover and pressed colours fade with the 150ms token; the visited colour is `primary-press`. Assumed.
7. The screen-reader note comes from a `labels` prop (`newTab`), defaulting to "(opens in a new tab)". Assumed.
8. The five navigation spots in the showcase move to Link; the action spots stay Button variant link. Assumed.
