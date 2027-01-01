# TopNav

The main destinations in the app bar, for a product without a sidebar.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/top-nav/top-nav.d.ts`.

Exports: `TopNav`, `TopNavItem`.

- For 3 to 6 main sections of one or two words, one level only, text without icons, no submenus. With more, or with a sidebar, use SideNav; views inside a page are Tabs.
- Put it in AppBar `nav` of an AppShell with `sidebar={false}`. Below the shell's `topNavFrom` it gives way to the menu button and the drawer.
- Labels never truncate or wrap. A row that is still too wide (enlarged text) scrolls sideways, with the current destination in view.
- A section with nothing in it stays and explains itself in the page; one a person has no right to open is left out. No disabled destination.
- Destinations are normally known at once; `loading` only when they depend on rights loaded later.
- Words come in `labels` (main, loading).
- Accessibility: A `nav` named "Main" (`labels.main`) of links, each a Tab stop in order; arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
- **TopNavItem**: One per main section, a word or two, the same destinations as the drawer's SideNavItems. The item of the current section is `active`; a page outside the sections marks none.
- **TopNavItem**: Pass `asChild` with the router's link so navigation stays client-side.
- **TopNavItem**: The current one has the sidebar's soft fill and a 2px `primary` line on the bar's lower edge; hover and press do not change it.
- **TopNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **TopNavItem**: In forced colors (Windows contrast themes) the current destination has no fill; its line is Highlight.
- **TopNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **TopNavItem**: Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a fill so it does not rest on hue; the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").
