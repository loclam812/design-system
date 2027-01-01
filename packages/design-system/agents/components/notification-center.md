# NotificationCenter

A bell in the app bar with the unread count, opening a panel of notifications that link to their records.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/notification-center/notification-center.d.ts`.

Exports: `NotificationCenter`.

- Put it in AppBar `actions`, before the user menu. One per app.
- The counter shows up to 9, then "9+"; the bell's name carries the exact number ("Notifications, 12 unread"). Only a page of notifications is loaded, so pass `unreadCount` with the server's exact total; without it the bell counts the unread items passed in.
- Opening the panel marks nothing; opening an item marks it read (in `onOpen`); Mark all as read clears the rest.
- Each item is one sentence with the person first in `<strong>`, and links to its record. No menu per item.
- Newest first under day headings, with times like Timeline. Pass about 20, then `onShowOlder`.
- Loading, error and "You're all caught up" are built in. New notifications update the counter; this piece shows no toast.
- Words come in `labels` (bell, unread, markAllRead, loading, error, retry, emptyTitle, emptyDescription, showOlder).
- In forced colors (Windows contrast themes) the unread dot is drawn in the text colour.
- In forced colors (Windows contrast themes) the bell count has an edge in place of its fill.
- Accessibility: The bell is a button named "Notifications, N unread" with the exact count (the badge is hidden); the panel is a `dialog` labelled by its heading. Focus moves to the first notification on open and back to the bell on Esc; unread items start with hidden "Unread:" text; loading and error are `status` text.
