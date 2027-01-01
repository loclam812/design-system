# DescriptionList

Label and value pairs for detail pages, and the key figures of a dashboard with their change and a link.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/description-list/description-list.d.ts`.

Exports: `DescriptionItem`, `DescriptionList`.

- Label and value pairs for a detail page, such as a customer's email, plan and phone, or an order's date, total and status.
- Pick 1 to 4 columns by how many pairs fit; the list collapses itself on narrow widths (inline: below 760px and 480px; stacked: below 686px, 480px and 290px).
- A phone number or code goes in a `<bdi>`, so right-to-left keeps its order.
- Keep labels short nouns; the value is the data, not a sentence. Long values such as emails wrap.
- `layout="inline"` (default) puts the label left and the value right. `layout="stacked"` puts a small label above a large value, for key figures such as totals or readings; add `unit`, which follows the value in small text, joined to it so the two stay on one line wherever the figure fits.
- Key figures on a dashboard are stacked items in one Card, 2 to 6 of them; `columns={4}` when wide.
- `change` holds the amount and the period only ("3 from last week", never "3 more"); `trend` draws the arrow and is read as "up" or "down". `tone` says whether the change is good or bad: it picks the colour, never the direction, and is read as "better" or "worse". Leave `tone` out when the change is neither.
- Words come in `labels` on DescriptionItem (up, down, better, worse), each holding its own punctuation and spacing.
- `action` is one link to the list behind the figure, such as `<Link href="/queue">Open the queue</Link>`.
- `chart` holds a Sparkline under the value: the figure's shape over time, never a second number.
- In forced colors (Windows contrast themes) `tone` has no colour, so "better" or "worse" is shown after the change, which makes the line longer.
- Accessibility: A native `dl` with a `dt` and a `dd` per item, grouped in `div`s, so a screen reader reads each term with its definition; the trend arrow is hidden and replaced by the words "up" or "down", and `tone` adds "better" or "worse" (all from `labels`), so colour never carries the change alone; it takes no focus of its own, and an `action` link is the caller's.
