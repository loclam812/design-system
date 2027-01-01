# MediaThumbnail

The still picture of a video or an image, with its length, that opens it or says why it cannot.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/media-thumbnail/media-thumbnail.d.ts`.

Exports: `MediaThumbnail`.

- Use it for the picture of a video or image: in a grid with a title, or as the `leading` of a ListItem. It is not a player (that is VideoPlayer), a media card or a grid: List and plain layout do those, and Lightbox is what a grid of pictures opens into.
- The play mark and the short text share one solid plate at the bottom start. Under 120px wide, or where the text does not fit on one line, only the mark shows, so also say the length in the meta text. Text is never cut.
- The product gives the length as finished text ("8 min 46 s").
- Use one shape for a whole group: 16/9 for wide media, 1/1 when tall and wide mix, 9/16 only in a grid of tall media, and a List is 16/9 or 1/1. The picture is cropped from the centre.
- Alone in a wide space it keeps its shape and stops at about 430px high. Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 240px wide.
- While the picture loads the box already works; it pulses after 300ms. A failed and a missing picture look the same and the media still opens; there is no Retry for a picture. A new `src` is tried again; for the same address, give a new `key`.
- Media that is being made, failed to be made or removed is not a target: an icon, and words from 120px (below that, say them in the meta text). A removed one never shows the old picture.
- Failed to be made: give the reason in the meta text and put a Retry Button beside it (in a List, in the row's ⋯ menu), only when it can be retried. After Retry, call `focus()` on the thumbnail's `ref`.
- Picture and title are one target. Meta text and other actions go outside; a Card around it is only a frame, with the thumbnail within its padding.
- Hover and press show a 2px primary edge and plate, with no zoom or movement.
- A long title takes two lines, then is cut.
- The status words are English; replace them with `labels`.
- A change of status is silent; use a Toast when the person should hear of it.
- Loading items are Skeletons of the same shape with one "Loading" status; a failed request is a status text with Retry; none is an EmptyState.
- In forced colors (Windows contrast themes) the box keeps its border and the plate gets an edge.
- Accessibility: The target is one link or button named by `label`: its purpose, the title word for word and the spoken length ("Play video: Setting up the reader, 8 minutes 46 seconds"). The picture is silent; a lone picture with no title is described in `label`. Media that cannot be opened is no Tab stop; its box is a group named by the title and the status words, and keeps focus when the status changes under it.
