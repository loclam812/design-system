# CommentThread

A conversation about one record: oldest first, one level of replies, edit and delete, and a composer.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/comment-thread/comment-thread.d.ts`.

Exports: `CommentThread`.

- Use it for people talking about one record (a ticket, a customer, an order). For what happened to the record, use a Timeline; the two can sit side by side.
- Oldest first, the composer at the bottom; pass the latest page and `onShowEarlier` for older ones.
- One level of replies, two shown, then "Show n more replies".
- Times are absolute, like Timeline ("Today 14:05"); never "2 min ago".
- Plain text with line breaks; no mentions yet.
- Words come in `labels` (you, sending, retry, loading, emptyTitle, showEarlier, …).
- Only my comments get Edit and Delete. An edit marks the comment "(edited)"; a deleted comment with replies stays as "Comment deleted", without one it is removed.
- Show a sent comment at once with `status: 'sending'`; on failure set `status: 'failed'`, which offers Retry and Delete. Never drop what people typed.
- Keep the comment's `id` when the server confirms it: a changed id remounts the comment, so focus, an open reply and its draft are lost.
- ⌘/Ctrl + Enter sends, Enter adds a line. Loading, error and empty are built in; do not wrap it in another EmptyState.
- Accessibility: Comments are an `ol` named by `aria-label` or `aria-labelledby`, each an `article` with the author and a `time`, replies in a nested list, avatars hidden from assistive tech; the composer is a textarea named "Write a comment", "Reply to <name>" or the edit label (all from `labels`), where ⌘/Ctrl + Enter sends and Escape cancels a reply or edit; focus moves into the box when a reply or edit opens, back to the Reply link or actions button when it closes, and to the composer after a send or a confirmed or cancelled delete; when a pressed button leaves, focus moves to a comment ("Show n more replies": the first reply it showed; Retry: that comment; the last Show earlier: the first comment), unless it has moved elsewhere; delete and discard ask in an `alertdialog`; loading and error are `role="status"`. A failed send is announced politely: the sending text and the "Not sent" text share one `role="status"`; a sent comment is not announced.
