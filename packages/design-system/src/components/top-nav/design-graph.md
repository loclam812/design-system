# Design graph: top navigation

Written together with `../bottom-nav/design-graph.md`. The decisions both share are hard cells 1, 2, 6 and 8 here.

## 1. Job
People who use a product with a handful of main sections and no sidebar see where they are and move to another section,
with the brand before the sections and the controls that hold everywhere (scope, language, notifications, user) after
them. No screen in the repository would use the piece as it stands today. Places:

- `apps/showcase/src/shell/site-header.tsx`: the showcase's hand-built top navigation, five destinations and a drawer. The
  map is checked against it, but it would not use the piece (hard cell 7).
- `apps/showcase/src/examples/today/today-example.tsx`: the same screen in a product with few sections (assumed).
- `apps/showcase/src/layouts/detail-page.tsx`: a page with its own row of Tabs under the navigation (assumed).

## 2. Existing pieces
- `AppShell`: fits partly. It has all a frame needs: the skip link, one `main` that scrolls, the drawer with focus
  return. But it always draws the 220px sidebar above 640px.
- `AppBar`: fits partly. It is the `header`, 56px high, with search, actions at the end and the menu button. It has no
  place for a brand or for destinations.
- `SideNav` / `SideNavItem`: fits partly. The meaning is right: a named `nav` of links, `aria-current="page"`, `asChild`
  for the router. The look is a column of full-width rows, and its forced-colors mark is a bar at the start of a row.
- `Tabs`, `SegmentedControl`: wrong. They switch views of the same content; Tabs stays the second level, inside the page.
- `site-header.tsx`: not a library piece. It follows the viewport, so it does not collapse in a frame, and the current page
  is marked by a fill, which forced colors remove. From 1024 to 1280px a menu repeats the row.

The reference systems disagree on the piece itself: Carbon puts "a small number of main sections" in its header; Atlassian's
new navigation and Material's app bar show no destinations there, and Polaris forbids them. This map follows Carbon, only for
products without a sidebar. Three library pieces fit partly, so the first hard cell is whether to reuse them.

## 3. Dimensions
| dimension | values | example |
| --- | --- | --- |
| Destination label | short, two words, German | "Orders", "Get started", "Kundenverwaltung" |
| Destination count | 0, 1 or 2, 3 to 6, more than 6 | six: Overview to Settings |
| Current destination | one, none | none: a profile page, a search result, a page not found |
| Count on a destination | none, 1 to 9, more than 9, not known yet | "Orders 4" |
| Controls | none, user only, scope + language + bell + user, with search | "Berlin", "DE" |
| Container width | from the row's limit, 640px to the limit, below 640px, 320px | a tablet in portrait; a preview frame |
| Interaction | rest, hover, pressed, focus-visible, current, current + each of these | |
| Data | destinations known, loading (they depend on rights), none, failed; count failed; a page is opening | |
| Page below | plain, its own Tabs, a FormLayout with its own scroll, an error page | |
| Input method | pointer, keyboard, screen reader, touch | |
| Mode and theme | light, dark, `clinic` (32px controls), `warm` (12px radius), forced colors, reduced motion, right-to-left | |

There is no disabled destination: a link is never disabled (`Link` rule). An empty section stays and explains itself in
the page (Apple's rule for tab bars); one a person has no right to open is left out.

## 4. States and transitions
| from | event | to |
| --- | --- | --- |
| page opened, no focus | Tab, then Enter / Tab | the skip link shows; focus moves to `main` / to the menu button if shown, then the brand |
| brand focused | Tab | each destination in turn, then each control; every one is a Tab stop, arrow keys do nothing |
| a destination | pointer over / press / leave | hover fill / pressed fill / rest |
| a destination | click or Enter | the page is opening; the old destination keeps the mark (hard cell 8) |
| page opening | it arrives / takes more than 150ms | the new destination is marked, focus on the page heading / progress line and status |
| page opening | another destination is chosen / it fails | that one opens instead / a StatePage in `main`, the destination asked for is current |
| any page | a page outside the destinations opens | no destination is marked |
| row shown | the container becomes narrower than the limit | the menu button replaces it; focus on a destination moves to the button |
| menu button | click, Enter or Space | the drawer opens, focus inside it |
| drawer open | Escape, X, scrim / a destination chosen | closed, focus on the menu button / the same, and the page is opening |
| drawer open, or menu button focused | a change of width removes the menu button | drawer closed; focus moves as below |
| destinations loading | they arrive / fail | the row or menu button / brand and controls, and an Alert with Retry in `main` |
| destinations failed | Retry | destinations loading |
| count shown | reaches 0, or cannot be loaded | no count; never "0" and never an error on the bar |

When the piece that holds focus leaves, focus goes to the current destination in what replaces it (row, sidebar, BottomNav),
else to the first one, or to the menu button when only that shows. AppShell does not do this today: its drawer stays open
when the container widens, and the button it returns focus to is then hidden.

## 5. Distinct states
### wide, from the row's limit (1024px unless the product says otherwise, hard cell 4)
```
┌──────────────────────────────────────┐
│ ◆ Brand [Orders] Stock Team  Berlin▾ │  AppBar, 56px: brand, TopNav,
│         ‾‾‾‾‾‾‾‾          DE▾ 🔔 (AH)│  Select ×2, NotificationCenter,
├──────────────────────────────────────┤  Avatar in a DropdownMenu
│ PageHeader                           │  main scrolls; the bar stays put
└──────────────────────────────────────┘
```
### current destination, its neighbours, a count
```
  Overview   [ Orders ]   Stock (4)   Badge without a dot, neutral
  fg-muted   primary-soft fill, primary-soft-fg
             ══════════  2px primary, on the bar's lower edge
  hover: surface-2, fg    pressed: surface-3
  current + hover, current + pressed: the same as current
  focus-visible: the ring inside the item; a current one keeps its fill and line
```
### no current destination
```
│ ◆ Brand  Orders  Stock  Team      (AH) │  no fill, no line, no `aria-current`;
│ PageHeader "Your profile"              │  the page heading says where people are
```
### a page is opening, after 150ms
```
│▔▔▔▔▔▔▔▔▔▔                              │  the product's progress line and
│ ◆ Brand [Orders] Stock Team       (AH) │  role=status "Loading page"; the page
│ the old page, `aria-busy`              │  on screen keeps the mark
```
### the row is wider than its place (text enlarged, or a limit set too low)
```
│ ◆ Brand ‹rders [Stock] Team Custo›  (AH) │  the row alone scrolls sideways, and
│                ═══════                   │  the current item is scrolled into view
                                              (the line is drawn inside, so not clipped)
```
### narrow, from 640px to the limit
```
│ ☰ ◆ Brand      Berlin▾ DE▾ 🔔 (AH) │  menu button (Button, ghost)
```
### drawer open
```
┌────────────────────┐░░░░░░░░░░
│ Navigation       ✕ │░░░░░░░░░░  AppShell's Sheet, 280px
│ [Overview]         │░░░░░░░░░░  the same destinations as
│  Orders        (4) │░░░░░░░░░░  SideNavItem rows, with icons
```
### phone, 320px
```
│ ◆  Berlin, Mitte…▾     🔔 (AH) │  the brand is its mark; the scope
├────────────────────────────────┤  truncates; language is in the user menu
│ BottomNav, or ☰ at the start   │  see the bottom navigation graph
```
### destinations loading
```
│ ◆ Brand  ▒▒▒▒▒  ▒▒▒▒  ▒▒▒▒▒     (AH) │  Skeleton ×3, role=status "Loading"
```
### no destinations, or the list failed to load
```
│ ◆ Brand                         (AH) │  no empty `nav`, no menu button;
│ ⚠ Sections could not load.   [Retry] │  only when it failed: Alert in main
```
### forced colors
```
│ ◆ Brand   Orders   Stock   Team      │  no fill; the 2px line is Highlight
│           ══════                     │  focus is an outline inside
```

Other combinations:

- loading below the limit: same as narrow; the drawer shows Skeleton rows and the same status until the list arrives.
- 1 or 2 destinations: same as wide, with the 768px limit.
- more than 6 destinations: not this piece. SideNav has room.
- right-to-left: same as each, mirrored, because the bar is laid out from its start; the drawer opens at the right.
- dark mode, `clinic`, `warm`, reduced motion: same as each state, because only tokens change and `theme.css` ends every
  transition. `clinic` items are 32px high; WCAG 2.5.8 asks for 24 (w3.org/WAI/WCAG22/Understanding/target-size-minimum).
- in a preview (`EmbeddedScreen`): same as each state without the skip link, and `main` is a `div`.
- a page with its own Tabs, a FormLayout page, an error page: same as wide or narrow; only the inside of `main` differs.

## 6. Hard cells
### 1. Reuse SideNav or a new row, in AppShell or outside it (shared with the bottom navigation)
Why hard: AppShell owns skip link, `main` and drawer but is built around a sidebar; SideNav has the right meaning and the
wrong shape.
```
a. AppShell ─ AppBar ( brand · TopNav · controls )     b. AppShell ─ TopNav bar      c. product's own frame
            ─ main                                                ─ main                TopNav, main, BottomNav
            ─ BottomNav                                           ─ BottomNav
d. AppShell ─ AppBar ( brand · SideNav as a row · controls ) ─ main ─ SideNav as a row of cells
```
- a. AppShell stays the one frame and can do without its sidebar. `TopNav` is only the row of destinations, inside AppBar,
  which gains a place for it and the brand; `BottomNav` is a row under `main`. Cost: more to explain, and a product draws
  one list up to three ways: text in the row, icon over a short label in the bottom bar, SideNavItem with icon in the drawer.
- b. As a, but the top navigation is a whole bar that replaces AppBar. Cost: two `header` pieces to keep equal by hand.
- c. Both outside AppShell. Cost: each product writes the skip link, the one `main`, the drawer and the scroll again, as
  `site-layout.tsx` and `site-header.tsx` do today.
- d. As a, but SideNav takes all three shapes, so a product learns one piece and passes one list. Cost: its rules fit one
  shape: a 16px icon beside every label, `h-control` rows, a forced-colors bar at the row's start; SideNavLabel and
  SideNavFooter have no place in a row, and a phone's shorter label nowhere to go.
- Recommendation: a. One frame means one skip link and one `main`, and a product can change its navigation without changing
  its pages. Against d: only the meaning is shared; every rule about the look would start with "in a row".
### 2. How the current destination is marked (shared)
Why hard: the fill of SideNavItem is faint, and an underline is already the mark of Tabs, which can sit just below.
From the tokens, over the three tenants: `primary-soft` on `surface` is 1.15 to 1.19:1 in light and 1.29 to 1.33:1 in
dark, current text against its neighbours 1.30 to 1.54:1, a `primary` line on `surface` 5.15 to 7.51:1.
```
a. Overview [Orders] Stock    b. Overview  Orders  Stock    c. Overview [Orders] Stock
                                           ══════                       ════════
```
- a. The fill only, as in SideNav. Cost: people who see hue poorly can miss it, and forced colors need another mark.
- b. The line only (Carbon). Cost: with page Tabs below, two rows look like one level.
- c. The fill and a 2px `primary` line on the bar's edge that faces the page. Cost: more ink, not the same as the sidebar.
- Recommendation: c. The fill ties it to SideNav, the line can be seen without hue and becomes the Highlight mark in
  forced colors, and the pair cannot be read as Tabs. BottomNav uses the same pair, with the line on its upper edge.
### 3. What takes over when the row has no room, from 640px up
Why hard: a sidebar product shows its navigation here, but six destinations do not fit. Brand, controls, padding and gaps
take about 520px (140px brand and 310px controls, assumed). Labels in Inter 14px medium, measured, with SideNavItem's
padding: Overview, Orders, Stock, Customers, Reports, Settings 467px; Übersicht, Bestellungen, Lagerbestand,
Kundenverwaltung, Auswertungen, Einstellungen 699px; Orders, Stock, Team 189px.
```
a. ☰ ◆ Brand   Berlin▾ 🔔 (AH)   b. ◆ Brand   Berlin▾ 🔔 (AH)   c. ◆ Brand   Berlin▾ 🔔 (AH)
                                    [Orders] Stock Team  …         BottomNav up to the limit
```
- a. The menu button and AppShell's drawer, as below 640px today. Carbon does this with its header links, and the
  showcase header below 1024px. Cost: a section is two clicks away, and the current one is named only by the page.
- b. A second row, about 44px. Cost: 100px of bars above the page; the six German labels still overflow below 747px.
- c. The bottom bar. Cost: a phone pattern at the far edge of a laptop window; Material says its bar is not for desktop.
- Recommendation: a. The drawer exists, takes any labels, and hard cell 4 spares the products whose row fits.
### 4. At which width the row gives way
Why hard: CSS cannot collapse by whether text fits, and the width needed runs from about 710px (three short labels) to
1220px (six German ones).
```
a. ◆ [Übersicht] Bestellungen Mehr▾   b. limit 768, 1024 or 1280px: row, or ☰   c. …lungen Auswertun→   d. always 1024px
```
- a. What fits stays; the rest goes into a More menu, as Fluent asks for its TabList. Cost: a measuring script, a jump on
  first paint, a second overflow place beside the drawer, and the current section can hide in it.
- b. The whole row or the drawer, at one of three limits the product names: 768px for up to three short labels, 1024px by
  default, 1280px for long labels, or search beside six. Cost: the product must look once at its longest language, with its
  counts. (Script is needed here too, but only to close the drawer and move focus, not for the layout.)
- c. The row scrolls sideways at every width, as TabsList does. Cost: hidden sections with little sign that they exist;
  Fluent's TabList does not scroll.
- d. One limit for all. Cost: three short labels hide behind a menu button up to 1024px though they fit from 710px, and six
  German ones do not fit above it.
- Recommendation: b. Room left: 57px (three labels, 768px), 35px (six English, 1024px), 59px (six German, 1280px). A count
  takes 32px ("9+" 40px), a search button 38px: so one count, or search without counts, and six English with search need
  1280px. Beyond that a product takes shorter labels ("Kunden", "Lager" save 129px) or the sidebar. Labels never truncate or
  wrap. Enlarged text can still make a row too wide; then it scrolls sideways, so nothing is unreachable (decision 9).
### 5. The controls at 320px
Why hard: 288px are left between the paddings, and brand plus four controls want about 460px.
```
a. ◆ Berlin, Mi…▾   🔔 (AH)      b. ◆ Brand              ⋯      c. ◆ Brand       🔔 (AH)
                                                                   Berlin, Mitte        ▾
```
- a. The brand becomes its mark; scope, bell and user stay; the scope truncates (about 170px, 130px beside a menu button).
  Below 640px "Language" in the user menu opens a Dialog with a RadioGroup, since a DropdownMenu is for actions, not for
  choosing a value (its rule). Cost: the language is two steps further away.
- b. All controls fold into one ⋯ menu. Cost: the scope, which decides what every page shows, and the unread count hide.
- c. The scope takes a second row. Cost: 44px of every phone screen.
- Recommendation: a. The scope and the bell matter on every page; a language is chosen once.
### 6. A count on a destination (shared)
Why hard: a number needs a unit to make sense, and the bell already counts, in red.
```
a. Orders (4)   name: "Orders, 4 open"      b. Orders •   name: "Orders, new"
```
- a. A number, up to 9 and then "9+" like the bell, with the exact number and its unit in the link's name. Cost: the
  product writes the words for the unit.
- b. A dot. Cost: it says something changed, not how much, and in forced colors a dot is one more mark to explain.
- Recommendation: a, only for work that waits in that section; what happened belongs to the bell. It has the neutral Badge
  colours in the row and on the phone's icon, so the same number looks the same and red stays the bell's.
### 7. What scrolls, and whether the bar sticks
Why hard: a page without a sidebar looks like a website, where the window scrolls.
```
a. ┌ bar ─────┐ stays      b. ┌ bar ─────┐ sticky      c. (bar scrolls away)
   │ main   ↕ │               │ page     │ window ↕       page        window ↕
```
- a. As AppShell today: a row above `main`, and `main` scrolls. Cost: scroll restoration must target `main`, and a phone
  browser's own bars do not shrink while people scroll (assumed; check on a phone).
- b. The window scrolls under a sticky bar, as on the showcase site. Cost: a second scroll model; FormLayout and SplitLayout
  need a parent with a height; focus can land under the bar; it does not work in a frame.
- c. Not sticky. Cost: the scope and the sections are out of reach on a long list.
- Recommendation: a. It can never cover anything. A documentation site with a footer, like the showcase, keeps its header.
### 8. While a page opens, and where focus goes then (shared)
Why hard: on a slow connection a click shows nothing, and in a client-side router focus stays on the link.
```
a. [Orders] Stock   progress line, then  Orders [Stock]      b. Orders [Stock]   at once, over the old page
```
- a. The mark stays on the page on screen. After 150ms the product shows a progress line and a "Loading page" status, as
  `site-layout.tsx` does; the new page is marked when it arrives and the product focuses its heading. Cost: the first 150ms
  show only the pressed fill; the next Tab starts in the page, not at the next destination.
- b. The chosen destination is marked at once. Cost: `aria-current` names a page that is not there yet.
- Recommendation: a. The mark stays true. PageHeader and StatePage headings can already take focus after a route change, and
  SplitLayout has the same rule for a record. From BottomNav, focus left on the link would be behind the whole new page.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.
1. New parts of an AppShell that can do without its sidebar: `TopNav`, a row in AppBar, and `BottomNav`, a row under `main`;
   SideNav is not stretched to do it (1d). Recommended: 1a.
2. The current one has the SideNav fill and a 2px line on the page side. Recommended: 2c (a visual page on request).
3. Below its limit the row becomes the menu button and the drawer. Recommended: 3a.
4. The product names the limit: 768, 1024 (default) or 1280px. Recommended: 4b.
5. At 320px the brand is its mark, scope, bell and user stay, the language opens from the user menu. Recommended: 5a.
6. A count is a number up to "9+", with its unit in the link's name. Recommended: 6a.
7. `main` scrolls and the bar is a fixed row, as in AppShell today. Recommended: 7a.
8. The old destination stays marked until the new page is there; then its heading gets focus. Recommended: 8a.
9. A row that is still too wide scrolls sideways, with the current destination in view. Recommended: ok.
10. One set of main destinations on screen at a time, whichever piece shows it, always named "Main". Recommended: ok.
11. A count only for work that waits in the section, never for news. Recommended: ok.
12. The count is (a) neutral in both bars, or (b) red like the bell. Recommended: a.
13. The brand opens (a) the first destination, or (b) a home page of its own, on which nothing is marked. Recommended: a.
14. A page outside the destinations marks none of them. Recommended: ok.
15. Three to six destinations, of one or two words. Assumed.
16. One level: no submenus in the row. Assumed.
17. Text without icons in the row. Assumed.
18. The brand is about 140px wide, its mark about 28px. Assumed.
19. Controls: a scope switch of about 160px, a language switch, the bell and the user. Assumed.
20. Search, when a product has it, is an icon button that opens the CommandPalette, not a field. Assumed.
21. Destinations are normally known at once; Skeletons only when they depend on rights loaded later. Assumed.
22. AppShell closes its drawer when the container becomes wide, for the sidebar as well. Assumed wanted.
23. The showcase site keeps its own header; its missing forced-colors mark is a separate fix. Assumed.
24. Demos: the "Today" screen without a sidebar, wide and at 320px, in English and German. Assumed.
