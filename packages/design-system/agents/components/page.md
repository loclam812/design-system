# Page

Page padding and a header with breadcrumb, meta, secondary and primary actions.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/page/page.d.ts`.

Exports: `Page`, `PageHeader`, `PageHeaderMeta`.

- Padding 24px, 16px below 640px; 24px between the header and the content, on every page. In an app without AppShell, where a wrapper already pads the page, set `flush` so the content lines up with the rest; ListLayout, DetailLayout, SettingsLayout and DashboardLayout take it too.
- Accessibility: A plain `div` with no role; the `main` landmark comes from AppShell.
- **PageHeader**: Title is the list name or the object name. The description or meta line sits under it.
- **PageHeader**: One primary action, on the right. Secondary actions sit to its left and fold into ⋯ below 640px.
- **PageHeader**: Below 480px the actions take a full row and the primary action stretches to the right edge, so the edges line up.
- **PageHeader**: Breadcrumb only on pages below the top level.
- **PageHeader**: One h1 per page: use `headingLevel={2}` when the header sits inside a region that already has the page h1.
- **PageHeader**: 24px from the header to the content, on every page.
- **PageHeader**: Words come in `labels` (moreActions).
- **PageHeader**: Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, with `tabIndex={-1}` so the page can focus it after a route change; the `breadcrumb` comes before it in reading order; secondary actions are outline buttons, and below 640px a button named by `labels.moreActions` (icon hidden) opens a menu of them with the menu's arrow keys, Escape and focus return; the primary action is the caller's.
