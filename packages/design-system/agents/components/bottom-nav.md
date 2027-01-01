# BottomNav

The main destinations in a bar at the bottom of a phone.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/bottom-nav/bottom-nav.d.ts`.

Exports: `BottomNav`, `BottomNavItem`, `BottomNavMore`.

- For 3 or more main destinations on a phone, with or without a sidebar. With 1 or 2 leave `bottomNav` out: the menu button and the drawer stay. With no destinations, or a list that failed to load, leave it out too.
- Up to 5 destinations are all BottomNavItems; from 6, four BottomNavItems and a BottomNavMore. Never more cells, and the bar never scrolls sideways.
- Navigation only: no action such as "New" in the bar.
- Labels are one word chosen for the bar; one that still does not fit breaks onto a second line, never truncates. Set the page's `lang`, so it breaks at a hyphen; a capitalised English word may not, so put a soft hyphen in it (`Appoint&shy;ments` in JSX text).
- It shows while the shell is narrower than 640px and at least 400px high, on every page, form pages too: a form's ActionBar sits on top of it. It does not hide while people scroll.
- The on-screen keyboard covers the bar; do not set `interactive-widget=resizes-content` on the page.
- With `viewport-fit=cover`, the bar pads the bottom safe area and AppShell the other three.
- With 3 to 5 destinations no drawer is left on a phone, so what SideNavFooter holds must also be in a user menu.
- `loading` only when the destinations depend on rights loaded later.
- Words come in `labels` (main, loading).
- Accessibility: A `nav` named "Main" (`labels.main`) of links after `main` in the reading order, as it looks; each is a Tab stop and arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
- **BottomNavItem**: One per main destination, the same destinations as the drawer's SideNavItems, with an outlined icon and a short label. The item of the current section is `active`; a page outside the sections marks none.
- **BottomNavItem**: Pass `asChild` with the router's link so navigation stays client-side. A tap on the current one is the same link again; the product may scroll `main` to the top.
- **BottomNavItem**: The current one has a soft pill behind its icon and a 2px `primary` line on the bar's upper edge; hover and press do not change it. The icon stays outlined.
- **BottomNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+", on the icon's corner. The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **BottomNavItem**: In forced colors (Windows contrast themes) the current destination has no pill; its line is Highlight.
- **BottomNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **BottomNavItem**: Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a pill so it does not rest on hue; the icon is hidden from assistive tech, and the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").
- **BottomNavMore**: From 6 destinations, after four BottomNavItems; the product chooses the four.
- **BottomNavMore**: When the current destination is one it hides, pass its label as `current`: More takes the mark and says so in its name ("More, current: Team").
- **BottomNavMore**: `count` is the sum of the counts it hides, a number up to 9, then "9+", named "7 waiting" (`labels.count`).
- **BottomNavMore**: Words come in `labels` (more, current, count).
- **BottomNavMore**: Accessibility: A button named "More" (`labels.more`) with `aria-expanded`, plus the hidden current destination and count; it opens the modal drawer, and focus returns to it when the drawer closes.
