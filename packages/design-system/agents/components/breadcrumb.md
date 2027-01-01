# Breadcrumb

Shows where a page sits in the hierarchy and links back up.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/breadcrumb/breadcrumb.d.ts`.

Exports: `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`.

- Shows where the page sits in the hierarchy. The last item is the current page and is not a link.
- Hidden on top-level pages.
- `className` styles the inner list; other props go to the nav.
- Words come in `labels` (breadcrumb).
- Accessibility: a `nav` landmark named "Breadcrumb" (`labels.breadcrumb`) around an ordered list; the last item is `aria-current="page"` and not a link; each link is a Tab stop followed with Enter; the `/` separators are CSS content, not DOM text.
