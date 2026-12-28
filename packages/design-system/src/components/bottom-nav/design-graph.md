# Design graph: bottom navigation

Written together with `../top-nav/design-graph.md` ("the top graph"), which holds the decisions both share.

## 1. Job
People on a phone move between the three to five main sections with a thumb and always see which one they are in, instead
of opening the menu drawer first. Places:

- `apps/showcase/src/examples/today/today-example.tsx` and `appointments-example.tsx` at 390px: seven destinations in
  the sidebar, so the hard case of too many (assumed).
- `apps/showcase/src/examples/booking-form/booking-form-example.tsx` at 390px: a form with its own action bar (assumed).
- the screen of the top graph without a sidebar, below 640px (assumed).

## 2. Existing pieces
- `AppShell`: fits partly. Below 640px it hides the sidebar and offers a drawer. It has no place under `main`.
- `SideNav` / `SideNavItem`: fits partly. Same meaning (a `nav` of links, `aria-current="page"`, `asChild`), but a row
  with a 16px icon beside its label, and a forced-colors bar at the start of the row.
- `ActionBar`: wrong. It sits at the bottom too, but it is a `group` of a form's actions, not navigation.
- `Tabs`, `SegmentedControl`: wrong, for the reasons in the top graph.
- `NotificationCenter`: only its counter is of use, the 16px number on the corner of an icon, up to "9+".

AppShell and SideNav fit partly; whether to reuse them is hard cell 1 of the top graph.

No web system in the reference research has this piece (Carbon, Polaris, Fluent 2, React Spectrum, Atlassian). Material
3 and Apple have it on their own platforms.

## 3. Dimensions
| dimension | values | example |
| --- | --- | --- |
| Destination count | below 3, 3 to 5, 6 or more | the clinic shell has 7 |
| Current destination | one, one under More, none | none: a profile page, a page not found |
| Label | short, long, German | "Today", "Appointments", "Einstellungen" |
| Count on a destination | none, 1 to 9, "9+", on a destination under More | "Orders 4" |
| Container width | from 640px (not shown), 390px, 320px | 5 cells at 320px are 64px each |
| Container height | tall; below 400px (zoom of 400%, a small phone held sideways) | 320 × 256px |
| Interaction | rest, hover, pressed, focus-visible, current, current + each of these, More open | |
| Bottom edge | plain, a safe area, the on-screen keyboard | |
| Under or over the bar | a scrolling page, an ActionBar, a toast, a Sheet or Dialog | |
| Data | destinations known, loading, none, failed; count failed; a page is opening | |
| Input method | touch, pointer, keyboard, screen reader | |
| Mode and theme | light, dark, `clinic`, `warm`, forced colors, reduced motion, right-to-left | |

There is no disabled destination, as in the top graph.

## 4. States and transitions
| from | event | to |
| --- | --- | --- |
| a destination | tap, click or Enter | the page is opening; the old destination keeps the mark (top graph, hard cell 8) |
| page opening | it arrives / fails | the new destination is marked, focus on the page heading / a StatePage in `main`; the bar works |
| a destination | pointer over / press / leave | hover fill / pressed fill / rest |
| the current destination | tap | the same link again; the product may scroll `main` to the top |
| last control in the page | Tab | the first destination; every destination is a Tab stop, arrow keys do nothing |
| More | tap, Enter or Space | AppShell's drawer opens with every destination; focus inside it |
| drawer open | Escape, X, scrim / a destination chosen | closed, focus on More / the same, and the page is opening |
| bar shown, or drawer open from More | the container grows past 640px, or gets lower than 400px | bar and drawer leave; focus as below |
| menu button focused, or its drawer open | the container changes so that the bar shows | drawer closed; focus as below |
| destinations loading | they arrive / fail | the bar / no bar, and an Alert with Retry in `main` |
| destinations failed | Retry | destinations loading |
| a text field in the page | focus, the keyboard opens / closes | the bar stays, behind the keyboard / visible again, nothing has moved |
| a Sheet or Dialog | opens / closes | covers the bar with its scrim / the bar is back |
| count shown | reaches 0, or cannot be loaded | no count |

Focus that would be lost goes to the current destination in the piece that now shows (bar, sidebar or row; More when it hides
there), else to the first destination. Where only the menu button shows (a top navigation from 640px to its limit, or a low
container), it goes to the menu button.

## 5. Distinct states
### four destinations, 390px
```
│ main scrolls                       │
├──────────────═════─────────────────┤  2px primary line, on the page side
│   ⌂        [ ☰ ]      ♙       ⚙    │  icon 20px in a primary-soft pill
│ Today     Orders   People  Settings│  label 12px (caption); bar 56px
└────────────────────────────────────┘  equal cells, the whole cell is the link
```
### current destination, its neighbours, a count
```
   ⌂          [ ☰ ]       rest: fg-muted
 Today       Orders       current: primary-soft-fg, pill and line
   ♙³                     hover: surface-2, pressed: surface-3; current keeps its own
 People                   16px on the icon's corner, neutral Badge colours, "9+" above nine
```
### no current destination
```
│   ⌂          ☰        ♙       ⚙    │  no pill, no line, no `aria-current`;
│ Today     Orders   People  Settings│  the page heading says where people are
```
### keyboard focus
```
 ┏━━━━━━━┓
 ┃   ⌂   ┃   the ring inside the cell, so neither the
 ┃ Today ┃   screen edge nor the next cell clips it
 ┗━━━━━━━┛
```
### six or more destinations
```
│  ⌂      ▦      ♙      ⚗     ⋯   │  four and More, a button
│ Today Dates  People  Labs  More  │  with `aria-expanded`
```
### the current destination is under More
```
│  ⌂      ▦      ♙      ⚗   [ ⋯ ] │  More has the pill and the line;
│ Today Dates  People  Labs  More  │  its name says "More, current: Team"
```
### counts under More
```
│  ⌂      ▦      ♙      ⚗     ⋯⁷  │  the sum of the hidden counts;
│ Today Dates  People  Labs  More  │  its name says "More, 7 waiting"
                                      (with both: "More, current: Team, 7 waiting")
```
### More open
```
┌────────────────────┐░░░░░░░░░░
│ Navigation       ✕ │░░░░░░░░░░  AppShell's Sheet with SideNav,
│  Today             │░░░░░░░░░░  every destination, as today;
│ [Team]             │░░░░░░░░░░  covers the bar
```
### a long label at 320px
```
│   ⌂   │  [▦]  │   ♙   │   ⚙   │  the label breaks onto a second line
│ Heute │Termine│ Kunden│Einstel-│  and every cell grows with it
│       │       │       │lungen │  (56px to 72px)
```
### above it, a form's action bar
```
│              [Cancel] [Save]       │  ActionBar, in `main`
├────────────────────────────────────┤
│   ⌂        [ ☰ ]      ♙       ⚙    │  BottomNav
```
### a container lower than 400px, here 320 × 256px
```
│ ☰ ◆   Berlin…▾             🔔 (AH) │  no bar: the menu button and the
├────────────────────────────────────┤  drawer, as today; 200px for the page,
│ main                               │  139px above a form's ActionBar
```
### forced colors
```
├──────────────═════─────────────────┤  the line is Highlight, no pill
│   ⌂          ☰        ♙       ⚙    │  icons take the text colour;
│ Today     Orders   People  Settings│  the counter has an edge
```
### destinations loading
```
│  ▒▒       ▒▒       ▒▒       ▒▒     │  Skeleton ×4, role=status "Loading";
│ ▒▒▒▒     ▒▒▒▒     ▒▒▒▒     ▒▒▒▒    │  the bar keeps its height
```

Other combinations:

- from 640px: nothing is drawn; the sidebar, or the row or menu button of the top graph, takes over. Most phones held
  sideways are this case (assumed).
- a page is opening: same as four destinations with the old one marked; the progress line is the product's (top graph).
- 1 or 2 destinations: no bar, because Material too starts at three; the menu button and the drawer stay, as today.
- no destinations, or a list that failed to load: no bar and no menu button; when it failed, an Alert with Retry says so.
- five destinations: same as four, with 64px cells at 320px.
- above a safe area: same as four, with an empty strip of `surface` below the cells; no target lies in it.
- a scrolling page: same as four destinations, because `main` ends above the bar and nothing lies under it.
- right-to-left: same as each, mirrored; the first destination is at the right, the counter on the icon's end corner.
- dark mode, `clinic`, `warm`, reduced motion: same as each, because only tokens change and `theme.css` stops transitions.
  The bar's height does not follow `--control-h`, so `clinic` keeps its targets.
- in a preview (`EmbeddedScreen`, a frame): same as each, because the bar is a row of the shell, not fixed to the window.

## 6. Hard cells
### 1. A piece of its own, a part of AppShell, or SideNav laid flat
Settled in the top graph, hard cell 1 (SideNav laid flat is its option d); recommended there: a new row of AppShell under
`main`. What it adds here: while the bar shows, AppBar has no menu button, so there is one way to the sections. With three to
five destinations no drawer is left, so what a product keeps in SideNavFooter must also be in a user menu. The clinic shell
has its user only in that footer, but it has seven destinations, so More still leads there.
### 2. A long label at 320px
Why hard: five cells of 320px are 64px wide, about 60px for text. At 12px in Inter medium, measured: "Settings" 47px,
"Übersicht" 56px, "Lab results" 63px, "Einstellungen" 77px, "Appointments" 80px.
```
a.    ⚙          b.    ⚙          c.    ⚙
   Einstel-         Einstell…           (label only when current)
   lungen
```
- a. A one-word label chosen for the bar; one that still does not fit breaks at a hyphen onto a second line, and all cells
  grow. Cost: 16px of page; breaking well needs the page's `lang` or a soft hyphen from the product; Material says not to
  wrap in its bar, except when people enlarge text.
- b. One line, cut with "…". Cost: sections people cannot read; the same Material rule says not to truncate.
- c. Icons alone except for the current one. Cost: icons people must learn, and the cells move at every tap.
- Recommendation: a. The one-word label is the rule and the second line only the fallback, and nothing is unreadable;
  Material allows the same two lines in its rail. 11px text would not save it ("Einstellungen" is still 71px).
### 3. A sixth destination
Why hard: Material stops at five, Apple advises against a More tab, and the clinic shell has seven.
```
a. ⌂ ▦ ♙ ⚗ ⋯      b. ☰ Brand …  (no bar)      c. ⌂ ▦ ♙ ⚗ ⚙ ⚑ →
```
- a. Four and More, which opens the drawer that exists already, with every destination. When the current one is there,
  More carries the mark. Cost: the rest is two taps away, and the product must choose its first four.
- b. No bar: from six destinations the menu button and drawer stay, as today. Cost: the products that would gain most
  get nothing.
- c. The bar scrolls sideways. Cost: Material rules it out, and hidden sections give no sign.
- Recommendation: a. The drawer shows all of them, not only the rest, so its order is the one people know.
### 4. Where the bar comes in the reading order
Why hard: it is seen last, but navigation is wanted first, and a window zoomed to 400% is a phone with a keyboard.
```
a. skip link, bar at top, main, bottom bar      b. skip link, bar at top, bottom bar, main
```
- a. After `main`, as it looks. Cost: a keyboard user passes the page to reach it (a screen reader has the "Main"
  landmark); and after a choice focus would sit behind the new page, so the next Tab leaves it.
- b. Before `main`, placed below by layout. Cost: focus jumps from the top to the bottom of the screen and back up.
- Recommendation: a. Focus follows the eye. The product moves focus to the new page's heading (top graph, hard cell 8),
  which takes away the second cost, and the skip link stays first.
### 5. The on-screen keyboard
Why hard: a bar that rides on top of the keyboard takes 56px from the little that is left.
```
a. │ field │        b. │ field  │       c. │ field │
   │▒▒▒▒▒▒▒│ covers    │⌂ ☰ ♙ ⚙ │ rides    │▒▒▒▒▒▒▒│ bar removed
```
- a. Leave it to the browser. By default (`interactive-widget=resizes-visual`, MDN on the viewport meta tag) only the visual
  viewport shrinks, so the bar stays below, behind the keyboard. Cost: a form's ActionBar is behind it too, as today.
- b. The page sets `resizes-content`: the shell shrinks and both bars ride up. Cost: about 117px of bars over a keyboard.
- c. The shell removes the bar while a field has focus. Cost: the page jumps at each focus, and people who type on a
  hardware keyboard lose the navigation.
- Recommendation: a, with a rule that the product does not set `resizes-content`: nothing moves while people type. To check
  on a real iPhone and an Android phone before release; the browser tests have no on-screen keyboard.
### 6. The safe area
Why hard: `viewport-fit=cover`, which a product sets on its own page, changes who is responsible for all four edges.
```
a. │ bar     │ `surface` to the edge      b. │ bar     │
   │ ▬▬▬     │ inset as padding              └─▬▬▬─────┘ strip in the page's colour
```
- a. The bar adds the bottom inset below its cells, in its own colour, and AppShell adds the other three. Without `cover`
  the browser insets the page itself (webkit.org/blog/7929) and all are expected to be 0 (to check on a phone). Cost:
  AppShell has to handle sides it ignores today, or a phone held sideways hides content.
- b. The library ignores insets and says not to set `cover`. Cost: a strip below the bar, and a product that does set
  `cover` gets a bar under the home indicator.
- Recommendation: a. It is right with `cover` and without it.
### 7. A form's action bar above the bar, and a low screen
Why hard: two bars, about 117px together (56 and 61), and Save sits just above a destination. With AppBar that leaves 671px
of a 390 × 844px screen, but 83px at 320 × 256px (400% zoom), and 67px when a label takes two lines.
```
a. │ [Cancel] [Save] │      b. │ [Cancel] [Save] │      c. as a, but lower than 400px:
   │  ⌂   ☰   ♙   ⚙  │         └─────────────────┘         ☰ in AppBar, no bar, on every page
```
- a. Both stay at every height. Cost: 83px for a form at 400% zoom; a slip leaves the form, which the FormLayout rule
  catches ("Discard …?").
- b. The product leaves the bar out on form pages. For it: Material's bar is not for "single tasks", and Apple's rule to
  keep the bar visible excepts modals. Cost: the navigation comes and goes from page to page, and Cancel or the browser's
  Back is the only way out.
- c. Both stay, but in a container lower than 400px the bar gives way to the menu button and the drawer. Cost: a second
  switch, by height; a section is two taps away on such a screen.
- Recommendation: c. On a normal phone there is room, and AppShell keeps its sidebar beside a form too; a short single task
  can be a Dialog, which covers the bar. On a low screen a form gets 139px, not 83px, and any other page 200px, not 144px.
### 8. A toast on a phone
Why hard: Toaster is fixed to the bottom of the window, 16px up on a phone, so it lies over the bar; a toast with Undo
stays until people act.
```
a. │ ✓ Saved   Undo │      b. │                │      c. │ ✓ Saved   Undo │
   │  ⌂   ☰   ♙   ⚙ │         │ ✓ Saved   Undo │ bar     │ page           │
```
- a. The toast rises above the bar while the bar shows. Cost: the shell has to tell Toaster, which lives at the app's
  root, how high the bar is.
- b. It covers the bar. Cost: with Undo, the navigation is blocked until people close the toast.
- c. Toasts at the top on phones. Cost: they cover the brand and scope, and break "bottom right" for one width.
- Recommendation: a. It is the only one that hides neither the navigation nor the scope, and the cost is the library's.
### 9. Counts under More
Why hard: a count nobody sees does not help, but a sum adds up different things, and a number needs a unit.
```
a. ⋯⁷ "More, 7 waiting"      b. ⋯  no number      c. counts only on the four in the bar
```
- a. More shows the sum. Cost: it says how much waits, not where; people open the drawer to see.
- b. More shows nothing; the counts are in the drawer. Cost: waiting work stays unseen until somebody opens it.
- c. A destination under More may have no count at all. Cost: the drawer and the sidebar show less than they know.
- Recommendation: a. A count is only for work that waits (top graph, hard cell 6), so "waiting" is a unit all of them share.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.
1. A new row of AppShell under `main`, below 640px, in place of the menu button. Recommended: 1a of the top graph.
2. A one-word label; one that does not fit breaks onto a second line, never truncates. Recommended: 2a.
3. From six destinations: four and More, which opens the drawer with all of them. Recommended: 3a.
4. After `main` in the reading order, as it looks. Recommended: 4a.
5. The keyboard covers the bar; the product does not set `resizes-content`. Recommended: 5a.
6. The bar pads the bottom inset, AppShell the other three. Recommended: 6a.
7. The bar stays on form pages; in a container lower than 400px the menu button replaces it on every page. Recommended: 7c.
8. Toasts rise above the bar. Recommended: 8a.
9. More shows the sum of the counts it hides, named "7 waiting". Recommended: 9a.
10. No bar for one or two destinations: the menu button and the drawer stay. Recommended: ok.
11. With three to five, what SideNavFooter holds must also be in a user menu, since no drawer is left. Recommended: ok.
12. The bar does not hide while people scroll, though Material allows it. Recommended: ok.
13. 400px is the height below which the bar gives way. Assumed.
14. Navigation only: no action such as "New" in the bar. Assumed.
15. The clinic shell's first four are Today, Appointments, Patients and Lab results, with short labels for the bar. Assumed.
16. Icons stay outlined when current (Material and Apple prefer filled), because the icon set has no filled ones. Assumed.
17. The bar is optional, and a sidebar product can use it too; without it the menu button stays on phones. Assumed.
18. Demos: "Today" at 390px and 320px, in English and German, and the booking form with both bars. Assumed.
