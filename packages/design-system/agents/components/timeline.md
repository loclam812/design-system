# Timeline

What happened to one record, who did it and when: newest first, grouped by day.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/timeline/timeline.d.ts`.

Exports: `Timeline`.

- Use it for the history of one record (an order, a customer, a ticket). For an audit log people sort and filter, use a Table. Conversations with replies are not a timeline.
- Newest first, always; the timeline sorts what it is given. Day headings say Today, Yesterday, then the date; each event shows its time of day.
- Each event is one sentence in `title`, with the person who did it first in `<strong>`; a system event names no person. Add `change` (from → to), `badge` (the status it set) or `note`, never more than one.
- Notes show three lines, then Show more.
- Pass about 20 events, then `onShowOlder` appends the next page; set `showingOlder` while it loads and `olderError` when it fails. Focus moves to the first older event once it loads, unless focus has left the timeline.
- Loading, error and empty are built in (`loading`, `error` with `onRetry`, no events); do not wrap it in another EmptyState.
- Words come in `labels` (loading, error, retry, emptyTitle, emptyDescription, showOlder, olderError, showMore, showLess).
- In forced colors (Windows contrast themes) the connectors are drawn in the text colour and a note block has an edge.
- In forced colors (Windows contrast themes) event icons take the text colour around them.
- Accessibility: An `ol` named by `aria-label` or `aria-labelledby`, of day groups, each with a nested `ol` of events; an event is an `article` with a `time` element (`dateTime`), and its marker is hidden from assistive tech; a long note's Show more is a button with `aria-expanded` and `aria-controls`; Show older is `loading` while it fetches and, when it brings events, focus moves to the first new one so it survives the button leaving, unless focus has left the timeline; loading, error and a failed older page are `role="status"`, and the error has a Retry button.
