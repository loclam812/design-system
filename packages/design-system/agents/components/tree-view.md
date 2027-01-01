# TreeView

Things that nest, to open, act on or pick: one Tab stop, arrow keys, children loaded on demand, and checks that cascade.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/tree-view/tree-view.d.ts`.

Exports: `TreeView`.

- Use it for a hierarchy of any depth. One level of sections is an Accordion; one level of items is a List.
- Pass the whole shape in `items`; an item with `hasChildren` and no `children` loads them on demand: opening it calls `onLoadChildren`, a loading row shows until the children arrive, and `error` shows a row with Retry.
- The tree is one Tab stop: ↑ ↓, Home and End move between visible items, skipping disabled ones; → opens a parent or moves to its first child; ← closes a parent or moves to the parent. Enter runs `onAction` (and selects in single mode); Space picks. In right-to-left (inside DirectionProvider) → and ← swap and the chevron mirrors.
- `selectionMode="multiple"` checks a parent with all its children; a parent shows checked, partly checked or unchecked from its children. A disabled item keeps its state.
- Opening turns the chevron and fades the children in; closing is instant.
- Each level indents 16px, 12px below 480px of the tree's own width (an `@container`, so give it a width). Long labels truncate and show the full label in a Tooltip.
- All words come in `labels` (loading, error, retry, expand, collapse). No drag and drop.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the row, so nothing clips or covers it.
- In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
- In forced colors (Windows contrast themes) icons take the text colour of their row, a product's own icon colour included.
- Accessibility: `role="tree"` of `treeitem`s with `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` on parents, `aria-selected` (single) or `aria-checked` with `mixed` (multiple), and `aria-disabled`; name the tree with `aria-label` or `aria-labelledby` (required); one Tab stop, keys as above; the chevron, check box and icon are hidden from assistive tech; a loading row is a disabled treeitem, also announced by a polite `role="status"` beside the tree, and an error row is focusable with Retry on Enter; a truncated label also shows in a Tooltip on focus, which is not linked as a description, so the label is read once.
