# Pagination

Moves through long lists page by page, collapsing distant pages.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/pagination/pagination.d.ts`.

Exports: `Pagination`.

- Always 7 slots, so Next never moves under the cursor while you click through.
- The last page shows the total; "10 11 12" would only take space.
- "…" always hides 2 or more pages; a single hidden page is shown as its number.
- Expects 1 <= page <= pageCount.
- In right-to-left (inside DirectionProvider) the previous and next chevrons mirror.
- Words come in `labels` (navigation, previousPage, nextPage, page, count).
- Focus stays on the clicked control after re-render; if that control becomes disabled or goes away, focus moves to the current page. A page that arrives after focus moved to another control leaves it there.
- In forced colors (Windows contrast themes) the current page is filled.
- Accessibility: a `nav` named "Pagination" (`labels.navigation`) of buttons named "Previous page", "Next page" and "Page n", each a Tab stop; the current page is `aria-current="page"`; an unavailable Previous or Next is `disabled`; the "…" gaps are hidden; focus stays on the clicked control after a page change, or moves to the current page when that control becomes disabled; the page count (`showCount`) is a polite live region, so a page change is announced.
