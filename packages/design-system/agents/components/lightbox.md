# Lightbox

Look through a set of pictures and videos as large as the window allows, opened from a grid.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/lightbox/lightbox.d.ts`.

Exports: `Lightbox`.

- For looking through pictures, and videos among them, opened from a grid of MediaThumbnails. Not for uploading, editing, reordering or selecting, and there is no strip of small pictures, slide show or full screen. It is built for up to about 240 pictures and four actions.
- The grid is the product's, not a piece: MediaThumbnails with `gap-3`, 2 per row, 3 from 480px and 4 from 760px of the container; one shape per group (1/1 when tall and wide mix). No pictures is an EmptyState.
- More than 24 pictures: show 24, then a "Show more" Button (outline) that brings 24, with "24 of 240" beside it. It shows `loading`, moves focus to the first new tile, and after a failure reads "Retry" under "Could not load more" and keeps the tiles.
- The product knows how many pictures the set has and their order (`total`), and passes the ones it has at their places. Next stops at the real ends; the place counts the whole set; a step past what is loaded shows as not fetched until the product brings it.
- Give each picture an address (`/record/7/pictures/3`) and make each thumbnail a link to it: opening adds a history entry and a step replaces it, so one Back closes, as the X and Escape do (they go to the grid's address when a link led there). Keep the open picture in state only where no lasting address exists, such as a message not sent yet.
- Every picture has a short `title` or an `alt`; a longer `text` is separate. `thumbnail` is a separate, uncropped small file, and `width` and `height` come with the data.
- The viewer covers the whole window. The empty space around the picture closes it, by mouse and by touch; a drag does not.
- The viewer is dark in light mode and in dark mode alike: it takes the dark tokens itself, so a product's own semantic tokens on `:root` do not reach it unless it also names `[data-slot="lightbox-root"]`. A Dialog that an action opens keeps the page's mode.
- Previous and next are round buttons at the middle of the window's start and end edges, and lie over the picture's edges where the window is narrow; under a video in a window below 760px they sit at the bottom corners, beside the place, clear of the player's buttons. They and the place, a pill at the bottom centre, show only with two or more pictures. A swipe steps too. There is no swipe down to close.
- "Full size" shows for a picture larger than the stage: a drag or the arrow keys scroll it, and a step brings back the fitted one. There is no free zoom. A picture is never stretched past its own size.
- A video is a VideoPlayer in `video`: it stands on the stage, at most 75% of the stage high, with its list beside it from 688px of the player's width. The player's own box plays and pauses, so beside a video only the padding around the player closes. Arrow keys on its sliders stay its own; a step or closing stops it, and stepping onto it does not start it. With the video in full screen the viewer does not step. A video being made or failed is a stop like any other.
- The caption is under the picture, on the viewer's backdrop. It keeps two lines (one under 400px high), so no picture jumps; "Show more" opens the rest over the stage.
- While a picture loads, its `thumbnail` stands in at the final size, and one neighbour each side is fetched ahead.
- A picture that fails says "Could not load this picture" with Retry. `status="removed"` says "No longer available" until the person steps or closes: keep it in the set while the viewer is open, and the viewer drops it from the count.
- Close and the actions are round icon buttons in the top end corner; below 480px, two or more, zoom included, are in a ⋯ menu. A Dialog that an action opens lies on top of the viewer.
- On closing, put focus on the thumbnail that opened it, by its picture and not the last one seen (Safari does not focus a clicked button), in `onCloseAutoFocus` after `preventDefault()`. When that thumbnail is gone or never opened the viewer (an address), use that picture's tile or its neighbour, else the heading above the grid. After an address past what the grid shows, the grid does not load further.
- It fades in, and slides for 200ms after a swipe; other steps are at once. The words come in `labels`.
- Accessibility: a modal `dialog` named by the picture's title, else its `alt`, else "Picture", with the place ("Reader on a table, 3 of 12"); focus starts on the viewer itself. A step keeps focus and is announced; "Loading" (after 300ms), a failure and a removal are polite status messages. ← and → step (mirrored right to left), Escape closes. A focused control that leaves or is disabled hands focus to the place. A picture is described once: its `alt` is silent when the title already says it.
