# AppShell

The application frame: side navigation, app bar and a responsive drawer.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/app-shell/app-shell.d.ts`.

Exports: `AppBar`, `AppShell`, `SideNav`, `SideNavFooter`, `SideNavItem`, `SideNavLabel`.

- Sidebar 220px for the main sections, one level only. Second-level navigation is Tabs inside the page.
- A product with 3 to 6 main sections of one or two words may do without the sidebar: pass `sidebar={false}`, put a TopNav and the brand in AppBar, and keep `nav` as the SideNav of the drawer, the same destinations with icons. With more than 6, keep the sidebar.
- Without a sidebar, the whole row or the menu button and drawer, never a More menu: `topNavFrom` is 1024 (the default), 768 for up to 3 short labels (or 1 or 2 destinations), or 1280 for long labels or search beside 6. Check it once in the longest language, with its counts.
- One set of main destinations is on screen at a time, whichever piece shows it, and it is always named "Main".
- No destinations, or a list that failed to load: pass `nav={null}` and leave out AppBar `nav`, so there is no menu button, no empty sidebar and no empty `nav`; when it failed, an Alert with Retry inside the page. While the list loads, `<TopNav loading />` in the bar and Skeleton rows with a "Loading" status in `nav`.
- While a page opens, the old destination stays marked and the page stays; after 150ms show a progress line with a "Loading page" status and set `aria-busy` on the content. When the page arrives, mark it and move focus to its heading; when it fails, a StatePage in the shell with the destination asked for marked. A page outside the destinations marks none.
- When the drawer is open and the shell becomes wide enough for the sidebar or the row, it closes. Focus that would be lost goes to the current destination in the piece that now shows, else the first one; without a sidebar, when only the menu button shows, to it.
- App bar 56px with global search and the user menu: the `search` slot holds a CommandPaletteTrigger that opens the CommandPalette (also on ⌘K / Ctrl+K).
- The shell fills the screen (`h-dvh`) and never grows with its content: the sidebar and the page scroll on their own, and the app bar stays put. Inside a frame or preview, pass `h-full` (or another fixed height) in `className`.
- The page scrolls inside `main`, not the window, so scroll restoration and `scrollTo` target the `[data-slot=app-shell-main]` element. A FormLayout page scrolls its own `[data-slot=form-layout-body]` instead.
- Page padding 24px, 16px below 640px. Below 640px (below `topNavFrom` without a sidebar) the navigation is a drawer behind the menu button.
- Tables use the full width; forms and reading content cap at about 720px.
- Error pages keep the AppShell around them, so navigation still works.
- For phones, `bottomNav` takes a BottomNav, with or without a sidebar: a row under `main` that replaces the menu button while the shell is narrower than 640px and at least 400px high. Lower than that (zoom, a phone held sideways) the menu button and drawer are back, on every page. Optional; without it the menu button stays on phones.
- With `bottomNav` the shell needs a height of its own (the default `h-dvh`, or a fixed one), because it also queries its height.
- With `viewport-fit=cover` the shell pads the top and side safe areas and the BottomNav the bottom one.
- Words come in `labels` (skipToContent, navigation: the drawer's title, close: its X).
- Accessibility: The first Tab stop is a link, hidden until it has focus and named by `labels.skipToContent`, that moves focus past the navigation to the page (left out inside EmbeddedScreen), so a product adds none of its own. The sidebar is an `aside` around a SideNav (`nav` named by `labels.main`), the app bar is the `header` (banner) and the page is `main` (to show AppShell inside a page that has its own `main`, wrap it in EmbeddedScreen); the current SideNavItem has `aria-current="page"`; below 640px the menu button (named by `labels.openNavigation`, `aria-expanded`) opens the sidebar as a modal drawer named by `labels.navigation` that traps focus, closes with Escape, its close button or a chosen link, and returns focus to the menu button (when the shell changes size instead, focus that would be lost goes to the current item of the BottomNav (or its More), sidebar or TopNav, else the first, or to the menu button when only that shows); without a sidebar the menu button shows below `topNavFrom`; the menu icon is hidden from assistive tech.
- **SideNav**: Words come in `labels` (main).
- **SideNavItem**: One item per main section, with an icon. The item of the current section is `active`.
- **SideNavItem**: Pass `asChild` with the router's link so navigation stays client-side.
- **SideNavItem**: `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
- **SideNavItem**: In forced colors (Windows contrast themes) the current item shows a Highlight bar at its start.
- **SideNavItem**: In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
- **AppBar**: 56px high. Slots: menu button (automatic), brand, TopNav (`nav`), search, right actions.
- **AppBar**: The menu button opens the AppShell drawer and only appears below 640px; without a sidebar, below the shell's `topNavFrom`. While the shell's BottomNav shows, it is gone.
- **AppBar**: `brand` is a link about 140px wide that opens the first destination, or a home page of its own on which nothing is marked. Below 640px show only its mark (about 28px) and keep its name for assistive tech.
- **AppBar**: Beside a TopNav, search is an icon button that opens the CommandPalette, not a field. Controls after the destinations are those that hold everywhere: a scope switch, a language switch, the bell and the user.
- **AppBar**: At 320px the scope, the bell and the user menu stay, the scope truncates, and "Language" moves into the user menu, where it opens a Dialog with a RadioGroup.
- **AppBar**: Words come in `labels` (openNavigation).
